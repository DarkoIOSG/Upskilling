"""Run and grade in-browser Python practice with real pytest sessions.

The browser build of CPython (Pyodide) has no threads. FastAPI's TestClient
normally drives the app from a helper thread, and sync endpoints run in a
thread pool. Both only need to complete in-memory requests here, so a small
selector-free event loop replaces anyio's thread portal and thread pool.
Everything else is the real FastAPI, Starlette, Pydantic and pytest.
"""

import ast
import asyncio
import concurrent.futures
import contextlib
import importlib
import io
import json
import os
import shutil
import sys
import time
import traceback

import anyio
import anyio.from_thread
import anyio.to_thread
import pytest

sys.dont_write_bytecode = True
os.environ["PYTEST_DISABLE_PLUGIN_AUTOLOAD"] = "1"
WORK = "/tmp/practice"
MAX_TEXT = 1500
_runs = 0


# ---------------------------------------------------------------------------
# A thread-free stand-in for anyio's blocking portal and worker threads.
# ---------------------------------------------------------------------------
class _NullSelector:
    def select(self, timeout=None):
        if timeout:
            time.sleep(min(timeout, 0.05))
        return []

    def close(self):
        pass


class _InMemoryLoop(asyncio.BaseEventLoop):
    def __init__(self):
        super().__init__()
        self._selector = _NullSelector()

    def _process_events(self, event_list):
        pass

    def _write_to_self(self):
        pass


def _complete(loop, awaitable):
    # Pyodide marks its browser event loop as permanently running. Suspend
    # that marker while this private loop finishes one in-memory request.
    previous = asyncio.events._get_running_loop()
    asyncio.events._set_running_loop(None)
    try:
        return loop.run_until_complete(awaitable)
    finally:
        asyncio.events._set_running_loop(previous)


class _Portal:
    def __init__(self, loop):
        self._loop = loop

    def _finish(self, value):
        return _complete(self._loop, value) if asyncio.iscoroutine(value) else value

    def call(self, func, *args):
        return self._finish(func(*args))

    def start_task_soon(self, func, *args, name=None):
        future = concurrent.futures.Future()

        async def runner():
            try:
                future.set_result(await func(*args))
            except BaseException as exc:  # noqa: BLE001 - forwarded to the caller
                future.set_exception(exc)

        self._loop.create_task(runner())
        return future

    def start_task(self, func, *args, name=None):
        future = concurrent.futures.Future()
        started = self._loop.create_future()

        class Status:
            def started(self, value=None):
                if not started.done():
                    started.set_result(value)

        async def runner():
            try:
                future.set_result(await func(*args, task_status=Status()))
            except BaseException as exc:  # noqa: BLE001 - forwarded to the caller
                future.set_exception(exc)
                if not started.done():
                    started.set_exception(exc)

        self._loop.create_task(runner())
        return future, _complete(self._loop, started)

    def wrap_async_context_manager(self, manager):
        portal = self

        class Wrapper:
            def __enter__(self):
                return portal._finish(manager.__aenter__())

            def __exit__(self, *exc):
                return portal._finish(manager.__aexit__(*exc))

        return Wrapper()


@contextlib.contextmanager
def _start_blocking_portal(*args, **kwargs):
    loop = _InMemoryLoop()
    try:
        yield _Portal(loop)
    finally:
        pending = asyncio.all_tasks(loop)
        for task in pending:
            task.cancel()
        if pending:
            _complete(loop, asyncio.gather(*pending, return_exceptions=True))
        _complete(loop, loop.shutdown_asyncgens())
        loop.close()


async def _run_sync(func, *args, abandon_on_cancel=False, cancellable=None, limiter=None):
    return func(*args)


anyio.from_thread.start_blocking_portal = _start_blocking_portal
anyio.to_thread.run_sync = _run_sync


# ---------------------------------------------------------------------------
# Running learner code and pytest.
# ---------------------------------------------------------------------------
def _trim(text, limit=MAX_TEXT):
    text = text.strip()
    return text if len(text) <= limit else text[: limit - 1] + "…"


def _clean_failure(message):
    # Keep pytest's helpful comparison; drop memory addresses and CLI advice.
    lines = [
        line.rstrip()
        for line in message.splitlines()
        if " object at 0x" not in line and "Use -v to get" not in line
    ]
    return "\n".join(line for line in lines if line.strip())


def _purge_work_modules():
    for name, module in list(sys.modules.items()):
        if (getattr(module, "__file__", None) or "").startswith(WORK):
            del sys.modules[name]


def _first_line(doc):
    return (doc or "").strip().splitlines()[0].strip() if (doc or "").strip() else ""


def _explain_exception(exc, filename):
    """Show the learner's own lines rather than the runner's internals."""
    if isinstance(exc, SyntaxError):
        line = (exc.text or "").rstrip()
        caret = ""
        if line and exc.offset:
            caret = "\n    " + " " * (max(exc.offset, 1) - 1 - (len(line) - len(line.lstrip()))) + "^"
        where = f" (line {exc.lineno})" if exc.lineno else ""
        return f"{type(exc).__name__}: {exc.msg}{where}\n    {line.strip()}{caret}".rstrip()
    frames = [
        frame
        for frame in traceback.extract_tb(exc.__traceback__)
        if frame.filename.endswith("/" + filename)
    ]
    lines = [f'  {filename}, line {f.lineno}\n    {(f.line or "").strip()}' for f in frames[-3:]]
    message = "".join(traceback.format_exception_only(type(exc), exc)).strip()
    return ("\n".join(lines) + "\n" + message).strip()


class _Collector:
    def __init__(self):
        self.tests = {}
        self.collect_errors = []

    def pytest_collectreport(self, report):
        if report.failed:
            self.collect_errors.append(_trim(report.longreprtext, 900))

    def pytest_collection_modifyitems(self, items):
        for item in items:
            function = getattr(item, "function", None)
            self.tests[item.nodeid] = {
                "name": item.name,
                "file": item.path.name,
                "doc": _first_line(getattr(function, "__doc__", "")),
                "outcome": "not run",
                "message": "",
            }

    def pytest_runtest_logreport(self, report):
        test = self.tests.get(report.nodeid)
        if test is None:
            return
        if report.failed:
            test["outcome"] = "failed" if report.when == "call" else "error"
            crash = getattr(report.longrepr, "reprcrash", None)
            message = _clean_failure(crash.message if crash else str(report.longrepr))
            output = report.capstdout.strip()
            if output:
                message += "\nPrinted output:\n" + output
            test["message"] = _trim(message, 700)
        elif report.when == "call":
            test["outcome"] = report.outcome


def _pytest(files, learner=None, exports=()):
    """Write files to a fresh folder, import the learner module, run pytest."""
    global _runs
    _runs += 1
    root = f"{WORK}/run{_runs}"
    os.makedirs(root, exist_ok=True)
    for name, text in files.items():
        path = os.path.join(root, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8") as handle:
            handle.write(text)
    _purge_work_modules()
    sys.path.insert(0, root)
    output = io.StringIO()
    collector = _Collector()
    result = {"tests": [], "stdout": "", "error": "", "exitCode": None}
    try:
        with contextlib.redirect_stdout(output), contextlib.redirect_stderr(output):
            if learner and learner.endswith(".py"):
                module_name = learner[:-3]
                try:
                    module = importlib.import_module(module_name)
                except BaseException as exc:  # noqa: BLE001 - learner code can raise anything
                    result["error"] = _explain_exception(exc, learner)
                    return result
                missing = [name for name in exports if not hasattr(module, name)]
                if missing:
                    result["error"] = (
                        f"{learner} needs to define {', '.join(missing)}. "
                        "Check the spelling and that it is not inside another function."
                    )
                    return result
            result["stdout"] = _trim(output.getvalue())
            code = pytest.main(
                [
                    root,
                    "-q",
                    "--capture=sys",
                    "--color=no",
                    "--tb=short",
                    "-p",
                    "no:cacheprovider",
                    "--rootdir",
                    root,
                ],
                plugins=[collector],
            )
            result["exitCode"] = int(code)
    finally:
        sys.path.remove(root)
        _purge_work_modules()
        shutil.rmtree(root, ignore_errors=True)
    if collector.collect_errors:
        result["error"] = collector.collect_errors[0]
    result["tests"] = list(collector.tests.values())
    return result


def _identifiers(code):
    names = set()
    for node in ast.walk(ast.parse(code)):
        if isinstance(node, ast.Name):
            names.add(node.id)
        elif isinstance(node, ast.Attribute):
            names.add(node.attr)
        elif isinstance(node, ast.arg):
            names.add(node.arg)
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            names.add(node.name)
    return names


def _grade_code(request):
    filename = request["filename"]
    files = {**request.get("support", {}), **request["visible"], filename: request["code"]}
    if request["mode"] == "check":
        files.update(request.get("hidden", {}))
    run = _pytest(files, learner=filename, exports=request.get("exports", []))
    visible = set(request["visible"])
    for test in run["tests"]:
        test["visible"] = test["file"] in visible
    passed = (
        not run["error"]
        and bool(run["tests"])
        and all(t["outcome"] == "passed" for t in run["tests"])
    )
    return {
        "correct": passed if request["mode"] == "check" else None,
        "error": run["error"],
        "stdout": run["stdout"],
        "tests": run["tests"],
    }


def _grade_tests(request):
    code = request["code"]
    try:
        names = _identifiers(code)
    except SyntaxError as exc:
        return {"correct": False if request["mode"] == "check" else None,
                "error": _explain_exception(exc, "test_solution.py"), "tests": []}
    support = request.get("support", {})
    base = _pytest({**support, **request["implementation"], "test_solution.py": code})
    for test in base["tests"]:
        test["visible"] = True
    response = {"error": base["error"], "stdout": base["stdout"], "tests": base["tests"]}
    if not base["error"] and not base["tests"]:
        response["error"] = "No tests found. Name each test function so it starts with test_."
    on_correct = not response["error"] and all(t["outcome"] == "passed" for t in base["tests"])
    response["passesCorrect"] = on_correct
    missing = [r for r in request.get("requires", []) if r["name"] not in names]
    response["requirements"] = [
        {"message": r["message"], "met": r["name"] in names} for r in request.get("requires", [])
    ]
    if request["mode"] == "run" or not on_correct:
        response["correct"] = None if request["mode"] == "run" else False
        return response
    mutants = []
    for mutant in request["mutants"]:
        run = _pytest({**support, **mutant["files"], "test_solution.py": code})
        caught = bool(run["error"]) or any(t["outcome"] != "passed" for t in run["tests"])
        mutants.append({"description": mutant["description"], "caught": caught})
    response["mutants"] = mutants
    response["correct"] = all(m["caught"] for m in mutants) and not missing
    return response


def run_exercise(request_json):
    request = json.loads(request_json)
    started = time.perf_counter()
    try:
        if request["kind"] == "tests":
            result = _grade_tests(request)
        else:
            result = _grade_code(request)
    except Exception:  # noqa: BLE001 - report instead of crashing the worker
        result = {
            "correct": False if request.get("mode") == "check" else None,
            "error": "The practice runner hit an unexpected problem.\n"
            + _trim(traceback.format_exc(limit=4), 900),
            "tests": [],
        }
    result["ms"] = round((time.perf_counter() - started) * 1000)
    return json.dumps(result)

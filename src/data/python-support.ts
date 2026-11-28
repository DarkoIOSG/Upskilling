// Planted bugs are small text substitutions of the real implementation, so
// each one stays a believable mistake. The tests check every replacement applies.
export function mutate(source: string, from: string, to: string): string {
  if (!source.includes(from)) throw new Error(`Mutation target not found: ${from}`);
  return source.replace(from, to);
}

// Python source is written with this tag so backslashes such as "\r\n" stay
// literal and nested code can be indented with the surrounding TypeScript.
export function py(strings: TemplateStringsArray, ...values: unknown[]): string {
  const raw = String.raw({ raw: strings.raw }, ...values);
  const lines = raw
    .replace(/^\n/, '')
    .replace(/\n[ \t]*$/, '')
    .split('\n');
  const indents = lines.filter((l) => l.trim()).map((l) => l.match(/^ */)![0].length);
  const indent = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(indent)).join('\n') + '\n';
}

// A fresh import of the learner's app for every test keeps in-memory stores
// independent, so tests pass in any order.
export const apiConftest = py`
  import importlib
  import pathlib
  import sys

  import pytest
  from fastapi.testclient import TestClient

  HERE = pathlib.Path(__file__).parent


  def _forget_project_modules():
      for name, module in list(sys.modules.items()):
          path = getattr(module, "__file__", None) or ""
          if path and pathlib.Path(path).parent == HERE and not name.startswith(("test_", "conftest")):
              del sys.modules[name]


  @pytest.fixture
  def app_module():
      """A freshly imported main.py, so every test starts with empty data."""
      _forget_project_modules()
      return importlib.import_module("main")


  @pytest.fixture
  def client(app_module):
      """A TestClient that sends requests to your app in memory."""
      return TestClient(app_module.app)
`;

// Docker cannot run in a browser. These helpers read the files the way Docker
// does, so the tests can check the rules the lesson teaches.
export const dockerConftest = py`
  import json
  import os
  import pathlib
  import re

  import pytest

  HERE = pathlib.Path(__file__).parent


  def parse_dockerfile(text):
      """Return (INSTRUCTION, arguments) pairs, joining continued lines."""
      instructions, pending = [], ""
      for raw in text.splitlines():
          line = raw.strip()
          if line.startswith("#") or (not line and not pending):
              continue
          if line.endswith("\\"):
              pending += line[:-1].strip() + " "
              continue
          line = (pending + line).strip()
          pending = ""
          if line:
              name, _, args = line.partition(" ")
              instructions.append((name.upper(), args.strip()))
      if pending.strip():
          name, _, args = pending.strip().partition(" ")
          instructions.append((name.upper(), args.strip()))
      return instructions


  def exec_form(args):
      """The argument list of a JSON exec-form instruction, or None for shell form."""
      if not args.startswith("["):
          return None
      try:
          value = json.loads(args)
      except ValueError:
          return None
      return value if isinstance(value, list) and all(isinstance(v, str) for v in value) else None


  def listens_on_all_interfaces(argv):
      """True when the server command binds 0.0.0.0, so a published port can reach it."""
      words = " ".join(argv).replace("=", " ").split()
      if "uvicorn" in words:
          return "--host" in words and words[words.index("--host") + 1 : words.index("--host") + 2] == ["0.0.0.0"]
      if "fastapi" in words and "run" in words:
          return "--host" not in words or words[words.index("--host") + 1 : words.index("--host") + 2] == ["0.0.0.0"]
      if "gunicorn" in words:
          return any(w.startswith("0.0.0.0:") for w in words)
      return False


  def _pattern_regex(pattern):
      out, i = "", 0
      while i < len(pattern):
          char = pattern[i]
          if pattern.startswith("**/", i):
              out, i = out + "(?:.*/)?", i + 3
              continue
          if pattern.startswith("**", i):
              out, i = out + ".*", i + 2
              continue
          if char == "*":
              out += "[^/]*"
          elif char == "?":
              out += "[^/]"
          elif char == "[" and "]" in pattern[i + 1 :]:
              end = pattern.index("]", i + 1)
              body = pattern[i + 1 : end]
              out += "[" + ("^" + body[1:] if body.startswith(("!", "^")) else body) + "]"
              i = end
          else:
              out += re.escape(char)
          i += 1
      return re.compile(out)


  def dockerignore_matcher(text):
      """Follow .dockerignore rules: paths are relative to the build context,
      * stays within one folder, **/ matches any depth, ! re-includes, and a
      matching folder excludes everything inside it. The last match wins."""
      rules = []
      for raw in text.splitlines():
          line = raw.strip()
          if not line or line.startswith("#"):
              continue
          negate = line.startswith("!")
          line = line[1:].strip() if negate else line
          line = os.path.normpath(line).lstrip("/")
          if line and line != ".":
              rules.append((negate, _pattern_regex(line)))

      def is_ignored(path):
          parts = path.split("/")
          candidates = ["/".join(parts[: n + 1]) for n in range(len(parts))]
          ignored = False
          for negate, regex in rules:
              if any(regex.fullmatch(candidate) for candidate in candidates):
                  ignored = not negate
          return ignored

      return is_ignored


  @pytest.fixture
  def instructions():
      """Your Dockerfile as a list of (INSTRUCTION, arguments) pairs."""
      return parse_dockerfile((HERE / "Dockerfile").read_text())


  @pytest.fixture
  def ignored():
      """ignored(path) is True when your .dockerignore leaves path out of the build."""
      return dockerignore_matcher((HERE / ".dockerignore").read_text())
`;

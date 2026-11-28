import type { PyodideInterface } from 'pyodide';
import harness from './python/harness.py?raw';
import { PYODIDE_INDEX_URL, PYTHON_PACKAGES } from './python-request';

// CPython compiled to WebAssembly, loaded once per worker from the pinned
// Pyodide release. The service worker keeps these files for offline use.
type Engine = { py: PyodideInterface; run: (request: string) => string };
let python: Promise<Engine> | undefined;

async function boot(): Promise<Engine> {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${PYODIDE_INDEX_URL}pyodide.mjs`)) as {
    loadPyodide: (options: { indexURL: string }) => Promise<PyodideInterface>;
  };
  const py = await loadPyodide({ indexURL: PYODIDE_INDEX_URL });
  await py.loadPackage(PYTHON_PACKAGES, { messageCallback: () => {} });
  py.runPython(harness);
  return { py, run: py.globals.get('run_exercise') as (request: string) => string };
}

// Extra packages, such as numpy for the math track, load on first use so that
// other practice never downloads them. Pyodide can report a failed download
// without throwing, so check that each package actually arrived.
async function load(py: PyodideInterface, packages: string[]) {
  await py.loadPackage(packages, { messageCallback: () => {}, errorCallback: () => {} });
  const missing = packages.filter((name) => !(name in py.loadedPackages));
  if (missing.length) throw new Error(`Could not load ${missing.join(', ')}.`);
}

const describe = (error: unknown) => (error instanceof Error ? error.message : String(error));

self.onmessage = async (
  event: MessageEvent<{ id: number; request?: unknown; packages?: string[] }>,
) => {
  const { id, request, packages } = event.data;
  let engine: Engine;
  try {
    engine = await (python ??= boot());
  } catch (error) {
    python = undefined;
    self.postMessage({ id, failed: describe(error) });
    return;
  }
  if (packages) {
    // A failed download leaves the interpreter usable, so it is kept.
    try {
      await load(engine.py, packages);
      self.postMessage({ id, ready: true });
    } catch (error) {
      self.postMessage({ id, failed: describe(error) });
    }
    return;
  }
  try {
    if (request === undefined) self.postMessage({ id, ready: true });
    else self.postMessage({ id, result: JSON.parse(engine.run(JSON.stringify(request))) });
  } catch (error) {
    python = undefined;
    self.postMessage({ id, failed: describe(error) });
  }
};

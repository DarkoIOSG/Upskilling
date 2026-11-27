import type { PyodideInterface } from 'pyodide';
import harness from './python/harness.py?raw';
import { PYODIDE_INDEX_URL, PYTHON_PACKAGES } from './python-request';

// CPython compiled to WebAssembly, loaded once per worker from the pinned
// Pyodide release. The service worker keeps these files for offline use.
let python: Promise<(request: string) => string> | undefined;

async function boot() {
  const { loadPyodide } = (await import(/* @vite-ignore */ `${PYODIDE_INDEX_URL}pyodide.mjs`)) as {
    loadPyodide: (options: { indexURL: string }) => Promise<PyodideInterface>;
  };
  const py = await loadPyodide({ indexURL: PYODIDE_INDEX_URL });
  await py.loadPackage(PYTHON_PACKAGES, { messageCallback: () => {} });
  py.runPython(harness);
  return py.globals.get('run_exercise') as (request: string) => string;
}

self.onmessage = async (event: MessageEvent<{ id: number; request?: unknown }>) => {
  const { id, request } = event.data;
  try {
    const run = await (python ??= boot());
    if (request === undefined) self.postMessage({ id, ready: true });
    else self.postMessage({ id, result: JSON.parse(run(JSON.stringify(request))) });
  } catch (error) {
    python = undefined;
    self.postMessage({ id, failed: error instanceof Error ? error.message : String(error) });
  }
};

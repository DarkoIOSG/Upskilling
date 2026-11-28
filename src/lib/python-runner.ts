import { pythonRequest, type RunMode } from './python-request';
import type { PyEvaluation, PyQuestion } from './python-types';

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'failed';
type Reply = { id: number; ready?: true; result?: PyEvaluation; failed?: string };

// The first start downloads the Python runtime and packages, so it gets a long
// allowance. A running exercise gets a short one: a stuck worker is replaced.
const BOOT_TIMEOUT = 120_000;
export const RUN_TIMEOUT = 12_000;

let worker: Worker | null = null;
let booting: Promise<void> | null = null;
// Extra packages loaded into the current worker, keyed by package name.
let extras = new Map<string, Promise<void>>();
let status: EngineStatus = 'idle';
let nextId = 0;
const pending = new Map<number, (reply: Reply) => void>();
const listeners = new Set<(status: EngineStatus) => void>();

function setStatus(value: EngineStatus) {
  status = value;
  listeners.forEach((listener) => listener(value));
}

export function subscribeEngine(listener: (status: EngineStatus) => void) {
  listeners.add(listener);
  listener(status);
  return () => {
    listeners.delete(listener);
  };
}

function reset(failure: string) {
  worker?.terminate();
  worker = null;
  booting = null;
  extras = new Map();
  for (const resolve of pending.values()) resolve({ id: -1, failed: failure });
  pending.clear();
}

function send(
  message: { request?: unknown; packages?: string[] },
  timeout: number,
): Promise<Reply | 'timeout'> {
  if (!worker) {
    worker = new Worker(new URL('./python.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<Reply>) => {
      pending.get(event.data.id)?.(event.data);
      pending.delete(event.data.id);
    };
    worker.onerror = () => reset('The Python worker stopped unexpectedly.');
  }
  const id = ++nextId;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pending.delete(id);
      resolve('timeout');
    }, timeout);
    pending.set(id, (reply) => {
      clearTimeout(timer);
      resolve(reply);
    });
    worker!.postMessage({ id, ...message });
  });
}

export function startPython(packages: string[] = []): Promise<void> {
  booting ??= (async () => {
    setStatus('loading');
    const reply = await send({}, BOOT_TIMEOUT);
    if (reply === 'timeout' || !reply.ready) {
      reset('Python could not start.');
      setStatus('failed');
      throw new Error('Python could not start.');
    }
    setStatus('ready');
  })();
  const base = booting;
  if (!packages.length) return base;
  return Promise.all(
    packages.map((name) => {
      let loading = extras.get(name);
      if (!loading) {
        const owner = extras;
        loading = base.then(async () => {
          setStatus('loading');
          const reply = await send({ packages: [name] }, BOOT_TIMEOUT);
          if (reply === 'timeout' || !reply.ready) {
            // Keep the interpreter, but allow the download to be retried.
            owner.delete(name);
            if (reply === 'timeout') reset(`${name} could not load.`);
            setStatus('failed');
            throw new Error(`${name} could not load.`);
          }
          setStatus('ready');
        });
        extras.set(name, loading);
      }
      return loading;
    }),
  ).then(() => undefined);
}

export async function runPython(
  question: PyQuestion,
  code: string,
  mode: RunMode,
  timeout = RUN_TIMEOUT,
): Promise<PyEvaluation & { engineError?: boolean }> {
  const graded = mode === 'check' ? false : null;
  try {
    await startPython(question.packages);
  } catch {
    return {
      correct: graded,
      engineError: true,
      tests: [],
      error:
        'Python could not load. Check your connection and try again. After one successful start, Python practice also works offline.',
    };
  }
  const reply = await send({ request: pythonRequest(question, code, mode) }, timeout);
  if (reply === 'timeout') {
    reset('Stopped after the time limit.');
    setStatus('idle');
    void startPython().catch(() => {});
    return {
      correct: graded,
      timedOut: true,
      tests: [],
      error: `Your code ran for more than ${timeout / 1000} seconds, so Python was restarted. Look for a loop that never ends.`,
    };
  }
  if (!reply.result)
    return {
      correct: graded,
      engineError: true,
      tests: [],
      error: reply.failed ?? 'Python stopped.',
    };
  return reply.result;
}

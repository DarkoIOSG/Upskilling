import { BookOpen, Code2, Hammer } from 'lucide-react';
import { pythonCodeTrack } from '../data/code-tracks';
import type { Progress } from '../lib/types';
import BuildProject from './BuildProject';
import ConceptPath from './ConceptPath';

export default function PythonPath({
  progress,
  tab,
  onTab,
  start,
  onToggle,
  onTheory,
}: {
  progress: Progress;
  tab: 'concepts' | 'build';
  onTab: (tab: 'concepts' | 'build') => void;
  start: (focus?: string) => void;
  onToggle: (id: string) => void;
  onTheory: (lesson?: string) => void;
}) {
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <span className="eyebrow">BUILD IT, BREAK IT, TEST IT, SHIP IT</span>
          <h1>
            Python & <span>backend.</span>
          </h1>
          <p>
            Write real Python, FastAPI and pytest in your browser, checked by real tests. Then build
            and ship a project on your own machine.
          </p>
        </div>
        <div className="track-pill">
          <Code2 size={18} /> Python track · {pythonCodeTrack.questions.length} exercises
        </div>
      </div>
      <div className="theory-mode-tabs" role="group" aria-label="Python sections">
        <button aria-pressed={tab === 'concepts'} onClick={() => onTab('concepts')}>
          <Code2 size={16} /> Concepts & practice
        </button>
        <button aria-pressed={tab === 'build'} onClick={() => onTab('build')}>
          <Hammer size={16} /> Build project
        </button>
        <button aria-pressed={false} onClick={() => onTheory()}>
          <BookOpen size={16} /> Backend theory
        </button>
      </div>
      {tab === 'build' ? (
        <BuildProject
          progress={progress}
          onToggle={onToggle}
          onPractice={(id) => start(id)}
          onTheory={(id) => onTheory(id)}
        />
      ) : (
        <ConceptPath track={pythonCodeTrack} progress={progress} start={start} />
      )}
    </div>
  );
}

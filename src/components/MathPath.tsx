import { BookOpen, Sigma } from 'lucide-react';
import { mathCodeTrack } from '../data/code-tracks';
import type { Progress } from '../lib/types';
import ConceptPath from './ConceptPath';

export default function MathPath({
  progress,
  start,
  onTheory,
}: {
  progress: Progress;
  start: (focus?: string) => void;
  onTheory: () => void;
}) {
  return (
    <div className="page-enter">
      <div className="page-heading">
        <div>
          <span className="eyebrow">FROM VECTORS TO ADAM, ONE IDEA AT A TIME</span>
          <h1>
            Math for <span>machine learning.</span>
          </h1>
          <p>
            Linear algebra, matrix calculus, probability, information theory and optimization, each
            turned into NumPy code that real tests check in your browser.
          </p>
        </div>
        <div className="track-pill">
          <Sigma size={18} /> Math track · {mathCodeTrack.questions.length} exercises
        </div>
      </div>
      <div className="theory-mode-tabs" role="group" aria-label="Math sections">
        <button aria-pressed>
          <Sigma size={16} /> Concepts & practice
        </button>
        <button aria-pressed={false} onClick={onTheory}>
          <BookOpen size={16} /> Math theory
        </button>
      </div>
      <ConceptPath track={mathCodeTrack} progress={progress} start={start} />
    </div>
  );
}

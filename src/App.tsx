import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Check,
  Code2,
  Download,
  GraduationCap,
  LayoutDashboard,
  Leaf,
  Menu,
  MessagesSquare,
  MonitorSmartphone,
  RotateCcw,
  Settings2,
  ShieldCheck,
  Sigma,
  Sparkles,
  Upload,
  X,
  type LucideIcon,
} from 'lucide-react';
import Dashboard from './components/Dashboard';
import LearningPath from './components/LearningPath';
import Study from './components/Study';
import ProgressView from './components/Progress';
import TheoryTrack from './components/TheoryTrack';
import PythonPath from './components/PythonPath';
import PythonStudy from './components/PythonStudy';
import MathPath from './components/MathPath';
import InterviewPrep from './components/InterviewPrep';
import { Brand, Modal, ProgressBar } from './components/ui';
import { mathCodeTrack } from './data/code-tracks';
import { interviewTracks, type InterviewTrack } from './data/interview-tracks';
import { backendTrack, databaseTrack, mathTrack } from './data/theory-tracks';
import {
  emptyProgress,
  loadProgress,
  parseProgress,
  setInterviewReady,
  STORAGE_KEY,
  todayAttempts,
  toggleChecklist,
} from './lib/progress';
import type { Attempt } from './lib/types';
import { recordAttempt } from './lib/progress';

type Track = 'sql' | 'python' | 'math' | InterviewTrack['id'];
const tracks: Track[] = ['sql', 'python', 'math', ...interviewTracks.map((t) => t.id)];
const TRACK_KEY = 'upskilling.track';
// Overview and progress are shared; the middle items follow the chosen track.
interface NavItem {
  id: string;
  label: string;
  mobile: string;
  icon: LucideIcon;
}
const practiceNav: Record<'sql' | 'python' | 'math', NavItem[]> = {
  sql: [
    { id: 'path', label: 'Learning path', mobile: 'Learn SQL', icon: BookOpen },
    { id: 'theory', label: 'Database theory', mobile: 'Theory', icon: GraduationCap },
    { id: 'study', label: 'Practice', mobile: 'Practice', icon: Code2 },
  ],
  python: [
    { id: 'python', label: 'Python path', mobile: 'Learn Python', icon: BookOpen },
    { id: 'backend', label: 'Backend theory', mobile: 'Theory', icon: GraduationCap },
    { id: 'python-study', label: 'Practice', mobile: 'Practice', icon: Code2 },
  ],
  math: [
    { id: 'math', label: 'Math path', mobile: 'Learn math', icon: BookOpen },
    { id: 'math-theory', label: 'Math theory', mobile: 'Theory', icon: GraduationCap },
    { id: 'math-study', label: 'Practice', mobile: 'Practice', icon: Code2 },
  ],
};
const trackNav = {
  ...practiceNav,
  ...Object.fromEntries(
    interviewTracks.map((t): [string, NavItem[]] => [
      t.id,
      [
        { id: t.id, label: t.navLabel, mobile: t.mobileLabel, icon: BookOpen },
        {
          id: `${t.id}-interview`,
          label: 'Interview prep',
          mobile: 'Interview',
          icon: MessagesSquare,
        },
        { id: `${t.id}-review`, label: 'Review', mobile: 'Review', icon: RotateCcw },
      ],
    ]),
  ),
} as Record<Track, NavItem[]>;
const pageTrack: Record<string, Track> = {
  path: 'sql',
  theory: 'sql',
  study: 'sql',
  python: 'python',
  build: 'python',
  backend: 'python',
  'python-study': 'python',
  math: 'math',
  'math-theory': 'math',
  'math-study': 'math',
  ...Object.fromEntries(
    interviewTracks.flatMap((t) =>
      [t.id, `${t.id}-interview`, `${t.id}-review`].map((page) => [page, t.id]),
    ),
  ),
};
const trackHome = (track: Track) => (track === 'sql' ? 'path' : track);
const pages = ['overview', 'progress', ...Object.keys(pageTrack)];
const navFor = (track: Track) => [
  { id: 'overview', label: 'Overview', mobile: 'Overview', icon: LayoutDashboard },
  ...trackNav[track],
  { id: 'progress', label: 'My progress', mobile: 'Progress', icon: BarChart3 },
];
function savedTrack(): Track {
  try {
    const saved = localStorage.getItem(TRACK_KEY) as Track;
    return tracks.includes(saved) ? saved : 'sql';
  } catch {
    return 'sql';
  }
}
export default function App() {
  const [page, setPage] = useState(() =>
    pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'overview',
  );
  const [track, setTrack] = useState<Track>(() => pageTrack[page] ?? savedTrack());
  const [progress, setProgress] = useState(loadProgress);
  const [focus, setFocus] = useState<string>();
  const [sessionKey, setSessionKey] = useState(0);
  const [pyFocus, setPyFocus] = useState<string>();
  const [pySessionKey, setPySessionKey] = useState(0);
  const [backendLesson, setBackendLesson] = useState<{ id?: string; key: number }>({ key: 0 });
  const [mathFocus, setMathFocus] = useState<string>();
  const [mathSessionKey, setMathSessionKey] = useState(0);
  const [mathTheoryKey, setMathTheoryKey] = useState(0);
  // The lesson each interview track opens on; the key remounts it when reopened.
  const [openLessons, setOpenLessons] = useState<Record<string, { id?: string; key: number }>>({});
  const [settings, setSettings] = useState(false),
    [mobileMenu, setMobileMenu] = useState(false);
  const [message, setMessage] = useState(''),
    [storageError, setStorageError] = useState('');
  const [reset, setReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      setStorageError('');
    } catch {
      setStorageError(
        'Your browser could not save progress. Export a backup before closing this page.',
      );
    }
  }, [progress]);
  useEffect(() => {
    const owner = pageTrack[page];
    if (owner) setTrack(owner);
  }, [page]);
  useEffect(() => {
    try {
      localStorage.setItem(TRACK_KEY, track);
    } catch {
      // The track preference is a convenience; progress has its own warning.
    }
  }, [track]);
  useEffect(() => {
    const listener = () => {
      const p = location.hash.slice(1);
      if (pages.includes(p)) setPage(p);
    };
    window.addEventListener('hashchange', listener);
    return () => window.removeEventListener('hashchange', listener);
  }, []);
  useEffect(() => {
    if (!settings) return;
    const listener = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSettings(false);
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [settings]);
  const navigate = (p: string) => {
    setPage(p);
    location.hash = p;
    setMobileMenu(false);
    window.scrollTo(0, 0);
  };
  const start = (id?: string) => {
    setFocus(id);
    setSessionKey((k) => k + 1);
    navigate('study');
  };
  const startPy = (id?: string) => {
    setPyFocus(id);
    setPySessionKey((k) => k + 1);
    navigate('python-study');
  };
  const openBackend = (id?: string) => {
    setBackendLesson((b) => ({ id, key: b.key + 1 }));
    navigate('backend');
  };
  const startMath = (id?: string) => {
    setMathFocus(id);
    setMathSessionKey((k) => k + 1);
    navigate('math-study');
  };
  const openMathTheory = () => {
    setMathTheoryKey((k) => k + 1);
    navigate('math-theory');
  };
  const openInterviewTrack = (track: string, id?: string) => {
    setOpenLessons((open) => ({ ...open, [track]: { id, key: (open[track]?.key ?? 0) + 1 } }));
    navigate(track);
  };
  const switchTrack = (t: Track) => {
    setTrack(t);
    navigate(trackHome(t));
  };
  const nav = navFor(track);
  const active = interviewTracks.find((t) => t.id === pageTrack[page]);
  const activeNav = page === 'build' ? 'python' : page;
  const openNav = (id: string) =>
    id === 'study'
      ? start()
      : id === 'python-study'
        ? startPy()
        : id === 'backend'
          ? openBackend()
          : id === 'math-study'
            ? startMath()
            : id === 'math-theory'
              ? openMathTheory()
              : interviewTracks.some((t) => t.id === id)
                ? openInterviewTrack(id)
                : navigate(id);
  const record = (a: Attempt) => setProgress((p) => recordAttempt(p, a));
  const today = new Set(todayAttempts(progress).map((a) => a.questionId)).size;
  const exportData = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `upskilling-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage('Progress backup downloaded.');
  };
  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
        <div className="sidebar-brand">
          <Brand />
          <button
            className="icon-button mobile-close"
            aria-label="Close navigation"
            onClick={() => setMobileMenu(false)}
          >
            <X size={21} />
          </button>
        </div>
        <div className="nav-label">LEARNING TRACK</div>
        <div className="track-switcher" role="group" aria-label="Learning track">
          <button
            className={`track-switch ${track === 'sql' ? 'active' : ''}`}
            aria-pressed={track === 'sql'}
            onClick={() => switchTrack('sql')}
          >
            <span className="sql-badge">
              <DatabaseIcon />
            </span>
            <span>
              <strong>Database learning</strong>
              <small>SQL practice & theory</small>
            </span>
          </button>
          <button
            className={`track-switch ${track === 'python' ? 'active' : ''}`}
            aria-pressed={track === 'python'}
            onClick={() => switchTrack('python')}
          >
            <span className="sql-badge python-badge">
              <Code2 size={18} />
            </span>
            <span>
              <strong>Python & backend</strong>
              <small>APIs, tests, Git & Docker</small>
            </span>
          </button>
          <button
            className={`track-switch ${track === 'math' ? 'active' : ''}`}
            aria-pressed={track === 'math'}
            onClick={() => switchTrack('math')}
          >
            <span className="sql-badge math-badge">
              <Sigma size={18} />
            </span>
            <span>
              <strong>Math for ML</strong>
              <small>Linear algebra to Adam</small>
            </span>
          </button>
          {interviewTracks.map((t) => (
            <button
              key={t.id}
              className={`track-switch ${track === t.id ? 'active' : ''}`}
              aria-pressed={track === t.id}
              onClick={() => switchTrack(t.id)}
            >
              <span className={`sql-badge ${t.id}-badge`}>
                <t.icon size={18} />
              </span>
              <span>
                <strong>{t.name}</strong>
                <small>{t.tagline}</small>
              </span>
            </button>
          ))}
        </div>
        <div className="nav-label">WORKSPACE</div>
        <nav aria-label="Main navigation">
          {nav.map((n) => (
            <button
              key={n.id}
              className={`nav-item ${activeNav === n.id ? 'active' : ''}`}
              aria-current={activeNav === n.id ? 'page' : undefined}
              onClick={() => openNav(n.id)}
            >
              <n.icon size={19} />
              <span>{n.label}</span>
              {activeNav === n.id && <span className="nav-active-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-goal">
            <span className="goal-icon">
              <Leaf size={20} />
            </span>
            <strong>Make room for growth.</strong>
            <p>
              A few minutes today.
              <br />A stronger you tomorrow.
            </p>
            <div>
              <span>Daily goal</span>
              <strong>
                {today} / {progress.dailyGoal}
              </strong>
            </div>
            <ProgressBar value={(today / progress.dailyGoal) * 100} />
          </div>
          <button
            className="nav-item settings-link"
            onClick={() => {
              setSettings(true);
              setMessage('');
            }}
          >
            <Settings2 size={18} />
            <span>Preferences</span>
          </button>
          <div className="sidebar-footer">
            <span className="little-leaf">✳</span>Built for the curious.
          </div>
        </div>
      </aside>
      {mobileMenu && <div className="sidebar-shade" onClick={() => setMobileMenu(false)} />}
      <div className="app-content">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileMenu(true)}
            >
              <Menu size={22} />
            </button>
            <span className="desktop-breadcrumb">
              Workspace<span className="breadcrumb-slash">/</span>
            </span>
            <span>
              {page === 'build'
                ? 'Build project'
                : (nav.find((n) => n.id === page)?.label ?? 'Overview')}
            </span>
          </div>
          <div className="topbar-right">
            <span className="saved-indicator">
              <span />
              {storageError ? 'Save unavailable' : 'Progress saved on this device'}
            </span>
            <button
              className="profile-button"
              aria-label="Open preferences"
              onClick={() => {
                setSettings(true);
                setMessage('');
              }}
            >
              Y<span />
            </button>
          </div>
        </header>
        {storageError && (
          <div className="storage-alert" role="alert">
            {storageError}
            <button onClick={exportData}>Export backup</button>
          </div>
        )}
        <main id="main-content" key={page}>
          {page === 'overview' ? (
            <Dashboard progress={progress} start={start} navigate={navigate} />
          ) : page === 'path' ? (
            <LearningPath progress={progress} start={start} />
          ) : page === 'theory' ? (
            <TheoryTrack
              key="database"
              track={databaseTrack}
              progress={progress}
              onRecord={record}
              onBridge={() => navigate('path')}
            />
          ) : page === 'backend' ? (
            <TheoryTrack
              key={`backend-${backendLesson.key}`}
              track={backendTrack}
              initialLesson={backendLesson.id}
              progress={progress}
              onRecord={record}
              onBridge={() => navigate('python')}
            />
          ) : page === 'python' || page === 'build' ? (
            <PythonPath
              progress={progress}
              tab={page === 'build' ? 'build' : 'concepts'}
              onTab={(t) => navigate(t === 'build' ? 'build' : 'python')}
              start={startPy}
              onToggle={(id) => setProgress((p) => toggleChecklist(p, id))}
              onTheory={openBackend}
            />
          ) : page === 'python-study' ? (
            <PythonStudy
              key={pySessionKey}
              progress={progress}
              focus={pyFocus}
              onRecord={record}
              onExit={() => navigate('python')}
              onRestart={() => startPy(pyFocus)}
            />
          ) : page === 'math' ? (
            <MathPath progress={progress} start={startMath} onTheory={openMathTheory} />
          ) : page === 'math-theory' ? (
            <TheoryTrack
              key={`math-${mathTheoryKey}`}
              track={mathTrack}
              progress={progress}
              onRecord={record}
              onBridge={() => navigate('math')}
            />
          ) : page === 'math-study' ? (
            <PythonStudy
              key={mathSessionKey}
              track={mathCodeTrack}
              progress={progress}
              focus={mathFocus}
              onRecord={record}
              onExit={() => navigate('math')}
              onRestart={() => startMath(mathFocus)}
            />
          ) : active && page === active.id ? (
            <TheoryTrack
              key={`${active.id}-${openLessons[active.id]?.key ?? 0}`}
              track={active.track}
              initialLesson={openLessons[active.id]?.id}
              progress={progress}
              onRecord={record}
              onBridge={() => navigate(`${active.id}-interview`)}
              onInterview={() => navigate(`${active.id}-interview`)}
            />
          ) : active && page === `${active.id}-review` ? (
            <TheoryTrack
              key={page}
              track={active.track}
              initialMode="practice"
              progress={progress}
              onRecord={record}
              onBridge={() => navigate(`${active.id}-interview`)}
              onInterview={() => navigate(`${active.id}-interview`)}
            />
          ) : active ? (
            <InterviewPrep
              key={page}
              track={active.track}
              progress={progress}
              onRate={(id, ready) => setProgress((p) => setInterviewReady(p, id, ready))}
              onLessons={() => openInterviewTrack(active.id)}
              onReadLesson={(id) => openInterviewTrack(active.id, id)}
            />
          ) : page === 'study' ? (
            <Study
              key={sessionKey}
              progress={progress}
              focus={focus}
              onRecord={record}
              onExit={() => navigate('overview')}
              onRestart={() => start(focus)}
            />
          ) : (
            <ProgressView
              progress={progress}
              start={start}
              startPython={startPy}
              startMath={startMath}
              navigate={navigate}
            />
          )}
        </main>
        <footer className="app-footer">
          <span>Small steps. Lasting knowledge.</span>
          <span>
            <ShieldCheck size={13} />
            Your learning, at your pace.
          </span>
        </footer>
      </div>
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {nav.map((n) => (
          <button
            key={n.id}
            className={activeNav === n.id ? 'active' : ''}
            onClick={() => openNav(n.id)}
          >
            <n.icon size={20} />
            <span>{n.mobile}</span>
          </button>
        ))}
      </nav>
      {settings && (
        <Modal title="Make it your own" onClose={() => setSettings(false)}>
          <div className="settings-section">
            <span className="settings-label">
              <Sparkles size={18} />
              Your daily goal
            </span>
            <p>Choose a sustainable number of questions to practice each day.</p>
            <div className="goal-options">
              {[3, 5, 10, 15].map((n) => (
                <button
                  className={progress.dailyGoal === n ? 'selected' : ''}
                  key={n}
                  onClick={() => setProgress((p) => ({ ...p, dailyGoal: n }))}
                >
                  {n}
                  <small>questions</small>
                  {progress.dailyGoal === n && <Check size={13} />}
                </button>
              ))}
            </div>
          </div>
          <div className="settings-section">
            <span className="settings-label">
              <Download size={18} />
              Keep your progress
            </span>
            <p>
              Progress stays in this browser. Export a backup to move it to another device.
              Importing replaces the progress on this device.
            </p>
            <div className="settings-actions">
              <button className="button secondary" onClick={exportData}>
                <Download size={15} />
                Export backup
              </button>
              <button className="button secondary" onClick={() => fileRef.current?.click()}>
                <Upload size={15} />
                Import backup
              </button>
            </div>
            <input
              type="file"
              accept="application/json,.json"
              hidden
              ref={fileRef}
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try {
                  if (file.size > 5_000_000) throw new Error('Choose a backup smaller than 5 MB.');
                  const p = parseProgress(await file.text());
                  setProgress(p);
                  setMessage('Progress imported successfully.');
                  navigate('progress');
                } catch (err) {
                  setMessage(err instanceof Error ? err.message : 'Could not read that file.');
                }
                e.target.value = '';
              }}
            />
            {message && (
              <p className="settings-message" role="status">
                {message}
              </p>
            )}
          </div>
          <div className="settings-section">
            <span className="settings-label">
              <MonitorSmartphone size={18} />
              Made for your pocket, too
            </span>
            <p>
              Open this app in your phone browser and choose “Add to Home Screen” from the browser
              menu. After the first visit, cached lessons and previously loaded SQL, Python and
              NumPy tools can work offline. Python downloads once, the first time you practise it,
              and NumPy the first time you practise math.
            </p>
          </div>
          <div className="settings-section about-settings">
            <span className="settings-label">
              <BookOpen size={18} />
              How learning adapts
            </span>
            <p>
              Missed or guided answers prioritize a related question. Three independently solved
              questions build concept mastery; reviews return over time. The theory tracks add
              simpler explanations, worked examples, and step-by-step breakdowns. Python and math
              exercises are graded by running real tests in your browser. Every track counts toward
              your daily goal and shares this backup. This version uses curated lessons and
              rule-based adaptation, rather than a live AI chat tutor.
            </p>
            <a href="https://www.sqlite.org/lang.html" target="_blank" rel="noreferrer">
              SQLite language reference
              <ArrowUpRight size={14} />
            </a>
          </div>
          <div className="reset-section">
            {reset ? (
              <>
                <p>
                  Delete all practice history on this device? Export a backup first if you want to
                  keep it.
                </p>
                <div className="settings-actions">
                  <button
                    className="button danger"
                    onClick={() => {
                      setProgress(emptyProgress());
                      setReset(false);
                      setMessage('Your progress has been reset.');
                      navigate('overview');
                    }}
                  >
                    Delete progress
                  </button>
                  <button className="button secondary" onClick={() => setReset(false)}>
                    Keep progress
                  </button>
                </div>
              </>
            ) : (
              <button className="text-button danger-text" onClick={() => setReset(true)}>
                Reset learning progress
              </button>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
function DatabaseIcon() {
  return (
    <svg width="19" height="21" viewBox="0 0 20 22" fill="none" aria-hidden="true">
      <ellipse cx="10" cy="5" rx="7" ry="3" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M3 5v12c0 1.65 3.13 3 7 3s7-1.35 7-3V5M3 11c0 1.65 3.13 3 7 3s7-1.35 7-3"
        stroke="currentColor"
        strokeWidth="1.6"
      />
    </svg>
  );
}

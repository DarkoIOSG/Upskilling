import type { TheoryTrackConfig } from '../lib/theory-types';
import { backendLessons, backendModules } from './backend-theory';
import { backendBooks, backendFurtherReading, backendReadings } from './backend-theory-sources';
import { theoryLessons, theoryModules } from './theory';
import { theoryBooks, theoryReadings } from './theory-sources';

export const databaseTrack: TheoryTrackConfig = {
  id: 'database',
  lessons: theoryLessons,
  modules: theoryModules,
  books: theoryBooks,
  readings: theoryReadings,
  eyebrow: 'UNDERSTAND THE SYSTEM BEHIND THE SQL',
  title: ['Database', 'theory.'],
  searchPlaceholder: 'Find keys, normalization, recovery…',
  libraryText:
    'Every chapter and appendix in Database Design and every major section in Architecture has a lesson mapping below. These are study-guide introductions and original checks; the books provide the full treatment, detailed examples, and additional exercises. Neither is an industry certification standard.',
  references: {
    title: 'Current implementation references',
    text: 'Engine behavior can differ from the general theory. These official PostgreSQL references supplement the historical systems text.',
    links: [
      {
        label: 'Transaction isolation ↗',
        url: 'https://www.postgresql.org/docs/current/transaction-iso.html',
      },
      {
        label: 'Write-ahead logging ↗',
        url: 'https://www.postgresql.org/docs/current/wal-intro.html',
      },
      {
        label: 'Replication choices ↗',
        url: 'https://www.postgresql.org/docs/current/different-replication-solutions.html',
      },
    ],
  },
  bridge: {
    title: 'Connect the ideas to real SQL',
    text: 'The theory track builds concepts. Use the SQL track to practise executable queries, inspect results, and test edge cases.',
    action: 'Open SQL learning path',
  },
};

export const backendTrack: TheoryTrackConfig = {
  id: 'backend',
  lessons: backendLessons,
  modules: backendModules,
  books: backendBooks,
  readings: backendReadings,
  eyebrow: 'THE IDEAS BEHIND WORKING BACKENDS',
  title: ['Backend', 'theory.'],
  searchPlaceholder: 'Find status codes, fixtures, rebase…',
  libraryText:
    'Four free books carry the concepts: Think Python for the language, Architecture Patterns with Python for structure and testing, Pro Git for version control, and The Twelve-Factor App for running services. Official guides cover the tools that change quickly: FastAPI, Pydantic, pytest, HTTP and Docker. Each mapped unit links to its source. Lessons are original introductions and questions, not a substitute for reading.',
  further: {
    title: 'Go deeper: recommended paid books',
    text: 'Not needed for this track. Each is a strong next step once the free material feels comfortable.',
    items: backendFurtherReading,
  },
  bridge: {
    title: 'Practise it with real Python',
    text: 'The theory track builds understanding. The Python path runs your code and tests in the browser, and the build project takes you through Git and Docker on your own machine.',
    action: 'Open the Python path',
  },
};

export const allTheoryLessons = [...theoryLessons, ...backendLessons];
export const allTheoryLessonById = Object.fromEntries(allTheoryLessons.map((l) => [l.id, l]));
export const allTheoryQuestions = allTheoryLessons.flatMap((l) => l.checks);
export const allTheoryQuestionById = Object.fromEntries(allTheoryQuestions.map((q) => [q.id, q]));

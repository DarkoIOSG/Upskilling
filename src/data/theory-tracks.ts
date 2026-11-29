import type { TheoryTrackConfig } from '../lib/theory-types';
import { backendLessons, backendModules } from './backend-theory';
import { backendBooks, backendFurtherReading, backendReadings } from './backend-theory-sources';
import { dlLessons, dlModules } from './dl-theory';
import { dlBooks, dlReadings } from './dl-theory-sources';
import { evalsLessons, evalsModules } from './evals-theory';
import { evalsBooks, evalsFurtherReading, evalsReadings } from './evals-theory-sources';
import { llmLessons, llmModules } from './llm-theory';
import { llmBooks, llmFurtherReading, llmReadings } from './llm-theory-sources';
import { rlLessons, rlModules } from './rl-theory';
import { rlBooks, rlFurtherReading, rlReadings } from './rl-theory-sources';
import { rlhfLessons, rlhfModules } from './rlhf-theory';
import { rlhfBooks, rlhfFurtherReading, rlhfReadings } from './rlhf-theory-sources';
import { mathModules, mathTheoryLessons } from './math-theory';
import { mathBooks, mathFurtherReading, mathReadings } from './math-theory-sources';
import { systemsLessons, systemsModules } from './systems-theory';
import { systemsBooks, systemsFurtherReading, systemsReadings } from './systems-theory-sources';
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

export const mathTrack: TheoryTrackConfig = {
  id: 'math',
  lessons: mathTheoryLessons,
  modules: mathModules,
  books: mathBooks,
  readings: mathReadings,
  eyebrow: 'THE MATHEMATICS UNDER MACHINE LEARNING',
  title: ['Math', 'theory.'],
  searchPlaceholder: 'Find eigenvalues, KL divergence, Adam…',
  libraryText:
    'Two free books carry the concepts. Mathematics for Machine Learning covers linear algebra, matrix decompositions, vector calculus, probability and optimization; MacKay’s Information Theory, Inference, and Learning Algorithms builds the intuition for entropy, cross-entropy and KL divergence. Papers fill the one gap, adaptive optimizers such as Adam, and two matrix calculus guides and the NumPy docs support the practice. Each mapped unit opens its source, with PDF links going straight to the page. Lessons are original introductions and questions, not a substitute for reading.',
  further: {
    eyebrow: 'OPTIONAL · FREE',
    title: 'Go further: free next books',
    text: 'Not needed for this track. Each is free to read online and picks up where these two books stop.',
    items: mathFurtherReading,
  },
  bridge: {
    title: 'Compute it with real NumPy',
    text: 'The theory track builds understanding. The math path turns each idea into NumPy code checked by real tests, from projections and gradients to KL divergence and Adam.',
    action: 'Open the math path',
  },
};

export const dlTrack: TheoryTrackConfig = {
  id: 'dl',
  lessons: dlLessons,
  modules: dlModules,
  books: dlBooks,
  readings: dlReadings,
  eyebrow: 'UNDERSTAND IT WELL ENOUGH TO EXPLAIN IT',
  title: ['Deep learning', 'theory.'],
  searchPlaceholder: 'Find batch norm, double descent, Chinchilla…',
  libraryText:
    'Three books, used differently. Understanding Deep Learning is the main text: free, modern and clear about why things work, with each mapped section listed by its printed page in the free PDF. Bishop and Bishop’s Deep Learning: Foundations and Concepts is the more rigorous, probabilistic companion; it is a paid book, often available through a library, so its chapters are mapped by title and pages. Goodfellow, Bengio and Courville is reference only: free online and still the classic, but from 2016, before transformers, modern normalization and scaling laws. Papers carry what the books cover lightly, above all scaling laws. Lessons are original explanations and questions, not a substitute for reading.',
  bridge: {
    title: 'Practise explaining it out loud',
    text: 'Every lesson has interview questions with the points a strong answer covers and a likely follow-up. Interview prep works through them one at a time and remembers which ones you can already answer.',
    action: 'Open interview prep',
  },
};

export const llmTrack: TheoryTrackConfig = {
  id: 'llm',
  lessons: llmLessons,
  modules: llmModules,
  books: llmBooks,
  readings: llmReadings,
  eyebrow: 'HOW LARGE LANGUAGE MODELS WORK, INSIDE AND OUT',
  title: ['LLM', 'theory.'],
  searchPlaceholder: 'Find RoPE, top-p, KV cache…',
  libraryTitle: 'Your reading library',
  libraryText:
    'Two books, used differently, and the three papers behind the modern recipe. Raschka’s Build a Large Language Model (From Scratch) is the main text: it implements a GPT model end to end, and each mapped section opens its free chapter notebook. Alammar and Grootendorst’s Hands-On Large Language Models gives the intuition and visuals, mapped by chapter. Both are paid books whose authors publish all the code free on GitHub. Attention Is All You Need, Chinchilla and the Llama 3 report are mapped by section, with links straight to the page in each PDF. Further papers cover what the books treat briefly: RoPE and long context, sampling methods, serving, and calibration. Lessons are original explanations and questions, not a substitute for reading.',
  further: {
    eyebrow: 'OPTIONAL · FREE',
    title: 'Go further: free visual guides and videos',
    text: 'Not needed for this track. Each is free and explains the same ideas from another angle.',
    items: llmFurtherReading,
  },
  bridge: {
    title: 'Practise explaining it out loud',
    text: 'Every lesson has interview questions with the points a strong answer covers and a likely follow-up. Interview prep works through them one at a time and remembers which ones you can already answer.',
    action: 'Open interview prep',
  },
};

export const rlTrack: TheoryTrackConfig = {
  id: 'rl',
  lessons: rlLessons,
  modules: rlModules,
  books: rlBooks,
  readings: rlReadings,
  eyebrow: 'FROM BELLMAN EQUATIONS TO PPO',
  title: ['Reinforcement learning', 'theory.'],
  searchPlaceholder: 'Find Bellman, GAE, PPO clipping…',
  libraryText:
    'Sutton and Barto’s Reinforcement Learning: An Introduction is the core text and is free from the authors: chapters 1 to 6 and 9 to 13 are mapped section by section, and each link opens the PDF at the right page, with the printed page in the label. OpenAI’s Spinning Up is the practical bridge to policy-gradient code, linked section by section from its key concepts, its derivation of the policy gradient and its algorithm pages. The PPO and GAE papers are mapped by section with links to the page in the PDF, and further papers cover REINFORCE, TRPO, A3C, DQN, DDPG, TD3, SAC, exploration bonuses and what matters in practice. Lessons are original explanations and questions, not a substitute for reading.',
  further: {
    eyebrow: 'OPTIONAL · FREE',
    title: 'Go further: free courses and guides',
    text: 'Not needed for this track. Each is free and covers the same ground from another angle.',
    items: rlFurtherReading,
  },
  bridge: {
    title: 'Practise explaining it out loud',
    text: 'Every lesson has interview questions with the points a strong answer covers and a likely follow-up. Interview prep works through them one at a time and remembers which ones you can already answer.',
    action: 'Open interview prep',
  },
};

export const rlhfTrack: TheoryTrackConfig = {
  id: 'rlhf',
  lessons: rlhfLessons,
  modules: rlhfModules,
  books: rlhfBooks,
  readings: rlhfReadings,
  eyebrow: 'HOW MODELS ARE TUNED TO HUMAN PREFERENCES',
  title: ['RLHF', 'theory.'],
  searchPlaceholder: 'Find Bradley–Terry, DPO, LoRA…',
  libraryText:
    'Nathan Lambert’s Reinforcement Learning from Human Feedback is the core text and is free online: its chapters on instruction tuning, reward models, reinforcement learning, rejection sampling, direct alignment, preference data, AI feedback, over-optimization and regularization are mapped section by section, and each link opens the section on the web edition. The six papers behind the modern recipe — InstructGPT, Constitutional AI, DPO, LoRA, QLoRA and Tülu 3 — are mapped by section with links to the page in each PDF. Further papers cover the Bradley–Terry model, the origins of RLHF, RLOO and GRPO, IPO and KTO, process reward models, over-optimization, length bias and sycophancy. Lessons are original explanations and questions, not a substitute for reading.',
  further: {
    eyebrow: 'OPTIONAL · FREE',
    title: 'Go further: free courses, guides and libraries',
    text: 'Not needed for this track. Each is free and helps you put the ideas into practice.',
    items: rlhfFurtherReading,
  },
  bridge: {
    title: 'Practise explaining it out loud',
    text: 'Every lesson has interview questions with the points a strong answer covers and a likely follow-up. Interview prep works through them one at a time and remembers which ones you can already answer.',
    action: 'Open interview prep',
  },
};

export const evalsTrack: TheoryTrackConfig = {
  id: 'evals',
  lessons: evalsLessons,
  modules: evalsModules,
  books: evalsBooks,
  readings: evalsReadings,
  eyebrow: 'MEASURE MODELS AS CAREFULLY AS A BACKTEST',
  title: ['Evals and data', 'theory.'],
  searchPlaceholder: 'Find contamination, position bias, power…',
  libraryTitle: 'Your reading library',
  libraryText:
    'Chip Huyen’s AI Engineering is the core text. It is a paid book, so its evaluation and dataset sections are mapped by printed page from the author’s public table of contents, and the lessons attribute to it only what the author’s public chapter summaries say. Six free papers carry the detail and are linked to the page: MT-Bench on LLM judges, Miller on error bars, The Leaderboard Illusion, GSM1k on contamination, Lee and colleagues on deduplication, and FineWeb on filtering. Further papers cover judge biases, significance and power, reuse of a holdout, synthetic data and model collapse, and two finance papers on backtest overfitting give the parallel. Lessons are original explanations and questions, not a substitute for reading.',
  further: {
    eyebrow: 'OPTIONAL · FREE',
    title: 'Go further: free guides and tools',
    text: 'Not needed for this track. Each is free and helps you put the ideas into practice.',
    items: evalsFurtherReading,
  },
  bridge: {
    title: 'Practise explaining it out loud',
    text: 'Every lesson has interview questions with the points a strong answer covers and a likely follow-up. Interview prep works through them one at a time and remembers which ones you can already answer.',
    action: 'Open interview prep',
  },
};

export const systemsTrack: TheoryTrackConfig = {
  id: 'systems',
  lessons: systemsLessons,
  modules: systemsModules,
  books: systemsBooks,
  readings: systemsReadings,
  eyebrow: 'OPTIONAL · FOR SENIOR ROLES',
  title: ['LLM systems', 'theory.'],
  searchPlaceholder: 'Find ZeRO, loss scaling, TTFT…',
  libraryTitle: 'Your reading library',
  libraryText:
    'Hugging Face’s Ultra-Scale Playbook is the core text and is free online. It is one long page, so each mapped unit names the section to look for. Seven free papers carry the detail and are linked to the page: ZeRO, PyTorch FSDP, Mixed Precision Training, Megatron-LM scaling, PagedAttention (vLLM), Sarathi-Serve and DistServe. The vLLM documentation covers current behaviour, and chapter 9 of Chip Huyen’s AI Engineering, a paid book, is mapped by printed page from the author’s public table of contents. Lessons are original explanations and questions, not a substitute for reading.',
  further: {
    eyebrow: 'OPTIONAL · FREE',
    title: 'Go further: free books and code',
    text: 'Not needed for this track. Each is free and goes deeper into building and running large models.',
    items: systemsFurtherReading,
  },
  bridge: {
    title: 'Practise explaining it out loud',
    text: 'Every lesson has interview questions with the points a strong answer covers and a likely follow-up. Interview prep works through them one at a time and remembers which ones you can already answer.',
    action: 'Open interview prep',
  },
};

export const allTheoryLessons = [
  ...theoryLessons,
  ...backendLessons,
  ...mathTheoryLessons,
  ...dlLessons,
  ...llmLessons,
  ...rlLessons,
  ...rlhfLessons,
  ...evalsLessons,
  ...systemsLessons,
];
export const allInterviewQuestions = allTheoryLessons.flatMap((l) => l.interview ?? []);
export const interviewIds = allInterviewQuestions.map((q) => q.id);
export const allTheoryLessonById = Object.fromEntries(allTheoryLessons.map((l) => [l.id, l]));
export const allTheoryQuestions = allTheoryLessons.flatMap((l) => l.checks);
export const allTheoryQuestionById = Object.fromEntries(allTheoryQuestions.map((q) => [q.id, q]));

export type Level = 'Foundations' | 'Intermediate' | 'Advanced' | 'Interview';
export interface Topic {
  id: string;
  title: string;
  description: string;
  level: Level;
  lesson: string;
  example: string;
  takeaway: string;
}
export interface UnderstandingCheck {
  prompt: string;
  options: [string, string, string];
  answer: number;
  explanation: string;
}
export interface MiniLesson {
  mentalModel: string;
  tips: [string, string];
  pitfall: string;
  checks: [UnderstandingCheck, UnderstandingCheck];
  reference: { title: string; url: string };
}
interface BaseQuestion {
  id: string;
  topic: string;
  title: string;
  prompt: string;
  hint: string;
  explanation: string;
}
export interface SqlQuestion extends BaseQuestion {
  type: 'sql';
  solution: string;
  starter: string;
  ordered?: boolean;
}
export interface ChoiceQuestion extends BaseQuestion {
  type: 'choice';
  options: string[];
  answer: number;
}
export type Question = SqlQuestion | ChoiceQuestion;
export interface Attempt {
  questionId: string;
  topicId: string;
  correct: boolean;
  assisted: boolean;
  at: number;
}
export interface TopicProgress {
  masteredQuestions: string[];
  needsReview: boolean;
  dueAt: number;
  interval: number;
}
export interface Progress {
  version: 1;
  attempts: Attempt[];
  topics: Record<string, TopicProgress>;
  dailyGoal: number;
  // Self-reported build project steps. Optional so older backups stay valid.
  checklist?: string[];
  // Interview questions the learner rated as ready. Self-reported, like the
  // checklist, and never counted as mastery.
  interview?: string[];
}
export interface QueryResult {
  columns: string[];
  values: (string | number | null)[][];
}
export interface Evaluation {
  correct: boolean;
  actual?: QueryResult;
  expected?: QueryResult;
  error?: string;
  hiddenFailure?: boolean;
}

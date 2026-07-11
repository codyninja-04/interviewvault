import type {
  Difficulty,
  InterviewFormat,
  Outcome,
  QuestionType,
  RoundType,
} from './types';

// App wide constants: the free tier ceilings and the option lists that fill the
// log form, the vault filters and the settings page.

export const FREE_PLAN = {
  maxInterviews: 3,
  maxQuestions: 15,
  monthlyAiGenerations: 0, // AI features are Pro only on the free tier
} as const;

export const PRO_PLAN = {
  priceUsd: 10,
} as const;

export const ROUND_TYPES: { key: RoundType; label: string }[] = [
  { key: 'phone_screen', label: 'Phone screen' },
  { key: 'technical_online', label: 'Technical (online)' },
  { key: 'technical_onsite', label: 'Technical (onsite)' },
  { key: 'system_design', label: 'System design' },
  { key: 'behavioral', label: 'Behavioural' },
  { key: 'case_study', label: 'Case study' },
  { key: 'pair_programming', label: 'Pair programming' },
  { key: 'final', label: 'Final round' },
  { key: 'other', label: 'Other' },
];

export const QUESTION_TYPES: { key: QuestionType; label: string; color: string }[] = [
  { key: 'algorithm', label: 'Algorithm', color: '#3B82F6' },
  { key: 'data_structure', label: 'Data structure', color: '#3B82F6' },
  { key: 'system_design', label: 'System design', color: '#8B5CF6' },
  { key: 'behavioral', label: 'Behavioural', color: '#F59E0B' },
  { key: 'sql', label: 'SQL', color: '#14B8A6' },
  { key: 'debugging', label: 'Debugging', color: '#14B8A6' },
  { key: 'code_review', label: 'Code review', color: '#8B5CF6' },
  { key: 'estimation', label: 'Estimation', color: '#F59E0B' },
  { key: 'domain_knowledge', label: 'Domain knowledge', color: '#94A3B8' },
  { key: 'other', label: 'Other', color: '#94A3B8' },
];

// The short list surfaced as chips on the log form, the full list lives above.
export const QUICK_QUESTION_TYPES: QuestionType[] = [
  'algorithm',
  'system_design',
  'behavioral',
  'sql',
  'other',
];

export const DIFFICULTIES: { key: Difficulty; label: string }[] = [
  { key: 'easy', label: 'Easy' },
  { key: 'medium', label: 'Medium' },
  { key: 'hard', label: 'Hard' },
];

export const FORMATS: { key: InterviewFormat; label: string }[] = [
  { key: 'video', label: 'Video' },
  { key: 'phone', label: 'Phone' },
  { key: 'onsite', label: 'Onsite' },
  { key: 'async', label: 'Async' },
];

export const OUTCOMES: { key: Outcome; label: string }[] = [
  { key: 'passed', label: 'Passed' },
  { key: 'failed', label: 'Failed' },
  { key: 'pending', label: 'Pending' },
  { key: 'withdrawn', label: 'Withdrawn' },
  { key: 'no_show', label: 'No show' },
];

export const PLATFORMS = [
  'CoderPad',
  'HackerRank',
  'CodeSignal',
  'Google Docs',
  'Whiteboard',
  'Zoom',
  'Google Meet',
  'Other',
] as const;

export const LANGUAGE_OPTIONS = [
  'python',
  'javascript',
  'typescript',
  'java',
  'go',
  'c++',
  'c#',
  'rust',
  'kotlin',
  'swift',
] as const;

// The tags preloaded as suggestions on the question logger. The user's own past
// tags are merged in ahead of these at runtime.
export const COMMON_TOPIC_TAGS = [
  'arrays',
  'strings',
  'hashmap',
  'two_pointers',
  'sliding_window',
  'binary_search',
  'linked_list',
  'trees',
  'graphs',
  'bfs',
  'dfs',
  'dynamic_programming',
  'greedy',
  'backtracking',
  'recursion',
  'sorting',
  'heap',
  'stack',
  'queue',
  'trie',
  'bit_manipulation',
  'sql_joins',
  'indexing',
  'concurrency',
  'caching',
  'load_balancing',
  'database_design',
  'api_design',
  'distributed_systems',
  'scalability',
  'leadership',
  'conflict',
  'ownership',
  'ambiguity',
] as const;

// Radar axes the patterns page always shows, so the shape stays comparable over
// time even before Claude has much to work with.
export const RADAR_TOPICS = [
  'Algorithms',
  'Data Structures',
  'System Design',
  'Behavioral',
  'SQL',
  'Code Quality',
  'Problem Decomposition',
] as const;

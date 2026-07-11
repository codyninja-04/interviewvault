// Shared domain types. These mirror the columns in
// supabase/migrations/001_initial_schema.sql, so keep the two in step.

export type RoundType =
  | 'phone_screen'
  | 'technical_online'
  | 'technical_onsite'
  | 'system_design'
  | 'behavioral'
  | 'case_study'
  | 'pair_programming'
  | 'final'
  | 'other';

export type QuestionType =
  | 'algorithm'
  | 'data_structure'
  | 'system_design'
  | 'behavioral'
  | 'sql'
  | 'debugging'
  | 'code_review'
  | 'estimation'
  | 'domain_knowledge'
  | 'other';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type Outcome = 'passed' | 'failed' | 'pending' | 'no_show' | 'withdrawn';

export type InterviewFormat = 'video' | 'phone' | 'onsite' | 'async';

export type IdealAnswerSource = 'claude' | 'user' | 'both';

export interface UserProfile {
  user_id: string;
  updated_at: string;
  display_name: string | null;
  current_role: string | null;
  years_experience: number | null;
  primary_language: string;
  target_companies: string[];
  onboarding_complete: boolean;
  is_pro: boolean;
  ai_generations_used_this_month: number;
  usage_period_start: string;
  total_interviews: number;
  total_questions_logged: number;
  avg_self_rating: number | null;
}

export interface InterviewEntry {
  id: string;
  user_id: string;
  created_at: string;
  updated_at: string;
  company_name: string;
  role_title: string;
  interview_date: string;
  round_type: RoundType | null;
  interviewer_role: string | null;
  duration_minutes: number | null;
  format: InterviewFormat | null;
  platform: string | null;
  outcome: Outcome | null;
  overall_self_rating: number | null;
  what_went_well: string | null;
  what_went_badly: string | null;
  biggest_mistake: string | null;
  key_lesson: string | null;
  general_notes: string | null;
  questions?: InterviewQuestion[];
}

export interface InterviewQuestion {
  id: string;
  entry_id: string;
  user_id: string;
  created_at: string;
  question_text: string;
  question_type: QuestionType | null;
  topic_tags: string[];
  difficulty: Difficulty | null;
  company_name: string;
  my_answer: string | null;
  self_performance_rating: number | null;
  time_taken_minutes: number | null;
  got_hint: boolean;
  completed_fully: boolean;
  ideal_answer: string | null;
  ideal_answer_generated_by: IdealAnswerSource | null;
  key_insight: string | null;
  what_i_missed: string | null;
  time_to_solve: string | null;
  needs_more_practice: boolean;
  next_review_date: string | null;
  reviewed_count: number;
}

export interface PatternInsight {
  type: 'weakness' | 'strength' | 'behavioral' | 'timing' | 'recurring';
  title: string;
  description: string;
  evidence: string;
  recommendation: string;
}

export interface RadarPoint {
  topic: string;
  score: number;
  fullMark: number;
}

export interface PatternAnalysis {
  id: string;
  user_id: string;
  generated_at: string;
  based_on_questions: number | null;
  strong_topics: string[] | null;
  weak_topics: string[] | null;
  patterns: PatternInsight[];
  radar_data: RadarPoint[] | null;
  top_recommendation: string | null;
}

export interface PrepBrief {
  id: string;
  user_id: string;
  generated_at: string;
  target_company: string;
  target_role: string;
  interview_date: string | null;
  round_type: string | null;
  brief_markdown: string;
  questions_to_review: string[] | null;
  focus_areas: string[] | null;
}

export type AccountStatus = "active" | "blocked";
export type DifficultyLevel = "easy" | "medium" | "hard";
export type AccessType = "free" | "paid";
export type PackageStatus = "draft" | "published" | "archived";
export type ExplanationVisibility = "submit" | "pass" | "never";
export type AttemptStatus = "in_progress" | "submitted" | "expired";
export type AdminRole = "owner" | "admin" | "editor";

export interface QuestionCategory {
  id: string;
  code: string;
  name: string;
  description: string | null;
  correct_score: number;
  wrong_score: number;
  passing_grade: number;
}

export interface ExamPackage {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  access_type: AccessType;
  max_attempts: number;
  show_explanation_after: ExplanationVisibility;
  status: PackageStatus;
  is_simulation: boolean;
  passing_grade_twk: number;
  passing_grade_tiu: number;
  passing_grade_tkp: number;
  total_passing_grade: number;
  published_at: string | null;
  created_at: string;
}

export interface CategoryCount {
  category_code: string;
  category_name: string;
  total: number;
}

export interface PackageListItem extends ExamPackage {
  question_count: number;
  category_counts: CategoryCount[];
  best_attempt_id: string | null;
  best_score: number | null;
  attempt_count: number;
}

export interface OptionItem {
  id: string;
  label: string;
  option_text: string;
  option_image_url: string | null;
}

export interface ExamQuestion {
  id: string;
  category_code: string;
  category_name: string;
  question_text: string;
  question_image_url: string | null;
  options: OptionItem[];
}

export interface ExamAttemptInfo {
  id: string;
  status: AttemptStatus;
  started_at: string;
  ends_at: string;
  package: {
    id: string;
    name: string;
    slug: string;
    duration_minutes: number;
  };
}

export interface ExamPayload {
  attempt: ExamAttemptInfo;
  server_now: string;
  questions: ExamQuestion[];
}

export interface ExamResult {
  attempt_id: string;
  user_id: string;
  package_id: string;
  score_twk: number;
  score_tiu: number;
  score_tkp: number;
  total_score: number;
  max_twk: number;
  max_tiu: number;
  max_tkp: number;
  max_total: number;
  correct_count: number;
  wrong_count: number;
  empty_count: number;
  passed: boolean;
  duration_seconds: number;
  computed_at: string;
}

export interface SubmitResponse {
  already_submitted: boolean;
  result: ExamResult;
}

export interface ReviewOption extends OptionItem {
  score: number;
  is_key: boolean;
}

export interface ReviewItem {
  question_id: string;
  category_code: string;
  category_name: string;
  question_text: string;
  question_image_url: string | null;
  selected_option_id: string | null;
  is_flagged: boolean;
  options: ReviewOption[];
  explanation: string | null;
  reference: string | null;
}

export interface ReviewPayload {
  explanation_allowed: boolean;
  result: ExamResult;
  items: ReviewItem[];
}

export interface AttemptAnswer {
  question_id: string;
  selected_option_id: string | null;
  is_flagged: boolean;
}

export interface UserProfile {
  id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  status: AccountStatus;
}

export interface HistoryItem {
  attempt_id: string;
  package_id: string;
  package_name: string;
  status: AttemptStatus;
  total_score: number | null;
  score_twk: number | null;
  score_tiu: number | null;
  score_tkp: number | null;
  passed: boolean | null;
  started_at: string;
  submitted_at: string | null;
} 
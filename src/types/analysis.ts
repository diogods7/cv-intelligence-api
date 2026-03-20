export type CvRow = {
  id: string;
  raw_text: string;
  status: string;
  summary: string | null;
  skills_json: Array<string> | null;
  seniority: string | null;
  primary_track: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
};

export type JobRow = {
  id: string;
  description: string;
  title: string;
  desired_skills_json: Array<string>;
  created_at: string;
  updated_at: string;
}

export type MatchRow = {
  id: string;
  cv_id: string;
  job_id: string;
  status: string;
  score: number | null;
  strengths_json: Array<string>| null;
  gaps_json: Array<string>| null;
  recommendation: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
};
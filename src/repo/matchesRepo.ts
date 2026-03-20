import { pool } from "../db.js";
import type { CvRow, JobRow, MatchRow } from "../types/analysis.js";
import crypto from "node:crypto"
import { findCvById } from "./cvsRepo.js";
import { findJobById } from "./jobsRepo.js";

export async function createMatch(data: {
  cvId: string;
  jobId: string;
}): Promise<MatchRow> {
  const id = crypto.randomUUID()

  const result = await pool.query<MatchRow>(
    `
      INSERT INTO matches (id, cv_id, job_id, status)
      VALUES ($1, $2, $3, 'queued')
      RETURNING *
    `,
    [id, data.cvId, data.jobId]
  )

  return result.rows[0]
}

export async function findMatchById(id: string): Promise<MatchRow & {cv: CvRow, job: JobRow} | null>{
  const matchResult = await pool.query<MatchRow>(
    "SELECT * FROM matches WHERE id = $1",
    [id]
  )

  const match = matchResult.rows[0]
  if (!match) {
    return null
  }

  const cvResult = await findCvById(match.cv_id)
  const jobResult = await findJobById(match.job_id)

  if (!cvResult || !jobResult) {
    return null
  }

  return {
    ...match,
    cv: cvResult,
    job: jobResult
  }
}


export async function updateMatchStatus(id: string, status: string, error?: string | null) {
  const result = await pool.query<MatchRow>(
    `
      UPDATE matches
      SET status = $2, error = $3, updated_at = NOW()
      WHERE id = $1
    `,
    [id, status, error ?? null]
  )

  return result.rows[0]
}

export async function saveMatchAnalysis(params: {
  id: string;
  score: number;
  strengths: Array<string>;
  gaps: Array<string>;
  recommendation: string;
}) {
  const result = await pool.query<MatchRow>(
    `
    UPDATE matches
    SET
        status = 'completed',
        score = $2,
        strengths_json = $3,
        gaps_json = $4,
        recommendation = $5,
        error = NULL,
        updated_at = NOW()
    WHERE id = $1
    RETURNING *
    `,
    [
        params.id,
        params.score,
        JSON.stringify(params.strengths),
        JSON.stringify(params.gaps),
        params.recommendation
    ]
  )

  return result.rows[0]

}
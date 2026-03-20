import { pool } from "../db.js";
import type { CvRow } from "../types/analysis.js";
import crypto from "node:crypto";

export async function createCv(rawText: string): Promise<CvRow> {
  const id = crypto.randomUUID();

  const result = await pool.query<CvRow>(
    `
        INSERT INTO cvs (id, raw_text, status)
        VALUES ($1, $2, 'uploaded')
        RETURNING *
      `,
    [id, rawText],
  );

  return result.rows[0];
}

export async function findCvById(id: string): Promise<CvRow | null> {
  const result = await pool.query<CvRow>(`SELECT * FROM cvs WHERE id = $1`, [
    id,
  ]);

  return result.rows[0] ?? null;
}

export async function updateCvStatus(
  id: string,
  status: string,
  error?: string | null,
) {
  const result = await pool.query<CvRow>(
    `
      UPDATE cvs
      SET status = $2, error = $3, updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `,
    [id, status, error ?? null],
  );

  return result.rows[0];
}

export async function saveCvAnalysis(params: {
  id: string;
  summary: string;
  skills: Array<string>;
  seniority: string;
  primaryTrack: string;
}) {
  const result = await pool.query(
    `
      UPDATE cvs
      SET
        status='completed',
        summary = $2,
        skills_json = $3,
        seniority = $4,
        primary_track = $5,
        error = NULL,
        updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `,
    [
      params.id,
      params.summary,
      JSON.stringify(params.skills),
      params.seniority,
      params.primaryTrack,
    ],
  );

  return result.rows[0];
}

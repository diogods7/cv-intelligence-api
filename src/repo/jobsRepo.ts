import { pool } from "../db.js";
import type { JobRow } from "../types/analysis.js";
import crypto from "node:crypto"

export async function createJob(data: {
  title: string;
  description: string;
  desiredSkills: Array<string>;
}): Promise<JobRow> {
  const id = crypto.randomUUID()

  const result = await pool.query<JobRow>(
    `
      INSERT INTO jobs (id, title, description, desired_skills_json)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `,
    [id, data.title, data.description, JSON.stringify(data.desiredSkills)]
  )

  return result.rows[0]
}

export async function findJobById (id: string): Promise<JobRow | null>{
  const result = await pool.query<JobRow>(
    `SELECT * FROM jobs WHERE id = $1`,
    [id]
  )

  return result.rows[0] ?? null
}
import "dotenv/config"
import { Pool } from "pg"

export const pool = new Pool({
    connectionString: process.env.DATABASE_URL
})

export async function initDb() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS cvs (
            id TEXT PRIMARY KEY,
            raw_text TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'uploaded',
            summary TEXT,
            skills_json JSONB,
            seniority TEXT,
            primary_track TEXT,
            error TEXT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `)

    await pool.query(`
        CREATE TABLE IF NOT EXISTS jobs (
            id TEXT PRIMARY KEY,
            description TEXT NOT NULL,
            title TEXT NOT NULL,
            desired_skills_json JSONB,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `)

    await pool.query(`
        CREATE TABLE IF NOT EXISTS matches (
            id TEXT PRIMARY KEY,
            cv_id TEXT NOT NULL REFERENCES cvs(id) ON DELETE CASCADE,
            job_id TEXT NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
            score INTEGER,
            status TEXT NOT NULL DEFAULT 'queued',
            recommendation TEXT,
            strengths_json JSONB,
            gaps_json JSONB,
            error TEXT,
            created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
            updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
    `)
}
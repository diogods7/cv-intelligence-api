import { Router } from "express";
import { z } from "zod";
import { createMatch, findMatchById } from "../repo/matchesRepo.js";
import { findCvById } from "../repo/cvsRepo.js";
import { findJobById } from "../repo/jobsRepo.js";
import { processMatchService } from "../services/processMatchService.js";

export const matchesRouter = Router()

const createMatchSchema = z.object({
  cvId: z.string().min(1),
  jobId: z.string().min(1)
})

matchesRouter.post("/", async (req, res) => {
  const parsed = createMatchSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({ error: z.treeifyError(parsed.error) })
  }

  const cv = await findCvById(parsed.data.cvId)
  if (!cv) return res.status(404).json({ error: "CV not found" })

  const job = await findJobById(parsed.data.jobId)
  if (!job) return res.status(404).json({ error: "Job not found" })

  try {
    const match = await createMatch({
      cvId: cv.id,
      jobId: job.id
    })

    const analyzed = await processMatchService(match.id)

    return res.status(201).json(analyzed)
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Internal error"
    })
  }

})

matchesRouter.get("/:id", async (req, res) => {
  const match = await findMatchById(req.params.id)

  if (!match) {
    return res.status(404).json({ error: "Match not found" })
  }

  return res.json(match)
})
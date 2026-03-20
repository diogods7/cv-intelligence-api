import { Router } from "express"
import { z } from "zod"
import { createJob, findJobById } from "../repo/jobsRepo.js"

export const jobsRouter = Router()

const createJobSchema = z.object({
  title: z.string().min(3),
  description: z.string().min(10),
  desiredSkills: z.array(z.string()).default([])
})

jobsRouter.post("/", async (req, res) => {
  const parsed = createJobSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({ error: z.treeifyError(parsed.error) })
  }

  const job = await createJob({
    title: parsed.data.title,
    description: parsed.data.description,
    desiredSkills: parsed.data.desiredSkills
  })

  return res.status(201).json(job)
})

jobsRouter.get("/:id", async (req, res) => {
  const job = await findJobById(req.params.id)

  if(!job) {
    return res.status(404).json({ error: "Job not found" })
  }

  return res.json(job)
})


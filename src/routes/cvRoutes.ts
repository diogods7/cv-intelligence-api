import { Router } from "express"
import { z } from "zod"
import { createCv, findCvById } from "../repo/cvsRepo.js"
import { analyzeCvService } from "../services/analyzeCvService.js"

export const cvsRouter = Router()

const createCvSchema = z.object({
  rawText: z.string().min(20)
})

cvsRouter.post("/", async (req, res) =>{
  const parsed = createCvSchema.safeParse(req.body)

  if(!parsed.success) {
    return res.status(400).json({error: z.treeifyError(parsed.error)})
  }

  try {
    const cv = await createCv(parsed.data.rawText)
    const analyzed = await analyzeCvService(cv.id)

    return res.status(201).json(analyzed)
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Internal error"
    })
  }
})

cvsRouter.get("/:id", async (req, res) => {
  const cv = await findCvById(req.params.id)

  if (!cv) {
    return res.status(404).json({ error: "CV not found" })
  }

  return res.json(cv)
})
import { hf } from "../hf.js";
import { findCvById, saveCvAnalysis, updateCvStatus } from "../repo/cvsRepo.js";

const KNOWN_SKILLS = [
  "javascript",
  "typescript",
  "node.js",
  "node",
  "react",
  "next.js",
  "next",
  "redis",
  "postgres",
  "postgresql",
  "docker",
  "kubernetes",
  "aws",
  "gcp",
  "azure",
  "python",
  "java",
  "c#",
  "php",
  "laravel",
  "express",
  "nestjs",
  "sql",
  "mongodb",
  "graphql",
  "rest",
  "bullmq"
];

function extractSkills(text: string){
  let normalizedText = text.toLowerCase()

  return KNOWN_SKILLS.filter((skill) => normalizedText.includes(skill))
}

function truncateText(text: string, maxChars = 4000) {
  if (text.length <= maxChars){
    return text
  }

  return text.slice(0, maxChars)
}

export async function analyzeCvService(cvId: string){
  const cv = await findCvById(cvId)

  if (!cv) {
    throw new Error(`CV not found: ${cvId}`)
  }

  await updateCvStatus(cvId, 'processing')

  try {
    const text = truncateText(cv.raw_text)

    const summaryOutput = await hf.summarization({
      model: "facebook/bart-large-cnn",
      inputs: text
    }) 

    const summary = summaryOutput.summary_text ?? "No summary generated"

    const seniorityOutput = await hf.zeroShotClassification({
      model: "facebook/bart-large-mnli",
      inputs: text,
      parameters: {
        candidate_labels: ["junior", "mid-level", "senior"]
      }
    })

    const seniority = seniorityOutput[0].label ?? "unknown"

    const trackOutput = await hf.zeroShotClassification({
      model: "facebook/bart-large-mnli",
      inputs: text,
      parameters: {
        candidate_labels: ["frontend", "backend", "fullstack", "data", "devops"]
      }
    })

    const primaryTrack = trackOutput[0].label ?? "unkown"

    const skills = extractSkills(text)

    return saveCvAnalysis({
      id: cvId,
      summary,
      skills,
      seniority,
      primaryTrack
    })
  } catch (error) {
    await updateCvStatus(
      cvId, 
      'failed', 
      error instanceof Error ? error.message : "Unkown error"
    )

    throw error
  }
}

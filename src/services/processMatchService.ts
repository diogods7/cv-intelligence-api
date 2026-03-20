import { hf } from "../hf.js";
import { findMatchById, saveMatchAnalysis, updateMatchStatus } from "../repo/matchesRepo.js";

function extractJsonFromText(text: string) {
  const start = text.indexOf("{")
  const end = text.lastIndexOf("}")

  if (start === -1 || end === -1 || end <= start){
      throw new Error("Could not find a valid JSON object in the model response")
  }

  return text.slice(start, end + 1)
}

export async function processMatchService(matchId: string) {
  const match = await findMatchById(matchId)

  if(!match) {
    throw new Error(`Match not found: ${matchId}`)
  }

  await updateMatchStatus(matchId,'processing')

  try {
    const cvSummary = match.cv.summary ?? ""
    const cvText = match.cv.raw_text ?? ""
    const cvSkills = Array.isArray(match.cv.skills_json) ? match.cv.skills_json : []

    const jobTitle = match.job.title ?? ""
    const jobDescription = match.job.description ?? ""
    const desiredSkills = Array.isArray(match.job.desired_skills_json) ? match.job.desired_skills_json : []

    const prompt = `
You are an AI hiring assistant.
Analyze how well a candidate matches a job opening.
Return ONLY valid JSON in this exact format:
{
    "score": number,
    "strenghts": Array<string>,
    "gaps: Array<string>,
    "recommendation": "strong fit | partial fit | weak fit"
}

Rules: 
- score must be an interger from 0 to 100
- strenghts must be a short list
- gaps must be a short list
- recommendation must be exactly one of: "strong fit", "partial fit", "weak fit"

Candidate summary:
${cvSummary}

Candidate raw CV:
${cvText}

Candidate detected skills:
${cvSkills.join(", ")}

Job title:
${jobTitle}

Job description:
${jobDescription}

Desired skills:
${desiredSkills.join(", ")}
    `.trim()

    const response = await hf.chatCompletion({
      model: "meta-llama/Llama-3.1-8B-Instruct",
      messages: [
        {
          role: "system",
          content: "You are an AI hiring assistant. Return only valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 300,
      temperature: 0.2
    })

    const rawText = response.choices?.[0]?.message?.content ?? ""
    const jsonText = extractJsonFromText(rawText)
    
    const parsed =  JSON.parse(jsonText)

    const score = typeof parsed.score === "number" 
    ? Math.min(100, Math.round(parsed.score))
    : 0

    const strengths = Array.isArray(parsed.strengths)
    ? parsed.strengths.filter((item: unknown) => typeof item === "string")
    : []

    const gaps = Array.isArray(parsed.gaps)
    ? parsed.gaps.filter((item: unknown) => typeof item === "string")
    : []

    const recommendation = ["strong fit", "partial fit", "weak fit"].includes(parsed.recommendation.toLowerCase())
    ? parsed.recommendation.toLowerCase()
    : "partial fit"

    const savedData = await saveMatchAnalysis({
      id: matchId,
      score,
      strengths,
      gaps,
      recommendation
    })

    return savedData
  } catch (error) {
    await updateMatchStatus(
      matchId,
      'failed',
      error instanceof Error ? error.message : "Unknown error"
    )

    throw error
  }
}
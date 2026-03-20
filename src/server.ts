import "dotenv/config"
import express from "express"
import { cvsRouter } from "./routes/cvRoutes.js"
import { jobsRouter } from "./routes/jobsRoutes.js"
import { matchesRouter } from "./routes/matchesRoutes.js"
import { initDb } from "./db.js"

const app = express()
const PORT = Number(process.env.PORT ?? 3000)

app.use(express.json())

app.get("/", (_req, res) => {
  res.json({ ok: true, service: "cv-intelligence-api" });
});

app.use("/cvs", cvsRouter)
app.use("/jobs", jobsRouter)
app.use("/matches", matchesRouter)

async function setup() {
  await initDb()


  app.listen(PORT, "0.0.0.0", () => {
    console.log(`API running on port: ${PORT}`)
  })
}

setup().catch((error) => {
  console.error(`Failed to start application: ${error}`)
  process.exit(1)
})
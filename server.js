import express from "express";
import fs from "fs";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();
const app = express();
app.use(express.json());
app.use(express.static("public"));

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const faqContext = fs.readFileSync("faq-data.txt", "utf-8");

const MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.1-flash-lite",
  "gemini-3.8-flash",
];

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

app.post("/ask", async (req, res) => {
  const userQuestion = req.body.question;
  const prompt = `Answer the user's question using ONLY the info below. If the answer is not in the info, say "I don't have that information."\n\nInfo:\n${faqContext}\n\nQuestion: ${userQuestion}`;

  for (const modelName of MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
      });
      return res.json({ answer: response.text });
    } catch (error) {
      console.warn(`${modelName} failed (${error.status}): ${error.message}`);
      await sleep(1500);
    }
  }

  res.status(503).json({
    answer: "All models are temporarily busy right now. Please wait 10 seconds and try again.",
  });
});

app.listen(3000, () => console.log("Running on http://localhost:3000"));

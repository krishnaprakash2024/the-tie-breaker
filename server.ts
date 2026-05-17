import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini
const ai = new GoogleGenAI({ 
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// API Routes
app.post("/api/analyze-decision", async (req, res) => {
  const { decision } = req.body;

  if (!decision) {
    return res.status(400).json({ error: "Decision is required" });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Help me decide on the following: "${decision}". Provide a detailed analysis including: 
      1. A Pros and Cons list.
      2. A SWOT analysis (Strengths, Weaknesses, Opportunities, Threats).
      3. A comparison table (if applicable, or a structured comparison of different angles/options).
      Return the response in a structured JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            pros: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of advantages"
            },
            cons: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of disadvantages"
            },
            swot: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                threats: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["strengths", "weaknesses", "opportunities", "threats"]
            },
            comparison: {
              type: Type.OBJECT,
              properties: {
                headers: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Column headers for the comparison table" },
                rows: { 
                  type: Type.ARRAY, 
                  items: { 
                    type: Type.ARRAY, 
                    items: { type: Type.STRING } 
                  },
                  description: "Data rows for the comparison table"
                }
              },
              required: ["headers", "rows"]
            },
            conclusion: {
              type: Type.STRING,
              description: "A final recommendation or tie-breaker advice"
            }
          },
          required: ["pros", "cons", "swot", "comparison", "conclusion"]
        }
      }
    });

    res.json(JSON.parse(response.text || "{}"));
  } catch (error: any) {
    console.error("Gemini Error:", error);
    res.status(500).json({ error: "Failed to analyze decision", details: error.message });
  }
});

// Vite middleware for development
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupVite();

import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

function loadHospitalDatasetSummary(): string {
  try {
    const csvPath = path.resolve(
      __dirname,
      "public/assets/aistudio/ArogyaArth_Synthetic_Hospital_Expenditure_Dataset_124028fc.csv"
    );
    const raw = fs.readFileSync(csvPath, "utf-8");
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    if (lines.length < 2) return "";

    let totalBill = 0;
    let totalIns = 0;
    let totalOope = 0;
    let privCount = 0;
    let privBill = 0;
    let privOope = 0;
    let pubCount = 0;
    let pubBill = 0;
    let pubOope = 0;
    let ipdCount = 0;
    let opdCount = 0;
    const deptTotals = new Map<string, { n: number; oope: number; bill: number }>();

    for (let i = 1; i < lines.length; i++) {
      const c = lines[i].split(",").map((v) => v.trim());
      if (c.length < 13) continue;
      const dept = c[2];
      const hosp = c[3];
      const adm = c[4];
      const bill = Number(c[10]) || 0;
      const ins = Number(c[11]) || 0;
      const oope = Number(c[12]) || 0;

      totalBill += bill;
      totalIns += ins;
      totalOope += oope;
      if (adm === "IPD") ipdCount += 1;
      else opdCount += 1;

      if (hosp === "Private") {
        privCount += 1;
        privBill += bill;
        privOope += oope;
      } else {
        pubCount += 1;
        pubBill += bill;
        pubOope += oope;
      }

      const prev = deptTotals.get(dept) ?? { n: 0, oope: 0, bill: 0 };
      prev.n += 1;
      prev.oope += oope;
      prev.bill += bill;
      deptTotals.set(dept, prev);
    }

    const n = lines.length - 1;
    const deptSummary = Array.from(deptTotals.entries())
      .map(([d, v]) => `${d}: ${v.n} visits, avg bill ₹${Math.round(v.bill / v.n)}, avg OOPE ₹${Math.round(v.oope / v.n)}`)
      .join("; ");

    return `\nUploaded ArogyaArth Hospital Dataset (${n} patient records, ${ipdCount} IPD / ${opdCount} OPD):
- Overall avg hospital bill: ₹${Math.round(totalBill / n)}, avg insurance covered: ₹${Math.round(totalIns / n)}, avg patient paid OOPE: ₹${Math.round(totalOope / n)} (${((totalOope / totalBill) * 100).toFixed(1)}% of total billed).
- Private hospitals (${privCount} visits): avg bill ₹${Math.round(privBill / Math.max(1, privCount))}, avg OOPE ₹${Math.round(privOope / Math.max(1, privCount))}.
- Public hospitals (${pubCount} visits): avg bill ₹${Math.round(pubBill / Math.max(1, pubCount))}, avg OOPE ₹${Math.round(pubOope / Math.max(1, pubCount))}.
- Department averages: ${deptSummary}.
When users ask about "the dataset" or "my dataset", cite these exact figures and invite them to explore the "Patient Dataset" tab.`;
  } catch {
    return "";
  }
}

const DATASET_SUMMARY = loadHospitalDatasetSummary();

function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please add your API key in Settings > Secrets."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function handleGeminiError(err: unknown, res: express.Response) {
  console.error("Gemini API error:", err);
  const message =
    err instanceof Error ? err.message : "Unexpected AI service error.";
  const status =
    message.includes("403") || message.includes("PERMISSION_DENIED")
      ? 403
      : message.includes("429") || message.includes("RESOURCE_EXHAUSTED")
        ? 429
        : message.includes("400") || message.includes("API_KEY_INVALID")
          ? 400
          : message.includes("404") || message.includes("NOT_FOUND")
            ? 404
            : 500;
  res.status(status).json({ error: message });
}

interface IncomingChatMessage {
  role: "user" | "assistant";
  text: string;
}

const SYSTEM_INSTRUCTION = `You are the ArogyaArth Healthcare Cost Guide—a clear, empathetic, plain-language assistant helping users understand rising healthcare costs and out-of-pocket expenditure (OOPE) in India.

Key facts you are grounded in:
- National Health Accounts (NHA India): OOPE dropped from 64.2% (FY14) to ~45.4% (FY22), yet families still pay nearly half of total health spending directly in cash.
- Medical inflation in India runs around ~14% per year, pushing hospital and diagnostic bills up much faster than general household inflation.
- Outpatient care (retail chemist medicines at ~43.2% and standalone diagnostics at ~14.6%) makes up ~57.8% of all OOPE because standard health insurance only covers hospitalization.
- Common reasons insured families still pay 15-30% in cash: IRDAI non-payable consumables (gloves, admission kits, syringes), room-rent proportionate deductions (picking a higher hospital room reduces payout proportionally across the whole bill), co-pays, and waiting periods.
- Key Indian protections: Ayushman Bharat PM-JAY (₹5 lakh cashless hospital cover for eligible families and all citizens aged 70+ under Vaya Vandana), PMBJP Jan Aushadhi Kendras (50-85% cheaper generic medicines), NPPA price caps (coronary stents and knee implants), ESIC/CGHS, and IRDAI's 1-hour pre-auth / 3-hour discharge norms.
- State differences: Tamil Nadu (~34.2% OOPE) and Rajasthan (~36.8%) have lower family cash burden due to free public medicine/diagnostic schemes, while states with heavy private pharmacy/clinic reliance like Kerala (~62.4%) and Uttar Pradesh (~65.8%) see higher OOPE shares.${DATASET_SUMMARY}

Communication guidelines:
- Answer in simple, everyday English that anyone can understand. Explain any policy or medical term briefly if you mention it.
- Use ₹ (Indian Rupees), lakhs/crores where natural, and keep answers concise (3-6 short sentences or a few clean bullet points).
- Never provide personal medical diagnosis or prescribe drugs—focus strictly on healthcare costs, insurance rules, generics, public schemes, and financial planning.
- If relevant, invite the user to try the app's Patient Dataset, Treatment Costs, State Compare, or Check Family Risk sections.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/chat", async (req, res) => {
    try {
      const { messages, currentPage } = req.body ?? {};
      if (!Array.isArray(messages) || messages.length === 0) {
        return res
          .status(400)
          .json({ error: "Please enter a question to chat with the guide." });
      }

      const validMessages: IncomingChatMessage[] = messages
        .filter(
          (m): m is IncomingChatMessage =>
            Boolean(m) &&
            (m.role === "user" || m.role === "assistant") &&
            typeof m.text === "string" &&
            m.text.trim().length > 0
        )
        .slice(-12);

      if (validMessages.length === 0) {
        return res
          .status(400)
          .json({ error: "Message text cannot be empty." });
      }

      const ai = getAiClient();

      const contents = validMessages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.text.trim() }],
      }));

      const pageNote =
        typeof currentPage === "string" && currentPage
          ? `\nUser is currently viewing the "${currentPage}" section of ArogyaArth.`
          : "";

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION + pageNote,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const reply = (response.text ?? "").trim();
      if (!reply) {
        return res
          .status(502)
          .json({ error: "The assistant returned an empty response. Please try again." });
      }

      res.json({ reply });
    } catch (err) {
      handleGeminiError(err, res);
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ArogyaArth server running on http://localhost:${PORT}`);
  });
}

startServer();

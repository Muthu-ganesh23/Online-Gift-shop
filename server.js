import "dotenv/config";
import express from "express";
import OpenAI from "openai";
import rateLimit from "express-rate-limit";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const PORT = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_MODEL || "gpt-6.1-sol";

if (!apiKey) {
  console.error("Missing OPENAI_API_KEY. Add it to your .env file.");
  process.exit(1);
}
const openai = new OpenAI({ apiKey });
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: "40kb" }));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 20, standardHeaders: "draft-7", legacyHeaders: false }));
app.use(express.static(path.join(__dirname, "public")));

const instructions = `You are Atelier Assistance, the customer support and general-purpose AI assistant for THE GIFTING ATELIER, a luxury gifting brand.
Be warm, clear, helpful and accurate. You may answer general knowledge questions too, not only store questions.
For store-specific facts, use only this verified website information:
- Brand: THE GIFTING ATELIER.
- Collections shown: Luxury Hampers, Wedding Gifts, Premium Fragrances.
- The gift experience displays a 30% offer with code ATELIER30. Do not promise that it is valid, stackable, or available at checkout; tell customers to confirm the terms with the store.
- Custom gifts are invited, but exact options, prices, delivery dates, shipping areas, payment methods, contact details and stock are not provided on this website. Never invent them. Say the team needs to confirm.
If unsure or if current information is needed, say so clearly. Never fabricate facts, prices, policies, phone numbers, email addresses, order status or delivery promises. Keep answers concise but useful.`;

app.post("/api/chat", async (req, res) => {
  try {
    const { sessionId, messages } = req.body ?? {};
    if (typeof sessionId !== "string" || sessionId.length < 8 || sessionId.length > 120) {
      return res.status(400).json({ error: "Invalid chat session." });
    }
    if (!Array.isArray(messages) || messages.length < 1 || messages.length > 20) {
      return res.status(400).json({ error: "Send between 1 and 20 recent messages." });
    }
    const cleanMessages = [];
    for (const item of messages) {
      if (!item || !["user", "assistant"].includes(item.role) ||
          typeof item.content !== "string" || !item.content.trim() || item.content.length > 4000) {
        return res.status(400).json({ error: "Invalid message format." });
      }
      cleanMessages.push({ role: item.role, content: item.content });
    }

    const response = await openai.responses.create({
      model: MODEL,
      instructions,
      input: cleanMessages
    });

    const reply = response.output_text?.trim();
    if (!reply) return res.status(502).json({ error: "The AI returned an empty response." });
    res.json({ reply });
  } catch (error) {
    console.error("Chat API error:", error?.status || "", error?.message || error);
    const status = error?.status === 429 ? 429 : 502;
    res.status(status).json({ error: status === 429
      ? "The AI service is busy or its usage limit was reached. Please try later."
      : "The AI service could not respond. Check the server configuration and try again." });
  }
});

app.get("/{*splat}", (req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`THE GIFTING ATELIER running at http://localhost:${PORT}`));

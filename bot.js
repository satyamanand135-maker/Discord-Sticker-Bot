const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('Bot is running!');
});

app.listen(PORT, () => {
  console.log(`Web server running on port ${PORT}`);
});

require("dotenv").config();
const { Client, GatewayIntentBits } = require("discord.js");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

// Per-channel message history (last 10 messages for context)
const channelHistory = new Map();
const MAX_HISTORY = 10;

// Cooldown: one sticker per channel every N seconds
const COOLDOWN_SECONDS = 30;
const lastStickerTime = new Map();

// ── helpers ──────────────────────────────────────────────────────────────────

function updateHistory(channelId, author, content) {
  if (!channelHistory.has(channelId)) channelHistory.set(channelId, []);
  const history = channelHistory.get(channelId);
  history.push({ author, content });
  if (history.length > MAX_HISTORY) history.shift();
}

async function searchGiphyGif(query) {
  const apiKey = process.env.GIPHY_API_KEY;
  if (!apiKey) throw new Error("GIPHY_API_KEY not set");

  // Updated URL for Giphy
  const url = `https://api.giphy.com/v1/gifs/search?api_key=${apiKey}&q=${encodeURIComponent(query)}&limit=8&rating=pg-13`;

  const res = await fetch(url);
  if (!res.ok) throw new Error(`Giphy API error: ${res.status}`);
  const data = await res.json();

  if (!data.data?.length) return null;

  // Pick a random result
  const pick = data.data[Math.floor(Math.random() * data.data.length)];
  return {
    url: pick.images.original.url,
    title: pick.title,
  };
}

async function getRelevantSticker(messages) {
  const context = messages
    .map((m) => `${m.author}: ${m.content}`)
    .join("\n");

  const prompt = `You are analyzing a Discord conversation to find the most relevant, funny, or expressive GIF that would fit as a reaction.

Conversation:
${context}

Your job:
1. Deeply understand the emotional tone, topic, and vibe of the conversation.
2. Come up with a HIGHLY SPECIFIC Giphy search query (2-5 words).
3. Decide: should the bot respond? Only respond if the conversation has a clear emotional moment, joke, reaction opportunity, or strong sentiment.

Respond ONLY with a JSON object, no markdown:
{
  "should_respond": true,
  "query": "your search query here",
  "reason": "one sentence why this fits"
}`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  const clean = responseText.replace(/```json|```/g, "").trim();
  
  return JSON.parse(clean);
}

// ── event handlers ────────────────────────────────────────────────────────────

client.once("ready", () => {
  console.log(`✅ StickNeck is online as ${client.user.tag}`);
});

client.on("messageCreate", async (message) => {
  if (message.author.bot || !message.content?.trim()) return;

  const channelId = message.channelId;
  updateHistory(channelId, message.author.username, message.content);

  const now = Date.now();
  const lastTime = lastStickerTime.get(channelId) || 0;
  if (now - lastTime < COOLDOWN_SECONDS * 1000) return;

  const history = channelHistory.get(channelId) || [];
  if (history.length < 2 || Math.random() > 0.4) return;

  try {
    const decision = await getRelevantSticker(history);
    if (!decision.should_respond) return;

    console.log(`🔎 Searching Giphy for: "${decision.query}"`);

    const gif = await searchGiphyGif(decision.query);
    if (!gif) return;

    await message.channel.send({ content: gif.url });
    lastStickerTime.set(channelId, now);
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
});

client.login(process.env.DISCORD_BOT_TOKEN);
# 🎭 Discord Sticker Bot

A Discord bot powered by **Claude AI + Tenor** that automatically reads conversation context and sends the most relevant, funny, or expressive GIF/sticker into the chat.

---

## How It Works

1. The bot watches every message in channels it has access to
2. It builds a rolling 10-message history per channel
3. Claude AI analyzes the conversation tone, topic, and emotional moment
4. If a "sticker-worthy" moment is detected, Claude generates a perfect Tenor search query
5. The bot fetches a relevant GIF from Tenor and posts it — no commands needed!

---

## Setup (5 minutes)

### 1. Get your API Keys

| Key | Where to get it |
|-----|----------------|
| `DISCORD_BOT_TOKEN` | https://discord.com/developers/applications → New App → Bot → Reset Token |
| `ANTHROPIC_API_KEY` | https://console.anthropic.com/keys |
| `TENOR_API_KEY` | https://developers.google.com/tenor/guides/quickstart (free) |

### 2. Discord Bot Permissions

When creating your bot at https://discord.com/developers/applications:

- Under **Bot**, enable these **Privileged Gateway Intents**:
  - ✅ `MESSAGE CONTENT INTENT`
  - ✅ `SERVER MEMBERS INTENT`

- Generate an **Invite Link** with these permissions:
  - `Read Messages / View Channels`
  - `Send Messages`
  - `Embed Links`
  - `Attach Files`

### 3. Install & Run

```bash
# Clone / unzip this folder, then:
cd discord-sticker-bot

npm install

# Copy the env template and fill in your keys
cp .env.example .env
# Edit .env with your actual API keys

# Start the bot
npm start
```

---

## Configuration

Edit `bot.js` to tune behavior:

```js
const COOLDOWN_SECONDS = 30;   // Min seconds between stickers per channel
const MAX_HISTORY = 10;         // How many messages of context to keep
// Math.random() > 0.4          // 40% chance per eligible message (change to taste)
```

---

## File Structure

```
discord-sticker-bot/
├── bot.js          ← Main bot logic
├── package.json
├── .env.example    ← Copy to .env and fill in keys
└── README.md
```

---

## Notes

- The bot **never responds to other bots** to avoid loops
- **Cooldown** prevents spam (default: 1 sticker per channel per 30s)
- The **40% random trigger** keeps it feeling organic, not robotic
- Claude decides *whether* to respond — it skips boring or neutral messages
- Tenor's free tier allows 20 req/second, more than enough

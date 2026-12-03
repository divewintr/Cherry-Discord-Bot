# 🍒 Cherry

<div align="center">

### A little sweetness for your Discord server.

Cute interactions, cherry rewards, and handy profile and server lookups — all in a slash-command bot built with Discord.js.

<br>

![Node.js](https://img.shields.io/badge/Node.js-18.12%2B-5FA04E?logo=node.js&logoColor=white)
![Discord.js](https://img.shields.io/badge/Discord.js-v14-5865F2?logo=discord&logoColor=white)
![License](https://img.shields.io/badge/License-ISC-pink)

</div>

---

## ✨ What Cherry can do

- 🍰 **Cute actions:** feed, hug, or pat Cherry and earn cherries.
- 🍒 **Keep score:** check your own cherry stash or look up another user's.
- 🖼️ **Explore profiles:** view avatars and banners with image format and resolution options.
- 👤 **Get the details:** inspect user profiles or see useful server statistics.
- 💾 **Save balances locally:** cherry totals are stored in `data/cherries.json`.

## 🌸 Commands

| Command | What it does |
| --- | --- |
| `/feed` | Feed Cherry a treat and earn 5–15 cherries. |
| `/hug` | Give Cherry a warm hug and earn 5–15 cherries. |
| `/pat` | Give Cherry a headpat and earn 5–15 cherries. |
| `/cherries [user]` | Check your cherry balance or another user's. |
| `/avatar [user] [type] [format] [size]` | View a global or server avatar; choose a format and resolution. |
| `/banner [user]` | View a user's profile banner and available image formats. |
| `/userinfo [user]` | View account details and, when available, server membership information. |
| `/serverinfo` | View statistics and details for the current server. |
| `/ping` | Check the bot's response latency. |

Options in brackets are optional. `/serverinfo` is server-only. Avatar and user details that depend on server membership are shown when the command is used in a server.

## 🚀 Get started

### You'll need

- [Node.js](https://nodejs.org/) 18.12 or newer
- A [Discord application and bot](https://discord.com/developers/applications)
- A server where you can add the bot

### 1. Clone the project

```bash
git clone https://github.com/divewintr/Cherry.git
cd Cherry
```

### 2. Install dependencies

```bash
npm ci
```

### 3. Configure the bot

Create a `.env` file in the project root:

```env
TOKEN=your_discord_bot_token
CLIENT_ID=your_discord_application_id
GUILD_ID=your_test_server_id
```

Keep the token private. Never commit your `.env` file.

### 4. Invite the bot

In the Discord Developer Portal, enable the **bot** and **applications.commands** OAuth2 scopes, then invite the bot to your server. It needs permission to send messages, embed links, and attach files for all features to work.

### 5. Register the slash commands

```bash
node handlers/deploy.js
```

The deploy script registers the commands to the server identified by `GUILD_ID`. It also clears the application's global slash commands, so commands are currently available in that server rather than in DMs.

### 6. Start Cherry

```bash
npm start
```

## 🧺 Cute-action artwork

The `/feed`, `/hug`, and `/pat` commands pick a random `.avif` image from their matching folder:

```text
assets/
├── feed/
├── hug/
└── pat/
```

Add your own appropriately licensed `.avif` artwork to each folder. If a folder has no `.avif` images, that action can't display its artwork.

## 💾 Cherry balances

Balances are keyed by Discord user ID and stored in `data/cherries.json`. The `data` directory is ignored by Git, so balances stay local to the running installation and are not shared across bot instances. Back up the file if you want to preserve balances when moving the bot.

## 🛠️ Built with

- [Node.js](https://nodejs.org/)
- [Discord.js](https://discord.js.org/)
- [dotenv](https://www.npmjs.com/package/dotenv)

## 💙 Credits

**Credits to Agustina with 💙 for the Discord community.**

Cherry was open sourced from [Smokyy14/discord.js-bot](https://github.com/Smokyy14/discord.js-bot). Thank you to the original project and its contributors for the starting point.

## 📄 License

This project is distributed under the **ISC** license. See [LICENSE](./LICENSE) for the full text.

## 📝 Third-party names and media

This project uses the names “Wonyoung” and “Cherry” in its bot content. Those references do not mean this project owns those names or is endorsed by an artist or rights holder. The ISC license covers only this project's original code; it does not grant permission to use third-party names, likenesses, photographs, or other media. Any rights in those materials belong to their respective owners. Use third-party media only when you have permission or another valid legal basis.

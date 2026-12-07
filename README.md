# AYAPANECO DWELL BOT V2

Discord community bot built with Node.js, discord.js v14, and MongoDB.

## Requirements
- Node.js 20 or newer
- A Discord application and bot token
- A MongoDB Atlas database (or self-hosted MongoDB)
- A hosting provider that supports persistent Node.js processes

## Installation
1. Install Node.js 20+.
2. Extract this project.
3. Copy `.env.example` to `.env`.
4. Fill in `TOKEN`, `CLIENT_ID`, `GUILD_ID`, and `MONGODB_URI`.
5. Install dependencies:
   ```bash
   npm install
   ```
6. Register slash commands:
   ```bash
   npm run deploy
   ```
7. Start the bot:
   ```bash
   npm start
   ```

## Discord Developer Portal
In **Bot > Privileged Gateway Intents**, enable:
- Server Members Intent
- Message Content Intent

Voice state intent is not privileged, but the bot must be invited with the `bot` and `applications.commands` scopes.

Recommended bot permissions:
- View Channels
- Send Messages
- Embed Links
- Attach Files
- Read Message History
- Manage Channels
- Manage Roles (only if you later add role automation)
- Moderate Members
- Kick Members
- Ban Members
- Manage Messages
- Move Members (not required by the current Join-to-Create implementation)

Keep the bot's highest role above roles it must moderate. Never share your bot token.

## First-time server setup
1. Run `/setup` and select the channels/roles/categories you want.
2. Run `/ticket-panel` in the channel where members should open tickets.
3. Create a voice channel named `➕ Create Voice` (or any name) and select it in `/setup` as the Join-to-Create channel.
4. Use `/quote`, `/rank`, `/leaderboard`, and moderation commands to test.

## Hosting 24/7
Upload the project to a Node.js hosting service that supports always-on processes:
- Runtime: Node.js 20+
- Install command: `npm install`
- Start command: `npm start`
- Add every variable from `.env` in the host's Environment Variables panel.
- Add MongoDB Atlas IP/network access for the host. If the host has changing outbound IPs, follow its current networking instructions. Avoid opening the database to the whole internet unless you understand the risk.

A hosting provider may sleep free services or require a paid always-on plan. “24/7” depends on the provider's current plan and uptime policy.

## Slash commands
- `/ping`, `/halo`, `/server`
- `/setup`
- `/ticket-panel`
- `/quote`
- `/rank`, `/leaderboard`
- `/voicerank`, `/voiceleaderboard`
- `/ban`, `/kick`, `/timeout`, `/untimeout`, `/warn`, `/warnings`, `/clear`

Prefix commands retained: `!ping`, `!halo`, `!server`.

## Notes
- Chat XP has a per-user cooldown.
- Voice XP is awarded in intervals while a non-bot member is in a non-AFK voice channel. Partial voice time is not persisted if the process restarts.
- Anti-spam is a basic configurable safeguard, not a complete moderation solution.
- Ticket transcripts are generated and attached to the ticket log channel when a ticket is closed.
- Configure staff permissions and channel permissions carefully before using the bot in a public server.

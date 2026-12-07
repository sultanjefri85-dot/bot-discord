require('dotenv').config();

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

module.exports = {
  token: required('TOKEN'),
  clientId: required('CLIENT_ID'),
  guildId: required('GUILD_ID'),
  mongoUri: required('MONGODB_URI'),
  activity: process.env.BOT_ACTIVITY || 'ayapaneco dwell',
  chatXpMin: Number(process.env.CHAT_XP_MIN || 10),
  chatXpMax: Number(process.env.CHAT_XP_MAX || 20),
  chatXpCooldownMs: Number(process.env.CHAT_XP_COOLDOWN_SECONDS || 60) * 1000,
  voiceXp: Number(process.env.VOICE_XP_PER_INTERVAL || 10),
  voiceIntervalMs: Number(process.env.VOICE_XP_INTERVAL_MINUTES || 5) * 60 * 1000,
  antiSpamEnabled: process.env.ANTI_SPAM_ENABLED !== 'false',
  antiSpamMax: Number(process.env.ANTI_SPAM_MAX_MESSAGES || 6),
  antiSpamWindowMs: Number(process.env.ANTI_SPAM_WINDOW_SECONDS || 8) * 1000,
  antiSpamTimeoutMinutes: Number(process.env.ANTI_SPAM_TIMEOUT_MINUTES || 1),
  blockInvites: process.env.BLOCK_DISCORD_INVITES !== 'false'
};

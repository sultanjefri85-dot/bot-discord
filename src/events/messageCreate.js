const { Events, PermissionFlagsBits } = require('discord.js');
const config = require('../config');
const { UserStats, GuildConfig } = require('../database/models');
const { calculateLevel } = require('../utils/levels');
const sendLog = require('../utils/log');

const spamMap = new Map();
const inviteRegex = /(discord\.gg\/|discord(?:app)?\.com\/invite\/)[a-z0-9-]+/i;

module.exports = {
  name: Events.MessageCreate,
  async execute(message) {
    if (!message.guild || message.author.bot) return;

    // Prefix commands retained from the starter bot.
    if (message.content === '!ping') await message.reply(`Pong! ${message.client.ws.ping}ms`);
    if (message.content === '!halo') await message.reply(`Halo ${message.author}!`);
    if (message.content === '!server') await message.reply(`Nama server: ${message.guild.name}\nJumlah member: ${message.guild.memberCount}`);

    // Basic invite filter.
    if (config.blockInvites && inviteRegex.test(message.content) &&
        !message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      await message.delete().catch(() => {});
      await message.channel.send({ content: `${message.author}, undangan Discord tidak diizinkan di channel ini.` })
        .then(m => setTimeout(() => m.delete().catch(() => {}), 5000)).catch(() => {});
      await sendLog(message.guild, 'Invite Link Blocked', `Pesan undangan dari ${message.author.tag} dihapus.`);
      return;
    }

    // Basic anti-spam rate check.
    if (config.antiSpamEnabled && !message.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      const now = Date.now();
      const key = `${message.guild.id}:${message.author.id}`;
      const recent = (spamMap.get(key) || []).filter(t => now - t < config.antiSpamWindowMs);
      recent.push(now);
      spamMap.set(key, recent);
      if (recent.length >= config.antiSpamMax) {
        await message.member.timeout(config.antiSpamTimeoutMinutes * 60 * 1000, 'Automatic anti-spam').catch(() => {});
        await sendLog(message.guild, 'Anti-spam Triggered', `${message.author.tag} terkena anti-spam.`);
        spamMap.delete(key);
        return;
      }
    }

    // Chat XP with cooldown.
    const stats = await UserStats.findOneAndUpdate(
      { guildId: message.guild.id, userId: message.author.id },
      { $setOnInsert: { guildId: message.guild.id, userId: message.author.id } },
      { upsert: true, new: true }
    );
    const cooldownPassed = !stats.lastChatXpAt || Date.now() - stats.lastChatXpAt.getTime() >= config.chatXpCooldownMs;
    if (cooldownPassed && message.content.trim().length >= 2) {
      const gained = Math.floor(Math.random() * (config.chatXpMax - config.chatXpMin + 1)) + config.chatXpMin;
      const oldLevel = stats.chatLevel;
      stats.chatXp += gained;
      stats.chatLevel = calculateLevel(stats.chatXp);
      stats.lastChatXpAt = new Date();
      await stats.save();
      if (stats.chatLevel > oldLevel) {
        await message.channel.send(`🎉 Selamat ${message.author}! Kamu naik ke **Chat Level ${stats.chatLevel}**!`);
      }
    }
  }
};

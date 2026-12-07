const { EmbedBuilder } = require('discord.js');
const { GuildConfig } = require('../database/models');

async function sendLog(guild, title, description, color = 0x5865F2) {
  try {
    const config = await GuildConfig.findOne({ guildId: guild.id });
    if (!config?.logChannelId) return;
    const channel = await guild.channels.fetch(config.logChannelId).catch(() => null);
    if (!channel?.isTextBased()) return;
    const embed = new EmbedBuilder()
      .setColor(color)
      .setTitle(title)
      .setDescription(description.slice(0, 4000))
      .setTimestamp();
    await channel.send({ embeds: [embed] });
  } catch (error) {
    console.error('[LOG]', error);
  }
}

module.exports = sendLog;

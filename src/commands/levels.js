const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { UserStats } = require('../database/models');
const { xpForNextLevel } = require('../utils/levels');

module.exports = [
  {
    data: new SlashCommandBuilder().setName('rank').setDescription('Melihat level chat')
      .addUserOption(o => o.setName('user').setDescription('Member yang ingin dilihat')),
    async execute(interaction) {
      const user = interaction.options.getUser('user') || interaction.user;
      const stats = await UserStats.findOne({ guildId: interaction.guildId, userId: user.id });
      const xp = stats?.chatXp || 0;
      const level = stats?.chatLevel || 0;
      const next = xpForNextLevel(level);
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x57F287)
        .setTitle(`Chat Rank • ${user.username}`)
        .setThumbnail(user.displayAvatarURL())
        .addFields(
          { name: 'Level', value: `${level}`, inline: true },
          { name: 'Total XP', value: `${xp}`, inline: true },
          { name: 'XP level berikutnya', value: `${Math.max(0, next - xp)} XP`, inline: true }
        )] });
    }
  },
  {
    data: new SlashCommandBuilder().setName('leaderboard').setDescription('Peringkat level chat'),
    async execute(interaction) {
      const top = await UserStats.find({ guildId: interaction.guildId }).sort({ chatXp: -1 }).limit(10);
      const lines = top.length ? top.map((s, i) => `**${i + 1}.** <@${s.userId}> — Level ${s.chatLevel} (${s.chatXp} XP)`) : ['Belum ada data XP.'];
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xFEE75C).setTitle('Chat Leaderboard').setDescription(lines.join('\n'))] });
    }
  },
  {
    data: new SlashCommandBuilder().setName('voicerank').setDescription('Melihat level voice')
      .addUserOption(o => o.setName('user').setDescription('Member yang ingin dilihat')),
    async execute(interaction) {
      const user = interaction.options.getUser('user') || interaction.user;
      const stats = await UserStats.findOne({ guildId: interaction.guildId, userId: user.id });
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0x5865F2)
        .setTitle(`Voice Rank • ${user.username}`)
        .addFields(
          { name: 'Level', value: `${stats?.voiceLevel || 0}`, inline: true },
          { name: 'Total XP', value: `${stats?.voiceXp || 0}`, inline: true }
        )] });
    }
  },
  {
    data: new SlashCommandBuilder().setName('voiceleaderboard').setDescription('Peringkat level voice'),
    async execute(interaction) {
      const top = await UserStats.find({ guildId: interaction.guildId }).sort({ voiceXp: -1 }).limit(10);
      const lines = top.length ? top.map((s, i) => `**${i + 1}.** <@${s.userId}> — Level ${s.voiceLevel} (${s.voiceXp} XP)`) : ['Belum ada data XP voice.'];
      await interaction.reply({ embeds: [new EmbedBuilder().setColor(0xFEE75C).setTitle('Voice Leaderboard').setDescription(lines.join('\n'))] });
    }
  }
];

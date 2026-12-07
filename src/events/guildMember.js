const { Events, EmbedBuilder } = require('discord.js');
const { GuildConfig } = require('../database/models');
const sendLog = require('../utils/log');

module.exports = [
  {
    name: Events.GuildMemberAdd,
    async execute(member) {
      const config = await GuildConfig.findOne({ guildId: member.guild.id });
      if (config?.welcomeChannelId) {
        const channel = await member.guild.channels.fetch(config.welcomeChannelId).catch(() => null);
        if (channel?.isTextBased()) {
          await channel.send({ embeds: [new EmbedBuilder().setColor(0x57F287)
            .setTitle('Welcome to AYAPANECO DWELL')
            .setDescription(`Selamat datang ${member}!\nKamu adalah member ke-${member.guild.memberCount}.`)
            .setThumbnail(member.user.displayAvatarURL({ size: 256 })).setTimestamp()] });
        }
      }
      await sendLog(member.guild, 'Member Joined', `${member.user.tag} bergabung ke server.`);
    }
  },
  {
    name: Events.GuildMemberRemove,
    async execute(member) {
      const config = await GuildConfig.findOne({ guildId: member.guild.id });
      if (config?.goodbyeChannelId) {
        const channel = await member.guild.channels.fetch(config.goodbyeChannelId).catch(() => null);
        if (channel?.isTextBased()) {
          await channel.send({ embeds: [new EmbedBuilder().setColor(0xED4245)
            .setTitle('Goodbye')
            .setDescription(`**${member.user.tag}** telah meninggalkan server.`)
            .setThumbnail(member.user.displayAvatarURL({ size: 256 })).setTimestamp()] });
        }
      }
      await sendLog(member.guild, 'Member Left', `${member.user.tag} meninggalkan server.`);
    }
  }
];

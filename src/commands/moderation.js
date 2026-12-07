const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { Warning } = require('../database/models');
const sendLog = require('../utils/log');

const modPerm = PermissionFlagsBits.ModerateMembers;

module.exports = [
  {
    data: new SlashCommandBuilder().setName('ban').setDescription('Ban member')
      .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Alasan')),
    async execute(i) {
      const user = i.options.getUser('user');
      const reason = i.options.getString('reason') || 'Tidak ada alasan';
      await i.guild.members.ban(user.id, { reason });
      await i.reply({ content: `Berhasil ban ${user.tag}.`, ephemeral: true });
      await sendLog(i.guild, 'Member Banned', `${user.tag} di-ban oleh ${i.user.tag}\nAlasan: ${reason}`, 0xED4245);
    }
  },
  {
    data: new SlashCommandBuilder().setName('kick').setDescription('Kick member')
      .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Alasan')),
    async execute(i) {
      const user = i.options.getUser('user');
      const member = await i.guild.members.fetch(user.id);
      if (!member.kickable) return i.reply({ content: 'Bot tidak memiliki posisi/izin untuk kick member ini.', ephemeral: true });
      const reason = i.options.getString('reason') || 'Tidak ada alasan';
      await member.kick(reason);
      await i.reply({ content: `Berhasil kick ${user.tag}.`, ephemeral: true });
      await sendLog(i.guild, 'Member Kicked', `${user.tag} di-kick oleh ${i.user.tag}\nAlasan: ${reason}`, 0xED4245);
    }
  },
  {
    data: new SlashCommandBuilder().setName('timeout').setDescription('Memberi timeout')
      .setDefaultMemberPermissions(modPerm)
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true))
      .addIntegerOption(o => o.setName('minutes').setDescription('Durasi menit (1-40320)').setRequired(true).setMinValue(1).setMaxValue(40320))
      .addStringOption(o => o.setName('reason').setDescription('Alasan')),
    async execute(i) {
      const user = i.options.getUser('user');
      const member = await i.guild.members.fetch(user.id);
      if (!member.moderatable) return i.reply({ content: 'Member ini tidak dapat di-timeout oleh bot.', ephemeral: true });
      const minutes = i.options.getInteger('minutes');
      const reason = i.options.getString('reason') || 'Tidak ada alasan';
      await member.timeout(minutes * 60 * 1000, reason);
      await i.reply({ content: `${user.tag} mendapat timeout ${minutes} menit.`, ephemeral: true });
      await sendLog(i.guild, 'Member Timeout', `${user.tag} oleh ${i.user.tag} selama ${minutes} menit\nAlasan: ${reason}`, 0xFEE75C);
    }
  },
  {
    data: new SlashCommandBuilder().setName('untimeout').setDescription('Menghapus timeout')
      .setDefaultMemberPermissions(modPerm)
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true)),
    async execute(i) {
      const user = i.options.getUser('user');
      const member = await i.guild.members.fetch(user.id);
      if (!member.moderatable) return i.reply({ content: 'Member ini tidak dapat diubah oleh bot.', ephemeral: true });
      await member.timeout(null);
      await i.reply({ content: `Timeout ${user.tag} berhasil dihapus.`, ephemeral: true });
    }
  },
  {
    data: new SlashCommandBuilder().setName('warn').setDescription('Memberi peringatan')
      .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Alasan').setRequired(true)),
    async execute(i) {
      const user = i.options.getUser('user');
      const reason = i.options.getString('reason');
      await Warning.create({ guildId: i.guildId, userId: user.id, moderatorId: i.user.id, reason });
      const count = await Warning.countDocuments({ guildId: i.guildId, userId: user.id });
      await i.reply({ content: `${user.tag} mendapat warning. Total warning: ${count}.`, ephemeral: true });
      await sendLog(i.guild, 'Member Warned', `${user.tag} oleh ${i.user.tag}\nAlasan: ${reason}`, 0xFEE75C);
    }
  },
  {
    data: new SlashCommandBuilder().setName('warnings').setDescription('Melihat warning member')
      .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
      .addUserOption(o => o.setName('user').setDescription('Member').setRequired(true)),
    async execute(i) {
      const user = i.options.getUser('user');
      const rows = await Warning.find({ guildId: i.guildId, userId: user.id }).sort({ createdAt: -1 }).limit(10);
      const text = rows.length ? rows.map((w, n) => `${n + 1}. ${w.reason} — <@${w.moderatorId}>`).join('\n') : 'Tidak ada warning.';
      await i.reply({ content: `Warning untuk ${user.tag}:\n${text}`, ephemeral: true });
    }
  },
  {
    data: new SlashCommandBuilder().setName('clear').setDescription('Menghapus pesan')
      .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
      .addIntegerOption(o => o.setName('jumlah').setDescription('1-100 pesan').setRequired(true).setMinValue(1).setMaxValue(100)),
    async execute(i) {
      const amount = i.options.getInteger('jumlah');
      const deleted = await i.channel.bulkDelete(amount, true);
      await i.reply({ content: `Berhasil menghapus ${deleted.size} pesan.`, ephemeral: true });
      await sendLog(i.guild, 'Messages Cleared', `${i.user.tag} menghapus ${deleted.size} pesan di ${i.channel}.`, 0xFEE75C);
    }
  }
];

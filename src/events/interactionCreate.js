const {
  Events, ChannelType, PermissionFlagsBits, ActionRowBuilder,
  ButtonBuilder, ButtonStyle, EmbedBuilder, AttachmentBuilder
} = require('discord.js');
const { GuildConfig, Ticket } = require('../database/models');
const { isStaff } = require('../utils/permissions');
const sendLog = require('../utils/log');

async function createTicket(interaction, category) {
  const guild = interaction.guild;
  const config = await GuildConfig.findOne({ guildId: guild.id });
  if (!config?.ticketCategoryId) {
    return interaction.reply({ content: 'Ticket belum dikonfigurasi. Minta admin menjalankan `/setup` terlebih dahulu.', ephemeral: true });
  }
  const activeCount = await Ticket.countDocuments({
    guildId: guild.id, userId: interaction.user.id, status: { $in: ['open', 'claimed'] }
  });
  if (activeCount >= 10) {
    return interaction.reply({ content: 'Kamu sudah mencapai batas maksimal 10 tiket aktif.', ephemeral: true });
  }
  const safeName = interaction.user.username.toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 18) || 'member';
  const overwrites = [
    { id: guild.roles.everyone.id, deny: [PermissionFlagsBits.ViewChannel] },
    { id: interaction.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] },
    { id: interaction.client.user.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ManageChannels, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles] }
  ];
  if (config.ticketStaffRoleId) {
    overwrites.push({ id: config.ticketStaffRoleId, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory] });
  }
  const channel = await guild.channels.create({
    name: `ticket-${safeName}`.slice(0, 90),
    type: ChannelType.GuildText,
    parent: config.ticketCategoryId,
    permissionOverwrites: overwrites,
    topic: `Ticket ${interaction.user.id} • ${category}`
  });
  await Ticket.create({ guildId: guild.id, channelId: channel.id, userId: interaction.user.id, category });
  const buttons = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('ticket:claim').setLabel('Claim').setStyle(ButtonStyle.Primary),
    new ButtonBuilder().setCustomId('ticket:close').setLabel('Close').setStyle(ButtonStyle.Danger)
  );
  await channel.send({
    content: `<@${interaction.user.id}>${config.ticketStaffRoleId ? ` <@&${config.ticketStaffRoleId}>` : ''}`,
    embeds: [new EmbedBuilder().setColor(0x5865F2).setTitle('Ticket Dibuat')
      .setDescription(`**Kategori:** ${category}\nJelaskan kebutuhanmu di sini. Staff akan membantu secepatnya.`)
      .setTimestamp()],
    components: [buttons]
  });
  await interaction.reply({ content: `Tiket kamu berhasil dibuat: ${channel}`, ephemeral: true });
  await sendLog(guild, 'Ticket Created', `${interaction.user.tag} membuat ${channel} (${category}).`);
}

async function closeTicket(interaction, ticket) {
  const config = await GuildConfig.findOne({ guildId: interaction.guildId });
  const staff = isStaff(interaction.member, config?.ticketStaffRoleId);
  if (interaction.user.id !== ticket.userId && !staff) {
    return interaction.reply({ content: 'Hanya pembuat tiket atau staff yang dapat menutup tiket ini.', ephemeral: true });
  }
  await interaction.reply({ content: 'Tiket ditutup. Membuat transcript...', ephemeral: true });
  const channel = interaction.channel;
  const messages = await channel.messages.fetch({ limit: 100 });
  const transcriptText = [...messages.values()].reverse()
    .map(m => `[${m.createdAt.toISOString()}] ${m.author.tag}: ${m.content || '[attachment/embed]'}`)
    .join('\n');
  const attachment = new AttachmentBuilder(Buffer.from(transcriptText || 'No messages', 'utf8'), { name: `transcript-${channel.id}.txt` });
  if (config?.logChannelId) {
    const logChannel = await interaction.guild.channels.fetch(config.logChannelId).catch(() => null);
    if (logChannel?.isTextBased()) await logChannel.send({ content: `Transcript tiket ${channel.name}`, files: [attachment] });
  }
  await Ticket.findOneAndUpdate({ channelId: channel.id }, { status: 'closed' });
  await sendLog(interaction.guild, 'Ticket Closed', `${channel.name} ditutup oleh ${interaction.user.tag}.`);
  await channel.delete('Ticket closed');
}

module.exports = {
  name: Events.InteractionCreate,
  async execute(interaction) {
    try {
      if (interaction.isChatInputCommand()) {
        const command = interaction.client.commands.get(interaction.commandName);
        if (command) await command.execute(interaction);
        return;
      }

      if (interaction.isStringSelectMenu() && interaction.customId === 'ticket:create') {
        await createTicket(interaction, interaction.values[0]);
        return;
      }

      if (interaction.isButton() && interaction.customId.startsWith('ticket:')) {
        const ticket = await Ticket.findOne({ channelId: interaction.channelId, status: { $in: ['open', 'claimed'] } });
        if (!ticket) return interaction.reply({ content: 'Data tiket tidak ditemukan atau tiket sudah ditutup.', ephemeral: true });
        const config = await GuildConfig.findOne({ guildId: interaction.guildId });
        if (interaction.customId === 'ticket:claim') {
          if (!isStaff(interaction.member, config?.ticketStaffRoleId)) {
            return interaction.reply({ content: 'Hanya staff yang dapat claim tiket.', ephemeral: true });
          }
          ticket.status = 'claimed';
          ticket.claimedBy = interaction.user.id;
          await ticket.save();
          return interaction.reply({ content: `Tiket di-claim oleh ${interaction.user}.` });
        }
        if (interaction.customId === 'ticket:close') {
          await closeTicket(interaction, ticket);
        }
      }
    } catch (error) {
      console.error('[INTERACTION]', error);
      const payload = { content: 'Terjadi kesalahan saat memproses interaksi.', ephemeral: true };
      if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
      else await interaction.reply(payload).catch(() => {});
    }
  }
};

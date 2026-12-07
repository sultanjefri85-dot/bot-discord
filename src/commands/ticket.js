const {
  SlashCommandBuilder, ActionRowBuilder, StringSelectMenuBuilder,
  EmbedBuilder, PermissionFlagsBits
} = require('discord.js');

module.exports = [{
  data: new SlashCommandBuilder()
    .setName('ticket-panel')
    .setDescription('Mengirim panel pembuatan tiket')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),
  async execute(interaction) {
    const menu = new StringSelectMenuBuilder()
      .setCustomId('ticket:create')
      .setPlaceholder('Pilih kategori tiket')
      .addOptions(
        { label: 'Bantuan umum', value: 'Bantuan umum', description: 'Pertanyaan dan bantuan umum' },
        { label: 'Laporan member', value: 'Laporan member', description: 'Melaporkan masalah di server' },
        { label: 'Kerja sama', value: 'Kerja sama', description: 'Urusan partnership dan kolaborasi' },
        { label: 'Lainnya', value: 'Lainnya', description: 'Keperluan lainnya' }
      );
    const embed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle('AYAPANECO DWELL • SUPPORT')
      .setDescription('Pilih kategori melalui menu di bawah untuk membuat tiket privat.\nMohon jelaskan kebutuhanmu dengan sopan dan jelas.');
    await interaction.channel.send({ embeds: [embed], components: [new ActionRowBuilder().addComponents(menu)] });
    await interaction.reply({ content: 'Panel tiket berhasil dikirim.', ephemeral: true });
  }
}];

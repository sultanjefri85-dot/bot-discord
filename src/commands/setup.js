
const {
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType
} = require('discord.js');

const { GuildConfig } = require('../database/models');

module.exports = [{
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Mengatur channel dan role bot')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)

    .addChannelOption(o =>
      o.setName('welcome')
        .setDescription('Channel welcome')
        .addChannelTypes(ChannelType.GuildText)
    )

    .addChannelOption(o =>
      o.setName('goodbye')
        .setDescription('Channel goodbye')
        .addChannelTypes(ChannelType.GuildText)
    )

    .addChannelOption(o =>
      o.setName('logs')
        .setDescription('Channel log')
        .addChannelTypes(ChannelType.GuildText)
    )

    .addChannelOption(o =>
      o.setName('ticket_category')
        .setDescription('Kategori channel tiket')
        .addChannelTypes(ChannelType.GuildCategory)
    )

    .addRoleOption(o =>
      o.setName('staff_role')
        .setDescription('Role staff tiket')
    )

    .addChannelOption(o =>
      o.setName('create_voice')
        .setDescription('Voice channel Join-to-Create')
        .addChannelTypes(ChannelType.GuildVoice)
    )

    .addChannelOption(o =>
      o.setName('voice_category')
        .setDescription('Kategori voice sementara')
        .addChannelTypes(ChannelType.GuildCategory)
    ),

  async execute(interaction) {
    const fields = {
      welcomeChannelId: interaction.options.getChannel('welcome')?.id,
      goodbyeChannelId: interaction.options.getChannel('goodbye')?.id,
      logChannelId: interaction.options.getChannel('logs')?.id,
      ticketCategoryId: interaction.options.getChannel('ticket_category')?.id,
      ticketStaffRoleId: interaction.options.getRole('staff_role')?.id,
      joinToCreateChannelId: interaction.options.getChannel('create_voice')?.id,
      voiceCategoryId: interaction.options.getChannel('voice_category')?.id
    };

    const update = Object.fromEntries(
      Object.entries(fields).filter(([, value]) => value)
    );

    if (!Object.keys(update).length) {
      return interaction.reply({
        content: 'Pilih minimal satu pengaturan yang ingin diubah.',
        ephemeral: true
      });
    }

    await GuildConfig.findOneAndUpdate(
      { guildId: interaction.guildId },
      {
        $set: update,
        $setOnInsert: {
          guildId: interaction.guildId
        }
      },
      {
        upsert: true,
        new: true
      }
    );

    await interaction.reply({
      content: `Pengaturan berhasil disimpan: ${Object.keys(update).join(', ')}`,
      ephemeral: true
    });
  }
}];

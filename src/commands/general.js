const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = [
  {
    data: new SlashCommandBuilder().setName('ping').setDescription('Melihat ping bot'),
    async execute(interaction) {
      await interaction.reply(`Pong! ${interaction.client.ws.ping}ms`);
    }
  },
  {
    data: new SlashCommandBuilder().setName('halo').setDescription('Menyapa bot'),
    async execute(interaction) {
      await interaction.reply(`Halo ${interaction.user}! Selamat datang di **${interaction.guild.name}**.`);
    }
  },
  {
    data: new SlashCommandBuilder().setName('server').setDescription('Melihat informasi server'),
    async execute(interaction) {
      await interaction.reply({
        embeds: [new EmbedBuilder()
          .setColor(0x5865F2)
          .setTitle(interaction.guild.name)
          .setThumbnail(interaction.guild.iconURL({ size: 256 }))
          .addFields(
            { name: 'Member', value: `${interaction.guild.memberCount}`, inline: true },
            { name: 'Server ID', value: interaction.guild.id, inline: true }
          )
          .setTimestamp()]
      });
    }
  },
  {
    data: new SlashCommandBuilder().setName('quote').setDescription('Menampilkan kutipan acak'),
    async execute(interaction) {
      const quotes = [
        ['Great things are done by a series of small things brought together.', 'Vincent van Gogh'],
        ['It always seems impossible until it is done.', 'Nelson Mandela'],
        ['Well done is better than well said.', 'Benjamin Franklin'],
        ['The secret of getting ahead is getting started.', 'Mark Twain']
      ];
      const [text, author] = quotes[Math.floor(Math.random() * quotes.length)];
      await interaction.reply({
        embeds: [new EmbedBuilder().setColor(0xA78BFA).setDescription(`“${text}”`).setFooter({ text: `— ${author}` })]
      });
    }
  }
];

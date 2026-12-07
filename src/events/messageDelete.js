const { Events } = require('discord.js');
const sendLog = require('../utils/log');

module.exports = {
  name: Events.MessageDelete,
  async execute(message) {
    if (!message.guild || message.author?.bot) return;
    await sendLog(message.guild, 'Message Deleted',
      `Author: ${message.author?.tag || 'Unknown'}\nChannel: ${message.channel}\nContent: ${(message.content || '[tidak tersedia]').slice(0, 1500)}`);
  }
};

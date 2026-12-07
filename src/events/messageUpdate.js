const { Events } = require('discord.js');
const sendLog = require('../utils/log');

module.exports = {
  name: Events.MessageUpdate,
  async execute(oldMessage, newMessage) {
    if (!newMessage.guild || newMessage.author?.bot) return;
    if (oldMessage.content === newMessage.content) return;
    await sendLog(newMessage.guild, 'Message Edited',
      `Author: ${newMessage.author?.tag || 'Unknown'}\nChannel: ${newMessage.channel}\nBefore: ${(oldMessage.content || '[tidak tersedia]').slice(0, 700)}\nAfter: ${(newMessage.content || '[kosong]').slice(0, 700)}`);
  }
};

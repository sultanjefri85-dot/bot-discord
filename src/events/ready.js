const { Events, ActivityType } = require('discord.js');

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute(client) {
    console.log(`[BOT] Online sebagai ${client.user.tag}`);
    client.user.setPresence({
      activities: [{ name: client.config.activity, type: ActivityType.Watching }],
      status: 'online'
    });
  }
};

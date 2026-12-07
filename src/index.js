const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, GatewayIntentBits, Partials } = require('discord.js');
const config = require('./config');
const connectDatabase = require('./database/connect');

async function main() {
  await connectDatabase(config.mongoUri);

  const client = new Client({
    intents: [
      GatewayIntentBits.Guilds,
      GatewayIntentBits.GuildMembers,
      GatewayIntentBits.GuildMessages,
      GatewayIntentBits.MessageContent,
      GatewayIntentBits.GuildVoiceStates
    ],
    partials: [Partials.Message, Partials.Channel, Partials.Reaction]
  });

  client.config = config;
  client.commands = new Collection();

  const commandDir = path.join(__dirname, 'commands');
  for (const file of fs.readdirSync(commandDir).filter(f => f.endsWith('.js'))) {
    const exported = require(path.join(commandDir, file));
    for (const command of (Array.isArray(exported) ? exported : [exported])) {
      client.commands.set(command.data.name, command);
    }
  }

  const eventDir = path.join(__dirname, 'events');
  for (const file of fs.readdirSync(eventDir).filter(f => f.endsWith('.js'))) {
    const exported = require(path.join(eventDir, file));
    const events = Array.isArray(exported) ? exported : [exported];
    for (const event of events) {
      const runner = (...args) => event.execute(...args);
      if (event.once) client.once(event.name, runner);
      else client.on(event.name, runner);
    }
  }

  process.on('unhandledRejection', error => console.error('[UNHANDLED REJECTION]', error));
  process.on('uncaughtException', error => {
    console.error('[UNCAUGHT EXCEPTION]', error);
    process.exit(1);
  });

  await client.login(config.token);
}

main().catch(error => {
  console.error('[STARTUP ERROR]', error);
  process.exit(1);
});

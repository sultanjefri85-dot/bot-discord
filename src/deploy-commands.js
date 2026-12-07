const path = require('node:path');
const fs = require('node:fs');
const { REST, Routes } = require('discord.js');
require('dotenv').config({ path: path.resolve(process.cwd(), '.env') });

const required = ['TOKEN', 'CLIENT_ID', 'GUILD_ID'];
for (const key of required) {
  if (!process.env[key]) throw new Error(`Missing ${key} in .env`);
}

const commandDir = path.join(__dirname, 'commands');
const commands = [];
for (const file of fs.readdirSync(commandDir).filter(f => f.endsWith('.js'))) {
  const exported = require(path.join(commandDir, file));
  for (const command of (Array.isArray(exported) ? exported : [exported])) {
    commands.push(command.data.toJSON());
  }
}

const rest = new REST({ version: '10' }).setToken(process.env.TOKEN);

(async () => {
  try {
    console.log(`Registering ${commands.length} slash commands...`);
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );
    console.log('Slash commands registered successfully.');
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
})();

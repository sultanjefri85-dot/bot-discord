const { Events, ChannelType, PermissionFlagsBits } = require('discord.js');
const { GuildConfig, UserStats } = require('../database/models');
const { calculateLevel } = require('../utils/levels');
const sendLog = require('../utils/log');

const sessions = new Map();

module.exports = {
  name: Events.VoiceStateUpdate,
  async execute(oldState, newState) {
    const member = newState.member || oldState.member;
    if (!member || member.user.bot) return;
    const guild = newState.guild;
    const config = await GuildConfig.findOne({ guildId: guild.id });

    // Join-to-Create voice channel.
    if (config?.joinToCreateChannelId && newState.channelId === config.joinToCreateChannelId) {
      try {
        const channel = await guild.channels.create({
          name: `${member.user.username}'s room`.slice(0, 90),
          type: ChannelType.GuildVoice,
          parent: config.voiceCategoryId || newState.channel.parentId || undefined,
          permissionOverwrites: [
            { id: guild.roles.everyone.id, allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect] },
            { id: member.id, allow: [PermissionFlagsBits.ManageChannels, PermissionFlagsBits.MoveMembers, PermissionFlagsBits.Connect, PermissionFlagsBits.ViewChannel] }
          ]
        });
        await member.voice.setChannel(channel).catch(() => {});
      } catch (error) {
        console.error('[JOIN TO CREATE]', error);
      }
    }

    // Delete temporary rooms when empty.
    const oldChannel = oldState.channel;
    if (oldChannel && oldChannel.id !== config?.joinToCreateChannelId &&
        oldChannel.parentId && oldChannel.members.size === 0 &&
        config?.voiceCategoryId && oldChannel.parentId === config.voiceCategoryId) {
      await oldChannel.delete('Temporary voice channel is empty').catch(() => {});
    }

    // Voice XP session tracking; ignore AFK channel.
    const wasActive = Boolean(oldState.channelId && !oldState.member?.voice?.serverDeaf);
    const isActive = Boolean(newState.channelId && !newState.member?.voice?.serverDeaf);
    const key = `${guild.id}:${member.id}`;

    if (wasActive && (!isActive || oldState.channelId !== newState.channelId)) {
      const session = sessions.get(key);
      if (session?.timer) clearInterval(session.timer);
      sessions.delete(key);
    }

    if (isActive && (!wasActive || oldState.channelId !== newState.channelId)) {
      const timer = setInterval(async () => {
        try {
          const stats = await UserStats.findOneAndUpdate(
            { guildId: guild.id, userId: member.id },
            { $setOnInsert: { guildId: guild.id, userId: member.id } },
            { upsert: true, new: true }
          );
          const oldLevel = stats.voiceLevel;
          stats.voiceXp += Number(process.env.VOICE_XP_PER_INTERVAL || 10);
          stats.voiceLevel = calculateLevel(stats.voiceXp);
          await stats.save();
          if (stats.voiceLevel > oldLevel) {
            const text = guild.systemChannel;
            if (text) await text.send(`🎧 ${member} naik ke **Voice Level ${stats.voiceLevel}**!`).catch(() => {});
          }
        } catch (error) {
          console.error('[VOICE XP]', error);
        }
      }, Number(process.env.VOICE_XP_INTERVAL_MINUTES || 5) * 60 * 1000);
      sessions.set(key, { timer, channelId: newState.channelId });
    }

    if (oldState.channelId !== newState.channelId) {
      await sendLog(guild, 'Voice State Updated',
        `${member.user.tag}: ${oldState.channel?.name || 'tidak di voice'} → ${newState.channel?.name || 'keluar dari voice'}`);
    }
  }
};

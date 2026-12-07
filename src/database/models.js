const mongoose = require('mongoose');

const guildConfigSchema = new mongoose.Schema({
  guildId: { type: String, unique: true, required: true },
  welcomeChannelId: String,
  goodbyeChannelId: String,
  logChannelId: String,
  ticketCategoryId: String,
  ticketStaffRoleId: String,
  joinToCreateChannelId: String,
  voiceCategoryId: String
}, { timestamps: true });

const userStatsSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  chatXp: { type: Number, default: 0 },
  chatLevel: { type: Number, default: 0 },
  voiceXp: { type: Number, default: 0 },
  voiceLevel: { type: Number, default: 0 },
  lastChatXpAt: { type: Date, default: null }
}, { timestamps: true });
userStatsSchema.index({ guildId: 1, userId: 1 }, { unique: true });

const ticketSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  channelId: { type: String, required: true, unique: true },
  userId: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['open', 'claimed', 'closed'], default: 'open' },
  claimedBy: String
}, { timestamps: true });

const warningSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  moderatorId: { type: String, required: true },
  reason: { type: String, default: 'No reason provided' },
  createdAt: { type: Date, default: Date.now }
});

const quoteSchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  text: { type: String, required: true },
  author: { type: String, required: true }
});

module.exports = {
  GuildConfig: mongoose.model('GuildConfig', guildConfigSchema),
  UserStats: mongoose.model('UserStats', userStatsSchema),
  Ticket: mongoose.model('Ticket', ticketSchema),
  Warning: mongoose.model('Warning', warningSchema),
  Quote: mongoose.model('Quote', quoteSchema)
};

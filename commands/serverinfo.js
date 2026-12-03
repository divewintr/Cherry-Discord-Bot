const {
  SlashCommandBuilder,
  EmbedBuilder,
  ChannelType,
  GuildVerificationLevel,
  GuildPremiumTier,
} = require("discord.js");

const VERIFICATION_LABELS = {
  [GuildVerificationLevel.None]: "None",
  [GuildVerificationLevel.Low]: "Low (Verified Email)",
  [GuildVerificationLevel.Medium]: "Medium (5 mins on Discord)",
  [GuildVerificationLevel.High]: "High (10 mins in Server)",
  [GuildVerificationLevel.VeryHigh]: "Highest (Verified Phone)",
};

const BOOST_LABELS = {
  [GuildPremiumTier.None]: "Level 0",
  [GuildPremiumTier.Tier1]: "Level 1",
  [GuildPremiumTier.Tier2]: "Level 2",
  [GuildPremiumTier.Tier3]: "Level 3",
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName("serverinfo")
    .setDescription(
      "Display detailed statistics and information about this server",
    ),

  async execute(interaction) {
    if (!interaction.guild) {
      await interaction.reply({
        content: "This command can only be used inside a server.",
        ephemeral: true,
      });
      return;
    }

    await interaction.deferReply();

    const guild = await interaction.guild.fetch();
    const owner = await guild.fetchOwner().catch(() => null);
    const createdTimestamp = Math.floor(guild.createdTimestamp / 1000);

    const channels = guild.channels.cache;
    const textChannels = channels.filter(
      (c) =>
        c.type === ChannelType.GuildText ||
        c.type === ChannelType.GuildAnnouncement,
    ).size;
    const voiceChannels = channels.filter(
      (c) =>
        c.type === ChannelType.GuildVoice ||
        c.type === ChannelType.GuildStageVoice,
    ).size;
    const categories = channels.filter(
      (c) => c.type === ChannelType.GuildCategory,
    ).size;
    const forums = channels.filter(
      (c) => c.type === ChannelType.GuildForum,
    ).size;

    const embed = new EmbedBuilder()
      .setColor("#5865F2")
      .setAuthor({
        name: guild.name,
        iconURL: guild.iconURL({ extension: "png", size: 128 }) ?? undefined,
      })
      .setThumbnail(guild.iconURL({ extension: "png", size: 512 }))
      .addFields(
        {
          name: "General",
          value: [
            `**Owner:** ${owner ? `${owner.user.tag} (<@${owner.id}>)` : `<@${guild.ownerId}>`}`,
            `**Server ID:** \`${guild.id}\``,
            `**Created:** <t:${createdTimestamp}:F> (<t:${createdTimestamp}:R>)`,
            `**Verification:** ${VERIFICATION_LABELS[guild.verificationLevel] ?? "Unknown"}`,
          ].join("\n"),
          inline: false,
        },
        {
          name: "Members & Boosts",
          value: [
            `**Total Members:** ${guild.memberCount.toLocaleString()}`,
            `**Boost Tier:** ${BOOST_LABELS[guild.premiumTier] ?? "Level 0"} (${guild.premiumSubscriptionCount ?? 0} boosts)`,
          ].join("\n"),
          inline: true,
        },
        {
          name: "Channels & Assets",
          value: [
            `**Text:** ${textChannels} • **Voice:** ${voiceChannels}`,
            `**Categories:** ${categories} • **Forums:** ${forums}`,
            `**Roles:** ${guild.roles.cache.size} • **Emojis:** ${guild.emojis.cache.size}`,
          ].join("\n"),
          inline: true,
        },
      );

    if (guild.description) {
      embed.setDescription(guild.description);
    }

    if (guild.bannerURL()) {
      embed.setImage(guild.bannerURL({ size: 1024 }));
    }

    embed
      .setFooter({ text: `Requested by ${interaction.user.username}` })
      .setTimestamp();

    await interaction.editReply({ embeds: [embed] });
  },
};

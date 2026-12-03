const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const BADGE_MAP = {
  Staff: "Discord Staff",
  Partner: "Partnered Server Owner",
  Hypesquad: "HypeSquad Events",
  BugHunterLevel1: "Bug Hunter (Level 1)",
  BugHunterLevel2: "Bug Hunter (Level 2)",
  HypeSquadOnlineHouse1: "HypeSquad Bravery",
  HypeSquadOnlineHouse2: "HypeSquad Brilliance",
  HypeSquadOnlineHouse3: "HypeSquad Balance",
  PremiumEarlySupporter: "Early Supporter",
  VerifiedDeveloper: "Early Verified Bot Developer",
  ActiveDeveloper: "Active Developer",
  CertifiedModerator: "Moderator Programs Alumni",
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName("userinfo")
    .setDescription(
      "Inspect detailed account and server information for a user",
    )
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Target user (defaults to you)")
        .setRequired(false),
    ),

  async execute(interaction) {
    const targetUser = interaction.options.getUser("user") ?? interaction.user;
    const fullUser = await interaction.client.users
      .fetch(targetUser.id, { force: true })
      .catch(() => targetUser);
    const member = interaction.guild
      ? await interaction.guild.members.fetch(targetUser.id).catch(() => null)
      : null;

    const createdTimestamp = Math.floor(fullUser.createdTimestamp / 1000);
    const joinedTimestamp = member?.joinedTimestamp
      ? Math.floor(member.joinedTimestamp / 1000)
      : null;
    const boostTimestamp = member?.premiumSinceTimestamp
      ? Math.floor(member.premiumSinceTimestamp / 1000)
      : null;

    const flags = fullUser.flags?.toArray() ?? [];
    const badges = flags.map((flag) => BADGE_MAP[flag] || flag);

    const roles = member
      ? member.roles.cache
          .filter((role) => role.id !== interaction.guild.id)
          .sort((a, b) => b.position - a.position)
          .map((role) => `<@&${role.id}>`)
      : [];

    const roleDisplay =
      roles.length === 0
        ? "None"
        : roles.length <= 15
          ? roles.join(", ")
          : `${roles.slice(0, 15).join(", ")} +${roles.length - 15} more`;

    const embedColor =
      member?.displayHexColor && member.displayHexColor !== "#000000"
        ? member.displayHexColor
        : fullUser.hexAccentColor || "#5865F2";

    const embed = new EmbedBuilder()
      .setColor(embedColor)
      .setAuthor({
        name: `${fullUser.tag} (${fullUser.id})`,
        iconURL: fullUser.displayAvatarURL({ extension: "png", size: 128 }),
      })
      .setThumbnail(
        (member || fullUser).displayAvatarURL({ extension: "png", size: 512 }),
      )
      .addFields({
        name: "Account Info",
        value: [
          `**Username:** \`@${fullUser.username}\``,
          `**Display Name:** ${member?.displayName || fullUser.globalName || fullUser.username}`,
          `**Bot:** ${fullUser.bot ? "Yes" : "No"}`,
          `**Created:** <t:${createdTimestamp}:F> (<t:${createdTimestamp}:R>)`,
        ].join("\n"),
        inline: false,
      });

    if (member && joinedTimestamp) {
      embed.addFields({
        name: "Server Membership",
        value: [
          `**Joined:** <t:${joinedTimestamp}:F> (<t:${joinedTimestamp}:R>)`,
          `**Boosting:** ${boostTimestamp ? `Since <t:${boostTimestamp}:R>` : "No"}`,
          `**Highest Role:** ${member.roles.highest.id === interaction.guild.id ? "None" : `<@&${member.roles.highest.id}>`}`,
        ].join("\n"),
        inline: false,
      });

      embed.addFields({
        name: `Roles [${roles.length}]`,
        value: roleDisplay,
        inline: false,
      });
    }

    if (badges.length > 0) {
      embed.addFields({
        name: "Badges",
        value: badges.join(" • "),
        inline: false,
      });
    }

    if (fullUser.bannerURL()) {
      embed.setImage(fullUser.bannerURL({ size: 1024 }));
    }

    embed
      .setFooter({ text: `Requested by ${interaction.user.username}` })
      .setTimestamp();

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Open Avatar URL")
        .setStyle(ButtonStyle.Link)
        .setURL(
          (member || fullUser).displayAvatarURL({
            extension: "png",
            size: 4096,
          }),
        ),
    );

    await interaction.reply({
      embeds: [embed],
      components: [row],
    });
  },
};

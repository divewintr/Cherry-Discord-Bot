const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const SUPPORTED_FORMATS = ["png", "jpg", "webp", "gif"];
const SUPPORTED_SIZES = [512, 1024, 2048, 4096];

function buildBannerPayload(fullUser, member, state, disabled = false) {
  const isAnimated =
    typeof fullUser.banner === "string" && fullUser.banner.startsWith("a_");
  const resolvedFormat =
    state.format === "gif" && !isAnimated ? "png" : state.format;
  const displayName =
    member?.displayName || fullUser.globalName || fullUser.username;

  const bannerUrl = fullUser.bannerURL({
    extension: resolvedFormat,
    size: state.size,
    forceStatic: resolvedFormat !== "gif",
  });

  const links = ["png", "jpg", "webp"]
    .map(
      (ext) =>
        `[${ext.toUpperCase()}](${fullUser.bannerURL({ extension: ext, size: state.size, forceStatic: true })})`,
    )
    .concat(
      isAnimated
        ? [
            `[GIF](${fullUser.bannerURL({ extension: "gif", size: state.size, forceStatic: false })})`,
          ]
        : [],
    )
    .join(" • ");

  const embed = new EmbedBuilder()
    .setColor(fullUser.hexAccentColor || "#5865F2")
    .setAuthor({
      name: `${displayName} — Profile Banner`,
      iconURL: fullUser.displayAvatarURL({ extension: "png", size: 128 }),
    })
    .setTitle(`@${fullUser.username}`)
    .setImage(bannerUrl)
    .setDescription(`**Direct Links (${state.size}px):**\n${links}`)
    .setFooter({
      text: `Format: ${resolvedFormat.toUpperCase()} • Size: ${state.size}px${isAnimated ? " • Animated" : ""}`,
    })
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("bn_cycle_size")
      .setLabel(`Size: ${state.size}px`)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
  );

  const row2 = new ActionRowBuilder().addComponents(
    ...["png", "jpg", "webp", "gif"]
      .filter((fmt) => fmt !== "gif" || isAnimated)
      .map((fmt) =>
        new ButtonBuilder()
          .setCustomId(`bn_fmt_${fmt}`)
          .setLabel(fmt.toUpperCase())
          .setStyle(
            resolvedFormat === fmt
              ? ButtonStyle.Success
              : ButtonStyle.Secondary,
          )
          .setDisabled(disabled || resolvedFormat === fmt),
      ),
  );

  return {
    embeds: [embed],
    components: [row1, row2],
  };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("banner")
    .setDescription("Display a user's profile banner in high resolution")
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

    if (!fullUser.banner) {
      const accent = fullUser.hexAccentColor;
      const fallbackEmbed = new EmbedBuilder()
        .setColor(accent || "#5865F2")
        .setAuthor({
          name: `${member?.displayName || fullUser.username} — Profile Banner`,
          iconURL: fullUser.displayAvatarURL({ extension: "png", size: 128 }),
        })
        .setDescription(
          accent
            ? `**@${fullUser.username}** does not have a custom banner set.\n**Profile Accent Color:** \`${accent}\``
            : `**@${fullUser.username}** does not have a custom banner or accent color set.`,
        );

      await interaction.reply({ embeds: [fallbackEmbed] });
      return;
    }

    const state = {
      format: "png",
      size: 4096,
    };

    const message = await interaction.reply({
      ...buildBannerPayload(fullUser, member, state, false),
      withResponse: true,
    });

    const targetMessage = message.resource?.message ?? message;
    const collector = targetMessage.createMessageComponentCollector({
      time: 120_000,
    });

    collector.on("collect", async (btnInteraction) => {
      if (btnInteraction.user.id !== interaction.user.id) {
        await btnInteraction.reply({
          content: "Only the user who ran `/banner` can use these controls.",
          ephemeral: true,
        });
        return;
      }

      if (btnInteraction.customId === "bn_cycle_size") {
        const nextIndex =
          (SUPPORTED_SIZES.indexOf(state.size) + 1) % SUPPORTED_SIZES.length;
        state.size = SUPPORTED_SIZES[nextIndex];
      } else if (btnInteraction.customId.startsWith("bn_fmt_")) {
        const fmt = btnInteraction.customId.replace("bn_fmt_", "");
        if (SUPPORTED_FORMATS.includes(fmt)) {
          state.format = fmt;
        }
      }

      await btnInteraction.update(
        buildBannerPayload(fullUser, member, state, false),
      );
    });

    collector.on("end", async () => {
      await interaction
        .editReply(buildBannerPayload(fullUser, member, state, true))
        .catch(() => null);
    });
  },
};

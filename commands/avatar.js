const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require("discord.js");

const SUPPORTED_FORMATS = ["png", "jpg", "webp", "gif"];
const SUPPORTED_SIZES = [512, 1024, 2048, 4096];

function getAvatarUrl(
  targetUser,
  member,
  { type = "global", format = "png", size = 4096 },
) {
  const hasServerAvatar = Boolean(member && member.avatar);
  const effectiveType =
    type === "server" && hasServerAvatar ? "server" : "global";

  const source = effectiveType === "server" ? member : targetUser;
  const hash = effectiveType === "server" ? member.avatar : targetUser.avatar;
  const isAnimated = typeof hash === "string" && hash.startsWith("a_");

  // Discord does not serve animated .gif URLs for static avatars; fall back to png
  const resolvedFormat = format === "gif" && !isAnimated ? "png" : format;

  return {
    url: source.displayAvatarURL({
      extension: resolvedFormat,
      size,
      forceStatic: resolvedFormat !== "gif",
    }),
    effectiveType,
    hasServerAvatar,
    isAnimated,
    resolvedFormat,
  };
}

function buildFormatLinks(targetUser, member, type, size) {
  const formats = ["png", "jpg", "webp"];
  const links = formats.map((ext) => {
    const { url } = getAvatarUrl(targetUser, member, {
      type,
      format: ext,
      size,
    });
    return `[${ext.toUpperCase()}](${url})`;
  });

  const checkAnimated = getAvatarUrl(targetUser, member, {
    type,
    format: "gif",
    size,
  });
  if (checkAnimated.isAnimated) {
    links.push(`[GIF](${checkAnimated.url})`);
  }

  return links.join(" • ");
}

function buildAvatarPayload(targetUser, member, state, disabled = false) {
  const { url, effectiveType, hasServerAvatar, isAnimated, resolvedFormat } =
    getAvatarUrl(targetUser, member, state);

  const labelType =
    effectiveType === "server" ? "Server Avatar" : "Global Avatar";
  const displayName =
    member?.displayName || targetUser.globalName || targetUser.username;

  const embed = new EmbedBuilder()
    .setColor(
      member?.displayHexColor && member.displayHexColor !== "#000000"
        ? member.displayHexColor
        : "#5865F2",
    )
    .setAuthor({
      name: `${displayName} — ${labelType}`,
      iconURL: targetUser.displayAvatarURL({ extension: "png", size: 128 }),
    })
    .setTitle(`@${targetUser.username}`)
    .setImage(url)
    .setDescription(
      `**Direct Links (${state.size}px):**\n${buildFormatLinks(targetUser, member, effectiveType, state.size)}`,
    )
    .setFooter({
      text: `Format: ${resolvedFormat.toUpperCase()} • Size: ${state.size}px${isAnimated ? " • Animated" : ""}`,
    })
    .setTimestamp();

  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("av_type_global")
      .setLabel("Global Avatar")
      .setStyle(
        effectiveType === "global"
          ? ButtonStyle.Primary
          : ButtonStyle.Secondary,
      )
      .setDisabled(disabled || effectiveType === "global"),
    new ButtonBuilder()
      .setCustomId("av_type_server")
      .setLabel("Server Avatar")
      .setStyle(
        effectiveType === "server"
          ? ButtonStyle.Primary
          : ButtonStyle.Secondary,
      )
      .setDisabled(disabled || !hasServerAvatar || effectiveType === "server"),
    new ButtonBuilder()
      .setCustomId("av_cycle_size")
      .setLabel(`Size: ${state.size}px`)
      .setStyle(ButtonStyle.Secondary)
      .setDisabled(disabled),
  );

  const row2 = new ActionRowBuilder().addComponents(
    ...["png", "jpg", "webp", "gif"]
      .filter((fmt) => fmt !== "gif" || isAnimated)
      .map((fmt) =>
        new ButtonBuilder()
          .setCustomId(`av_fmt_${fmt}`)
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
    .setName("avatar")
    .setDescription(
      "Display a user's avatar in high resolution with format and style options",
    )
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Target user (defaults to you)")
        .setRequired(false),
    )
    .addStringOption((option) =>
      option
        .setName("type")
        .setDescription("Choose global or server-specific avatar")
        .setRequired(false)
        .addChoices(
          { name: "Global Avatar", value: "global" },
          { name: "Server Avatar", value: "server" },
        ),
    )
    .addStringOption((option) =>
      option
        .setName("format")
        .setDescription("Image format")
        .setRequired(false)
        .addChoices(
          { name: "PNG", value: "png" },
          { name: "JPG", value: "jpg" },
          { name: "WEBP", value: "webp" },
          { name: "GIF (animated only)", value: "gif" },
        ),
    )
    .addIntegerOption((option) =>
      option
        .setName("size")
        .setDescription("Image resolution in pixels")
        .setRequired(false)
        .addChoices(
          { name: "512px", value: 512 },
          { name: "1024px", value: 1024 },
          { name: "2048px", value: 2048 },
          { name: "4096px", value: 4096 },
        ),
    ),

  async execute(interaction) {
    const targetUser = interaction.options.getUser("user") ?? interaction.user;
    // Fetch full user so banner/global avatar data is always up-to-date
    const fullUser = await interaction.client.users
      .fetch(targetUser.id, { force: true })
      .catch(() => targetUser);
    const member = interaction.guild
      ? await interaction.guild.members.fetch(targetUser.id).catch(() => null)
      : null;

    const requestedType =
      interaction.options.getString("type") ??
      (member?.avatar ? "server" : "global");
    const requestedFormat = interaction.options.getString("format") ?? "png";
    const requestedSize = interaction.options.getInteger("size") ?? 4096;

    const state = {
      type: SUPPORTED_FORMATS.includes(requestedFormat)
        ? requestedType
        : "global",
      format: SUPPORTED_FORMATS.includes(requestedFormat)
        ? requestedFormat
        : "png",
      size: SUPPORTED_SIZES.includes(requestedSize) ? requestedSize : 4096,
    };

    const message = await interaction.reply({
      ...buildAvatarPayload(fullUser, member, state, false),
      withResponse: true,
    });

    const targetMessage = message.resource?.message ?? message;

    const collector = targetMessage.createMessageComponentCollector({
      time: 120_000, // 2 minutes
    });

    collector.on("collect", async (btnInteraction) => {
      if (btnInteraction.user.id !== interaction.user.id) {
        await btnInteraction.reply({
          content: "Only the user who ran `/avatar` can use these controls.",
          ephemeral: true,
        });
        return;
      }

      if (btnInteraction.customId === "av_type_global") {
        state.type = "global";
      } else if (btnInteraction.customId === "av_type_server") {
        state.type = "server";
      } else if (btnInteraction.customId === "av_cycle_size") {
        const nextIndex =
          (SUPPORTED_SIZES.indexOf(state.size) + 1) % SUPPORTED_SIZES.length;
        state.size = SUPPORTED_SIZES[nextIndex];
      } else if (btnInteraction.customId.startsWith("av_fmt_")) {
        const chosenFmt = btnInteraction.customId.replace("av_fmt_", "");
        if (SUPPORTED_FORMATS.includes(chosenFmt)) {
          state.format = chosenFmt;
        }
      }

      await btnInteraction.update(
        buildAvatarPayload(fullUser, member, state, false),
      );
    });

    collector.on("end", async () => {
      await interaction
        .editReply(buildAvatarPayload(fullUser, member, state, true))
        .catch(() => null);
    });
  },
};

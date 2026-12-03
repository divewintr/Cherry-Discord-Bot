const { SlashCommandBuilder, EmbedBuilder } = require("discord.js");
const { getCherries } = require("../utils/cuteAction");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("cherries")
    .setDescription(
      "Check how many cherries you or another user have collected",
    )
    .addUserOption((option) =>
      option
        .setName("user")
        .setDescription("Target user (defaults to you)")
        .setRequired(false),
    ),

  async execute(interaction) {
    const targetUser = interaction.options.getUser("user") ?? interaction.user;
    const balance = getCherries(targetUser.id);

    const embed = new EmbedBuilder()
      .setColor("#FF4D79")
      .setAuthor({
        name: targetUser.displayName || targetUser.username,
        iconURL: targetUser.displayAvatarURL({ extension: "png", size: 128 }),
      })
      .setTitle("🍒 Cherry Stash")
      .setDescription(
        `**${targetUser.displayName || targetUser.username}** currently has **${balance.toLocaleString()}** cherries.`,
      )
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },
};

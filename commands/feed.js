const { SlashCommandBuilder } = require("discord.js");
const { runCuteAction } = require("../utils/cuteAction");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("feed")
    .setDescription("Feed Cherry a sweet treat and earn some cherries"),

  async execute(interaction) {
    await runCuteAction(interaction, {
      folder: "feed",
      actionText: "fed a sweet treat to",
      cherryReactions: [
        "Nom nom nom~ so yummy!",
        "Thank you! Cherry loves treats!",
        "Ooh, delicious!!",
      ],
      color: "#FFB36B",
      minReward: 5,
      maxReward: 15,
    });
  },
};

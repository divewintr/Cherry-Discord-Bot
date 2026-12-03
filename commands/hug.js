const { SlashCommandBuilder } = require("discord.js");
const { runCuteAction } = require("../utils/cuteAction");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("hug")
    .setDescription("Give Cherry a warm hug and earn some cherries"),

  async execute(interaction) {
    await runCuteAction(interaction, {
      folder: "hug",
      actionText: "wrapped in a warm hug",
      cherryReactions: [
        "Yay~ a big warm hug!",
        "Cherry hugs back tightly!",
        "So cozy!!",
      ],
      color: "#FF6B9D",
      minReward: 5,
      maxReward: 15,
    });
  },
};

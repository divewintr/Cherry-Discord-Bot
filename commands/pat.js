const { SlashCommandBuilder } = require("discord.js");
const { runCuteAction } = require("../utils/cuteAction");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("pat")
    .setDescription("Give Cherry a cute headpat and earn some cherries"),

  async execute(interaction) {
    await runCuteAction(interaction, {
      folder: "pat",
      actionText: "gently patted",
      cherryReactions: [
        "Hehe~ that feels nice!",
        "More headpats please!",
        "Ehehe, Cherry is happy!",
      ],
      color: "#FF85B3",
      minReward: 5,
      maxReward: 15,
    });
  },
};

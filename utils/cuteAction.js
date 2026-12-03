const fs = require("fs");
const path = require("path");
const { EmbedBuilder, AttachmentBuilder } = require("discord.js");

const DATA_DIR = path.join(__dirname, "..", "data");
const CHERRIES_FILE = path.join(DATA_DIR, "cherries.json");
const ASSETS_DIR = path.join(__dirname, "..", "assets");

function loadBalances() {
  try {
    if (!fs.existsSync(CHERRIES_FILE)) {
      return {};
    }
    const raw = fs.readFileSync(CHERRIES_FILE, "utf8");
    return JSON.parse(raw || "{}");
  } catch (err) {
    console.error("Failed to read cherries balance file:", err);
    return {};
  }
}

function saveBalances(balances) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tempPath = `${CHERRIES_FILE}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(balances, null, 2), "utf8");
  fs.renameSync(tempPath, CHERRIES_FILE);
}

function addCherries(userId, amount) {
  const balances = loadBalances();
  const current = Number(balances[userId]?.balance) || 0;
  const next = current + amount;

  balances[userId] = {
    balance: next,
    updatedAt: new Date().toISOString(),
  };

  saveBalances(balances);
  return next;
}

function getCherries(userId) {
  const balances = loadBalances();
  return Number(balances[userId]?.balance) || 0;
}

function getRandomAvif(folderName) {
  const targetDir = path.join(ASSETS_DIR, folderName);
  if (!fs.existsSync(targetDir)) {
    return { error: `Folder \`assets/${folderName}\` does not exist yet.` };
  }

  const files = fs
    .readdirSync(targetDir, { withFileTypes: true })
    .filter(
      (entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".avif"),
    )
    .map((entry) => entry.name);

  if (files.length === 0) {
    return { error: `No \`.avif\` files found in \`assets/${folderName}\`.` };
  }

  const chosenFile = files[Math.floor(Math.random() * files.length)];
  return {
    fileName: chosenFile,
    fullPath: path.join(targetDir, chosenFile),
  };
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(items) {
  return items[Math.floor(Math.random() * items.length)];
}

async function runCuteAction(interaction, options) {
  if (!interaction.deferred && !interaction.replied) {
    await interaction.deferReply();
  }

  const {
    folder,
    actionText, // e.g. "gently patted"
    cherryReactions, // array of cute lines from Cherry
    color = "#FF75A0",
    minReward = 5,
    maxReward = 15,
  } = options;

  const botUser = interaction.client.user;
  const botMember = interaction.guild?.members.me;
  // const cherryName = botMember?.displayName || botUser.username || "Cherry";
  const cherryName = "Wonyoung";
  const actorName =
    interaction.member?.displayName ||
    interaction.user.displayName ||
    interaction.user.username;

  const media = getRandomAvif(folder);
  if (media.error) {
    await interaction.reply({
      content: `⚠️ ${media.error}`,
      ephemeral: true,
    });
    return;
  }

  const reward = randomInt(minReward, maxReward);
  const newBalance = addCherries(interaction.user.id, reward);

  const attachment = new AttachmentBuilder(media.fullPath, {
    name: media.fileName,
  });

  const reactionLine =
    Array.isArray(cherryReactions) && cherryReactions.length > 0
      ? `\n*${cherryName}: "${pickRandom(cherryReactions)}"*`
      : "";

  const embed = new EmbedBuilder()
    .setColor(color)
    .setAuthor({
      name: cherryName,
      iconURL: botUser.displayAvatarURL({ extension: "png", size: 128 }),
    })
    .setDescription(
      `🌸 **${actorName}** ${actionText} **${cherryName}**!${reactionLine}`,
    )
    .setImage(`attachment://${media.fileName}`)
    .addFields({
      name: "🍒 Cherry Reward",
      value: `You received +**${reward}** cherries for being sweet to ${cherryName} 🍒`,
      inline: false,
    })
    .setFooter({ text: `Balance: ${newBalance.toLocaleString()} 🍒` })
    .setTimestamp();

  await interaction.editReply({
    embeds: [embed],
    files: [attachment],
  });
}

module.exports = {
  runCuteAction,
  getCherries,
  addCherries,
};

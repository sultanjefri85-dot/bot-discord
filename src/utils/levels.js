function xpForNextLevel(level) {
  return 100 * (level + 1) * (level + 1);
}

function calculateLevel(totalXp) {
  let level = 0;
  while (totalXp >= xpForNextLevel(level)) level++;
  return level;
}

module.exports = { xpForNextLevel, calculateLevel };

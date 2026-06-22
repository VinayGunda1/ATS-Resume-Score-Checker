const stopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "has",
  "have", "in", "is", "it", "of", "on", "or", "our", "that", "the", "this",
  "to", "with", "you", "your", "will", "we", "using", "role", "work", "team",
  "need", "needs", "required", "preferred", "years", "yrs", "skill", "skills"
]);

function normalize(text) {
  return String(text || "").toLowerCase();
}

function getWords(text) {
  return (normalize(text).match(/[a-z][a-z0-9.+#-]{1,}/g) || [])
    .map(word => word.replace(/^[^a-z0-9+#]+|[^a-z0-9+#]+$/g, ""))
    .filter(Boolean);
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

function extractKeywords(text, limit = 30) {
  const counts = new Map();

  for (const word of getWords(text)) {
    if (stopWords.has(word) || word.length < 3) continue;
    counts.set(word, (counts.get(word) || 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word]) => word);
}

function hasPhrase(text, phrase) {
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^a-z0-9+#.])${escaped}([^a-z0-9+#.]|$)`, "i");
  return pattern.test(text);
}

function extractKnownSkills(text, skillsLibrary) {
  return unique(skillsLibrary.filter(skill => hasPhrase(text, skill)));
}

function includesAny(text, terms) {
  const lowered = normalize(text);
  return terms.some(term => lowered.includes(term));
}

module.exports = {
  normalize,
  getWords,
  unique,
  extractKeywords,
  extractKnownSkills,
  hasPhrase,
  includesAny
};

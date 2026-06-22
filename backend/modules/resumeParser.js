const { normalize, includesAny, extractKnownSkills } = require("./textUtils");
const { skillsLibrary } = require("./skillsLibrary");

const sectionAliases = {
  summary: ["summary", "profile", "objective", "career objective"],
  skills: ["skills", "technical skills", "core competencies"],
  experience: ["experience", "work experience", "employment", "professional experience"],
  education: ["education", "academic", "qualification"],
  projects: ["projects", "project work"],
  certifications: ["certifications", "certificates", "licenses"]
};

function parseResume(text) {
  const cleanText = String(text || "").replace(/\r/g, "\n").trim();
  const lowered = normalize(cleanText);

  return {
    rawText: cleanText,
    wordCount: cleanText.split(/\s+/).filter(Boolean).length,
    contact: extractContact(cleanText),
    sections: detectSections(lowered),
    skills: extractSkills(lowered),
    actionVerbCount: countActionVerbs(lowered),
    bulletCount: (cleanText.match(/(^|\n)\s*[-*]/g) || []).length,
    measurableImpactCount: (cleanText.match(/\b\d+%?|\$[0-9]/g) || []).length
  };
}

function extractContact(text) {
  return {
    email: (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [])[0] || "",
    phone: (text.match(/(\+?\d[\d\s().-]{8,}\d)/) || [])[0] || "",
    linkedin: (text.match(/linkedin\.com\/[^\s]+/i) || [])[0] || "",
    portfolio: (text.match(/https?:\/\/[^\s]+/i) || [])[0] || ""
  };
}

function detectSections(lowered) {
  const sections = {};

  for (const [name, aliases] of Object.entries(sectionAliases)) {
    sections[name] = includesAny(lowered, aliases);
  }

  return sections;
}

function extractSkills(lowered) {
  return extractKnownSkills(lowered, skillsLibrary);
}

function countActionVerbs(lowered) {
  const verbs = [
    "built", "created", "designed", "developed", "improved", "implemented",
    "launched", "led", "managed", "optimized", "reduced", "increased",
    "automated", "analyzed", "delivered", "collaborated"
  ];

  return verbs.reduce((count, verb) => count + (lowered.match(new RegExp(`\\b${verb}\\b`, "g")) || []).length, 0);
}

module.exports = { parseResume };

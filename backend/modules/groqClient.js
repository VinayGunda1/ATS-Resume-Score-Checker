const config = require("../config");

async function analyzeResumeWithGroq({ resume }) {
  if (!config.groqApiKey) {
    const error = new Error("Groq API key is missing. Set GROQ_API_KEY in a .env file or in PowerShell before starting the server.");
    error.statusCode = 400;
    throw error;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), config.groqTimeoutMs);

  const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    signal: controller.signal,
    headers: {
      "Authorization": `Bearer ${config.groqApiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: config.groqModel,
      temperature: 0.3,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: [
            "You are an ATS resume scoring engine.",
            "Analyze the resume for applicant tracking system readiness without using a job description.",
            "Return only valid JSON.",
            "Required JSON keys: score, grade, categories, detectedSkills, priorityFixes, suggestions, optimization.",
            "score must be an integer from 0 to 100.",
            "grade must be one of: Excellent, Good, Needs Work, Weak.",
            "categories must contain integer 0-100 values for contactReadiness, skillsCoverage, sectionCompleteness, formattingCompatibility, readability, measurableImpact.",
            "detectedSkills must be an array of concise skill strings found or strongly implied in the resume.",
            "priorityFixes must be an array of up to 5 concise strings.",
            "suggestions must be an array of 5 concise strings.",
            "optimization must contain summaryTemplate, bulletTemplates, and sectionOrder.",
            "bulletTemplates must be an array of 3 achievement-focused resume bullets.",
            "Do not invent employers, degrees, certifications, dates, or private personal details."
          ].join(" ")
        },
        {
          role: "user",
          content: JSON.stringify({
            resumeHealth: {
              wordCount: resume.wordCount,
              sections: resume.sections,
              contactFound: {
                email: Boolean(resume.contact.email),
                phone: Boolean(resume.contact.phone),
                linkedinOrPortfolio: Boolean(resume.contact.linkedin || resume.contact.portfolio)
              },
              locallyDetectedSkills: resume.skills,
              bulletCount: resume.bulletCount,
              actionVerbCount: resume.actionVerbCount,
              measurableImpactCount: resume.measurableImpactCount
            },
            resumeExcerpt: resume.rawText.slice(0, 3000)
          })
        }
      ]
    })
  }).finally(() => clearTimeout(timeout));

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Groq API error: ${response.status} ${errorText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content || "{}";
  const parsed = JSON.parse(content);

  return normalizeGroqAnalysis(parsed, resume);
}

function normalizeStringArray(value, limit) {
  if (!Array.isArray(value)) return [];
  return value
    .map(item => String(item || "").trim())
    .filter(Boolean)
    .slice(0, limit);
}

function normalizeGroqAnalysis(parsed, resume) {
  const categories = normalizeCategories(parsed.categories);
  const score = clampInteger(parsed.score, 0, 100);

  return {
    score: Number.isInteger(score) ? score : averageCategories(categories),
    grade: normalizeGrade(parsed.grade, score),
    categories,
    detectedSkills: normalizeStringArray(parsed.detectedSkills, 20),
    priorityFixes: normalizeStringArray(parsed.priorityFixes, 5),
    suggestions: normalizeStringArray(parsed.suggestions, 5),
    optimization: normalizeOptimization(parsed.optimization, resume)
  };
}

function normalizeCategories(categories = {}) {
  return {
    contactReadiness: clampInteger(categories.contactReadiness, 0, 100) ?? 0,
    skillsCoverage: clampInteger(categories.skillsCoverage, 0, 100) ?? 0,
    sectionCompleteness: clampInteger(categories.sectionCompleteness, 0, 100) ?? 0,
    formattingCompatibility: clampInteger(categories.formattingCompatibility, 0, 100) ?? 0,
    readability: clampInteger(categories.readability, 0, 100) ?? 0,
    measurableImpact: clampInteger(categories.measurableImpact, 0, 100) ?? 0
  };
}

function normalizeOptimization(optimization = {}, resume) {
  return {
    summaryTemplate: String(optimization.summaryTemplate || buildDefaultSummary(resume)).trim(),
    bulletTemplates: normalizeStringArray(optimization.bulletTemplates, 3),
    sectionOrder: normalizeStringArray(optimization.sectionOrder, 8)
  };
}

function buildDefaultSummary(resume) {
  const focus = resume.skills.slice(0, 5).join(", ") || "role-relevant skills";
  return `Results-driven professional skilled in ${focus}, with a focus on clear outcomes and practical problem solving.`;
}

function averageCategories(categories) {
  const values = Object.values(categories);
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function normalizeGrade(grade, score) {
  const allowed = new Set(["Excellent", "Good", "Needs Work", "Weak"]);
  if (allowed.has(grade)) return grade;
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 55) return "Needs Work";
  return "Weak";
}

function clampInteger(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.max(min, Math.min(max, Math.round(number)));
}

module.exports = { analyzeResumeWithGroq };

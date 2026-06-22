function analyzeResumeLocally({ resume }) {
  const categories = {
    contactReadiness: scoreContact(resume),
    skillsCoverage: scoreSkills(resume),
    sectionCompleteness: scoreSections(resume),
    formattingCompatibility: scoreFormatting(resume),
    readability: scoreReadability(resume),
    measurableImpact: scoreImpact(resume)
  };

  const score = averageCategories(categories);

  return {
    score,
    grade: gradeFromScore(score),
    categories,
    detectedSkills: resume.skills.slice(0, 20),
    priorityFixes: buildPriorityFixes(resume),
    suggestions: buildSuggestions(resume),
    optimization: {
      summaryTemplate: buildSummaryTemplate(resume),
      bulletTemplates: buildBulletTemplates(resume),
      sectionOrder: [
        "Contact",
        "Professional Summary",
        "Skills",
        "Experience",
        "Projects",
        "Education",
        "Certifications"
      ]
    }
  };
}

function scoreContact(resume) {
  let score = 0;
  if (resume.contact.email) score += 35;
  if (resume.contact.phone) score += 30;
  if (resume.contact.linkedin || resume.contact.portfolio) score += 35;
  return score;
}

function scoreSkills(resume) {
  return clamp(resume.skills.length * 9 + (resume.sections.skills ? 18 : 0), 0, 100);
}

function scoreSections(resume) {
  const requiredSections = ["summary", "skills", "experience", "education"];
  const optionalSections = ["projects", "certifications"];
  const requiredScore = requiredSections.filter(section => resume.sections[section]).length * 20;
  const optionalScore = optionalSections.filter(section => resume.sections[section]).length * 10;
  return clamp(requiredScore + optionalScore, 0, 100);
}

function scoreFormatting(resume) {
  let score = 72;
  if (resume.bulletCount >= 4) score += 16;
  if (resume.wordCount >= 250 && resume.wordCount <= 850) score += 12;
  if (resume.wordCount > 1100) score -= 18;
  return clamp(score, 0, 100);
}

function scoreReadability(resume) {
  let score = 62;
  if (resume.sections.summary) score += 12;
  if (resume.bulletCount >= 6) score += 14;
  if (resume.actionVerbCount >= 5) score += 12;
  if (resume.wordCount < 180) score -= 18;
  return clamp(score, 0, 100);
}

function scoreImpact(resume) {
  return clamp(resume.measurableImpactCount * 18 + resume.actionVerbCount * 4, 0, 100);
}

function buildPriorityFixes(resume) {
  const fixes = [];

  if (!resume.contact.email || !resume.contact.phone) {
    fixes.push("Add both email and phone details near the top of the resume.");
  }

  if (!resume.contact.linkedin && !resume.contact.portfolio) {
    fixes.push("Include a LinkedIn profile or portfolio link to strengthen contact readiness.");
  }

  if (!resume.sections.summary) {
    fixes.push("Add a concise professional summary tailored to your target role.");
  }

  if (!resume.sections.skills || resume.skills.length < 6) {
    fixes.push("Add a dedicated skills section with role-relevant keywords.");
  }

  if (resume.measurableImpactCount < 3) {
    fixes.push("Add measurable outcomes such as percentages, revenue, time saved, or scale.");
  }

  if (resume.bulletCount < 4) {
    fixes.push("Use achievement-focused bullet points under experience and projects.");
  }

  return fixes.slice(0, 5);
}

function buildSuggestions(resume) {
  const focus = resume.skills.slice(0, 4).join(", ") || "your strongest technical and role-specific skills";

  return [
    `Mirror important keywords from the job description, especially around ${focus}.`,
    "Start experience bullets with strong action verbs and keep each bullet outcome-focused.",
    "Quantify scope wherever possible with numbers, percentages, timelines, or business impact.",
    "Keep section headings simple so ATS systems can identify experience, skills, education, and projects.",
    "Avoid graphics, tables, and multi-column layouts if you plan to upload this resume into job portals."
  ];
}

function buildSummaryTemplate(resume) {
  const focus = resume.skills.slice(0, 5).join(", ") || "role-relevant skills";
  return `Results-driven professional with experience in ${focus}. Skilled at delivering measurable outcomes, collaborating across teams, and turning business needs into practical results.`;
}

function buildBulletTemplates(resume) {
  const skill = resume.skills[0] || "key tools";
  return [
    `Improved [process or metric] by [number]% by using ${skill} to [specific action].`,
    "Built and delivered [project or feature] for [audience], reducing [pain point] by [number]%.",
    "Collaborated with [team or stakeholder] to [action], resulting in [measurable business outcome]."
  ];
}

function averageCategories(categories) {
  const values = Object.values(categories);
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function gradeFromScore(score) {
  if (score >= 85) return "Excellent";
  if (score >= 70) return "Good";
  if (score >= 55) return "Needs Work";
  return "Weak";
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

module.exports = { analyzeResumeLocally };

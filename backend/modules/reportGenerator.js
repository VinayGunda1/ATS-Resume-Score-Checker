function generateReport({ resume, score, suggestions, optimization }) {
  return {
    score: score.overall,
    grade: score.grade,
    categories: score.categories,
    detectedSkills: score.detectedSkills,
    priorityFixes: score.priorityFixes,
    detectedResumeSections: resume.sections,
    suggestions,
    optimization,
    resumeHealth: {
      wordCount: resume.wordCount,
      bulletCount: resume.bulletCount,
      actionVerbCount: resume.actionVerbCount,
      measurableImpactCount: resume.measurableImpactCount,
      contactFound: {
        email: Boolean(resume.contact.email),
        phone: Boolean(resume.contact.phone),
        linkedinOrPortfolio: Boolean(resume.contact.linkedin || resume.contact.portfolio)
      }
    },
    generatedAt: new Date().toISOString()
  };
}

module.exports = { generateReport };

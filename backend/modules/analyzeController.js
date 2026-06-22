const { validateResumeUpload, extractResumeText } = require("./resumeUpload");
const { parseResume } = require("./resumeParser");
const { generateReport } = require("./reportGenerator");
const { recordScan } = require("./analytics");
const { readJsonBody } = require("./requestBody");
const { analyzeResumeWithGroq } = require("./groqClient");
const { analyzeResumeLocally } = require("./localAnalyzer");

async function handleAnalyzeRequest(req) {
  const body = await readJsonBody(req);
  const resumeFile = body.resumeFile || {};

  validateResumeUpload(resumeFile);

  const resumeText = extractResumeText(resumeFile);
  const resume = parseResume(resumeText);
  const aiAnalysis = await getAiAnalysis({ resume });
  const report = generateReport({
    resume,
    score: {
      overall: aiAnalysis.score,
      grade: aiAnalysis.grade,
      categories: aiAnalysis.categories,
      detectedSkills: aiAnalysis.detectedSkills,
      priorityFixes: aiAnalysis.priorityFixes
    },
    suggestions: aiAnalysis.suggestions,
    optimization: aiAnalysis.optimization
  });

  recordScan(report);

  return report;
}

async function getAiAnalysis(payload) {
  try {
    return await analyzeResumeWithGroq(payload);
  } catch (error) {
    if (isGroqConfigurationError(error)) {
      return analyzeResumeLocally(payload);
    }

    return analyzeResumeLocally(payload);
  }
}

function isGroqConfigurationError(error) {
  return error.statusCode === 400 && /api key/i.test(error.message || "");
}

module.exports = { handleAnalyzeRequest };

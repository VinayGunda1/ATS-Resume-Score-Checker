const path = require("path");
const config = require("../config");

function validateResumeUpload(file) {
  if (!file.name || !file.contentBase64) {
    const error = new Error("Please upload a resume file.");
    error.statusCode = 400;
    throw error;
  }

  const extension = path.extname(file.name).toLowerCase();
  if (!config.allowedExtensions.includes(extension)) {
    const error = new Error("Resume must be a TXT, PDF, or DOCX file.");
    error.statusCode = 400;
    throw error;
  }

  const size = Buffer.byteLength(file.contentBase64, "base64");
  if (size > config.maxUploadBytes) {
    const error = new Error("Resume file must be under 2 MB.");
    error.statusCode = 413;
    throw error;
  }
}

function extractResumeText(file) {
  const extension = path.extname(file.name).toLowerCase();
  const buffer = Buffer.from(file.contentBase64, "base64");

  if (extension === ".txt") {
    return buffer.toString("utf8");
  }

  if (extension === ".docx") {
    return extractReadableText(buffer.toString("utf8"));
  }

  if (extension === ".pdf") {
    return extractReadableText(buffer.toString("latin1"));
  }

  return "";
}

function extractReadableText(raw) {
  return raw
    .replace(/<[^>]+>/g, " ")
    .replace(/[^\x20-\x7E\n\r\t]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

module.exports = {
  validateResumeUpload,
  extractResumeText
};

const form = document.querySelector("#atsForm");
const reportPanel = document.querySelector("#reportPanel");
const analyticsStrip = document.querySelector("#analyticsStrip");
const resumeFileInput = document.querySelector("#resumeFile");
const fileName = document.querySelector("#fileName");

resumeFileInput.addEventListener("change", () => {
  const file = resumeFileInput.files[0];
  fileName.textContent = file ? file.name : "Choose a resume";
});

form.addEventListener("submit", async event => {
  event.preventDefault();

  const button = form.querySelector("button");
  button.disabled = true;
  button.textContent = "Checking...";
  reportPanel.innerHTML = '<div class="empty-state loading"><h2>Scanning your resume</h2><p>Checking structure, skills, measurable impact, and ATS-friendly signals.</p></div>';

  try {
    const file = resumeFileInput.files[0];
    const resumeFile = await readFileAsBase64(file);

    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resumeFile })
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Unable to analyze resume.");

    renderReport(data);
    loadAnalytics();
  } catch (error) {
    reportPanel.innerHTML = `<div class="empty-state error"><h2>Scan failed</h2><p>${escapeHtml(error.message)}</p></div>`;
  } finally {
    button.disabled = false;
    button.textContent = "Check ATS Score";
  }
});

loadAnalytics();

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("Please choose a resume file."));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const contentBase64 = String(reader.result).split(",")[1];
      resolve({ name: file.name, type: file.type, contentBase64 });
    };
    reader.onerror = () => reject(new Error("Could not read resume file."));
    reader.readAsDataURL(file);
  });
}

async function loadAnalytics() {
  try {
    const response = await fetch("/api/analytics");
    const analytics = await response.json();
    analyticsStrip.innerHTML = `
      <span>Total scans: ${analytics.totalScans}</span>
      <span>Average score: ${analytics.averageScore}</span>
    `;
  } catch (error) {
    analyticsStrip.innerHTML = "<span>Analytics unavailable</span>";
  }
}

function renderReport(report) {
  reportPanel.innerHTML = `
    <section class="score-header">
      <div class="score-circle" style="--score: ${report.score}">
        <strong>${report.score}</strong>
      </div>
      <div class="score-title">
        <h2>${escapeHtml(report.grade)} Resume Health</h2>
        <p>Your resume has ${report.detectedSkills.length} detected skills, ${report.resumeHealth.bulletCount} bullet points, and ${report.resumeHealth.measurableImpactCount} measurable impact signals.</p>
      </div>
    </section>

    <section class="section">
      <h3>Category Scores</h3>
      <div class="category-grid">
        ${Object.entries(report.categories).map(([label, value]) => renderCategory(label, value)).join("")}
      </div>
    </section>

    <section class="section">
      <h3>Detected Skills</h3>
      <div class="tag-list">${renderTags(report.detectedSkills, "No skills detected yet.")}</div>
    </section>

    <section class="section">
      <h3>Priority Fixes</h3>
      <div class="fix-list">${renderFixes(report.priorityFixes)}</div>
    </section>

    <section class="section">
      <h3>Improvement Suggestions</h3>
      <ul class="suggestions">
        ${report.suggestions.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </section>

    <section class="section">
      <h3>Optimized Summary Template</h3>
      <div class="template-box">${escapeHtml(report.optimization.summaryTemplate)}</div>
    </section>

    <section class="section">
      <h3>Resume Bullet Templates</h3>
      <ul class="suggestions">
        ${report.optimization.bulletTemplates.map(item => `<li>${escapeHtml(item)}</li>`).join("")}
      </ul>
    </section>
  `;
}

function renderCategory(label, value) {
  return `
    <div class="category-item">
      <span><span>${formatLabel(label)}</span><strong>${value}</strong></span>
      <div class="bar"><div style="--value: ${value}%"></div></div>
    </div>
  `;
}

function renderTags(items, emptyText, className = "") {
  if (!items.length) return `<span class="tag">${escapeHtml(emptyText)}</span>`;
  return items.map(item => `<span class="tag ${className}">${escapeHtml(item)}</span>`).join("");
}

function renderFixes(items) {
  if (!items.length) return '<div class="fix-item good">No urgent fixes found. Your resume is in strong shape.</div>';
  return items.map(item => `<div class="fix-item">${escapeHtml(item)}</div>`).join("");
}

function formatLabel(label) {
  return label.replace(/[A-Z]/g, match => ` ${match}`).replace(/^./, match => match.toUpperCase());
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

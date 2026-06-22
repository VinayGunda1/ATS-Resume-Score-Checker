# ATS Score Checker

A clear, modular ATS score checking website. Users upload a resume and receive:

- Overall ATS score
- Category-wise score breakdown
- Detected skill highlights
- Priority resume fixes
- Resume section feedback
- Groq AI improvement suggestions
- Optimized resume bullet ideas
- Basic analytics for total scans and average score

This project intentionally excludes login, admin, notification, security, and payment modules.

## Modules

### Backend

- `resumeUpload.js`: Validates uploaded resume files and extracts text.
- `resumeParser.js`: Finds resume sections, skills, contact details, education, projects, and experience.
- `groqClient.js`: Sends parsed resume data to Groq and receives the ATS score, category scores, fixes, and suggestions.
- `reportGenerator.js`: Builds the final user-facing ATS report.
- `analytics.js`: Tracks total scans, average score, and common priority fixes.

### Frontend

- `frontend/index.html`: App layout.
- `frontend/styles.css`: Visual design.
- `frontend/app.js`: Uploads data, calls the backend, and renders the report.

## Run

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

## Use Groq AI

Set your Groq API key before starting the server.

Create a `.env` file in the project root:

```text
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.1-8b-instant
```

PowerShell:

```powershell
$env:GROQ_API_KEY="your_groq_api_key_here"
npm start
```

Optional model override:

```powershell
$env:GROQ_MODEL="llama-3.1-8b-instant"
```

The key stays on the backend. The frontend never receives it. `GROQ_API_KEY` is now required because Groq generates the ATS score and suggestions.

## File Support

For best results in this dependency-free version, upload a `.txt` resume. Basic fallback extraction is included for `.pdf` and `.docx`, but production apps should use dedicated parsers such as `pdf-parse` and `mammoth`.

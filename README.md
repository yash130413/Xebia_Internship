# AI Resume Analyzer

A modern SaaS-style AI Resume Analyzer homepage with PDF resume upload, text extraction, ATS scoring, job description matching, interview question generation, and downloadable PDF reporting.

## Features

- Dark glassmorphism UI with responsive design
- Drag-and-drop PDF resume upload
- File validation with maximum 5MB limit
- PDF text extraction using PDF.js
- ATS score calculation based on keyword matching
- Technical skill, soft skill, and missing skill detection
- Job description matcher with recommendations
- Interview question generator for React and Node.js skills
- Downloadable analysis report via jsPDF

## Installation

1. Clone or download the project files.
2. Open the `AI RESUME ANALYZER` folder in your code editor.
3. No build system is required — this is a static HTML/CSS/JS project.
4. For best browser compatibility, serve the folder from a local HTTP server instead of opening `index.html` directly.

## Usage

1. Start a local server in the project folder. For example:
   - `npx http-server .`
   - `python -m http.server 8000`
2. Open the served URL in your browser, such as `http://127.0.0.1:8080`.
3. Drag and drop or select a PDF resume using the upload card.
4. Wait for the PDF text extraction and ATS analysis to complete.
5. Review the extracted resume text and analysis output.
6. Click `Download PDF Report` to save a formatted summary report.

## Technologies Used

- HTML
- CSS
- JavaScript
- PDF.js for PDF text extraction
- jsPDF for PDF report generation

## Future Improvements

- Add job description input and live matching UI
- Show ATS score and analysis results directly on the page
- Improve keyword matching with phrase normalization and synonyms
- Add resume parsing for contact, experience, and education sections
- Add support for DOCX/TXT resume uploads
- Add unit tests and linting for JavaScript logic
- Add a backend or API for secure resume processing and storage

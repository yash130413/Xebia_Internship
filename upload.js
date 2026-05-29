const MAX_FILE_SIZE = 5 * 1024 * 1024;
const SUPPORTED_TYPE = "application/pdf";

const dropzone = document.getElementById("uploadDropzone");
const fileInput = document.getElementById("resumeInput");
const downloadReportBtn = document.getElementById("downloadReportBtn");
const messageText = dropzone.querySelector(".upload-message");
const previewContainer = dropzone.querySelector(".upload-preview");
const previewName = dropzone.querySelector(".preview-name");
const previewSize = dropzone.querySelector(".preview-size");
const analysisSummary = dropzone.querySelector(".analysis-summary");
const analysisList = analysisSummary.querySelector(".analysis-list");
const resumeDetailsContainer = dropzone.querySelector(".resume-details");
const resumeDetailsGrid = dropzone.querySelector(".resume-details-grid");
const loadingText = dropzone.querySelector(".upload-loading");
const errorText = dropzone.querySelector(".upload-error");

const TECHNICAL_SKILLS = [
  "javascript",
  "typescript",
  "python",
  "java",
  "c#",
  "sql",
  "node.js",
  "nodejs",
  "react",
  "angular",
  "vue",
  "aws",
  "azure",
  "gcp",
  "docker",
  "kubernetes",
  "git",
  "ci/cd",
  "html",
  "css",
  "rest api",
  "api",
  "machine learning",
  "data analysis",
  "cloud",
];

const SOFT_SKILLS = [
  "communication",
  "teamwork",
  "leadership",
  "collaboration",
  "problem solving",
  "adaptability",
  "time management",
  "creative thinking",
  "initiative",
  "organization",
  "mentoring",
  "conflict resolution",
  "customer focus",
  "empathy",
  "presentation",
  "coaching",
];

const REQUIRED_SKILLS = [
  "communication",
  "teamwork",
  "problem solving",
  "javascript",
  "python",
  "sql",
  "react",
  "aws",
  "docker",
  "git",
  "cloud",
  "api",
];

const STOPWORDS = new Set([
  "and",
  "the",
  "for",
  "with",
  "that",
  "this",
  "from",
  "your",
  "you",
  "will",
  "have",
  "has",
  "are",
  "is",
  "in",
  "to",
  "of",
  "a",
  "an",
  "as",
  "by",
  "or",
  "it",
  "on",
  "at",
  "be",
  "we",
  "our",
  "their",
  "can",
  "may",
]);

const REACT_QUESTIONS = [
  "Explain the virtual DOM and how React uses it to improve performance.",
  "What are React hooks and when would you use useEffect instead of useMemo?",
  "How do you manage state in a complex React application?",
  "Describe the differences between controlled and uncontrolled components.",
  "What is reconciliation in React and how does it impact rendering?",
];

const NODE_QUESTIONS = [
  "Explain the event loop in Node.js and how it handles asynchronous operations.",
  "How do you manage package dependencies and versioning in a Node.js project?",
  "Describe how streams work in Node.js and provide a use case.",
  "What is middleware in Express and how do you create a custom middleware?",
  "How would you handle errors in an asynchronous Node.js application?",
];

const FALLBACK_QUESTIONS = [
  "Describe a challenging technical problem you solved and how you approached it.",
  "How do you ensure your code is maintainable and scalable over time?",
  "What is your process for debugging a production issue?",
  "How do you collaborate with designers and product managers during feature development?",
  "Describe a time when you improved application performance.",
];

const pdfWorkerUrl = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.worker.min.js";
const pdfCdnUrls = [
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.16.105/pdf.min.js",
  "https://cdn.jsdelivr.net/npm/pdfjs-dist@2.16.105/build/pdf.min.js",
  "https://mozilla.github.io/pdf.js/build/pdf.min.js",
];
let pdfLoadPromise = null;

const loadPdfScript = (src) =>
  new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.async = true;

    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load PDF.js from ${src}`));
    document.head.appendChild(script);
  });

const loadPdfJs = async () => {
  const existing = window.pdfjsLib || window["pdfjsLib"];
  if (existing) {
    existing.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
    return existing;
  }

  if (pdfLoadPromise) {
    return pdfLoadPromise;
  }

  pdfLoadPromise = (async () => {
    for (const url of pdfCdnUrls) {
      try {
        await loadPdfScript(url);
        const loaded = window.pdfjsLib || window["pdfjsLib"];
        if (loaded) {
          loaded.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
          return loaded;
        }
      } catch (error) {
        console.warn(error.message);
      }
    }

    throw new Error("Failed to load PDF.js from all configured CDNs.");
  })();

  return pdfLoadPromise;
};

const getDoc = (text) => new Set(text.match(/\b[a-z0-9]{3,}\b/g) || []);

const setText = (element, text) => {
  element.textContent = text;
};

const setHtml = (element, html) => {
  element.innerHTML = html;
};

const toggleHidden = (element, show) => {
  element.classList.toggle("hidden", !show);
};

const normalizeText = (text) => text.toLowerCase();

const formatSize = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const matchKeywords = (text, keywords) => keywords.filter((keyword) => text.includes(keyword));

const showError = (message) => {
  setText(errorText, message);
  toggleHidden(errorText, true);
  toggleHidden(previewContainer, false);
  toggleHidden(resumeDetailsContainer, false);
  toggleHidden(analysisSummary, false);
  toggleHidden(loadingText, false);
  dropzone.classList.remove("drag-over");
};

const clearError = () => {
  setText(errorText, "");
  toggleHidden(errorText, false);
};

const showPreview = (file) => {
  setText(previewName, file.name);
  setText(previewSize, formatSize(file.size));
  toggleHidden(previewContainer, true);
  toggleHidden(analysisSummary, false);
  toggleHidden(resumeDetailsContainer, false);
  setHtml(analysisList, "");
  setHtml(resumeDetailsGrid, "");
  setText(messageText, "PDF ready for analysis.");
};

const showLoading = () => {
  setText(loadingText, "Analyzing PDF...");
  toggleHidden(loadingText, true);
  toggleHidden(resumeDetailsContainer, false);
  toggleHidden(analysisSummary, false);
};

const hideLoading = () => {
  toggleHidden(loadingText, false);
};

const classifyResumeLine = (line) => {
  const normalized = normalizeText(line);
  const educationRegex = /education|university|school|college|bachelor|master|cgpa|semester|high school|secondary|passed/;
  const projectRegex = /project|projects|built|developed|designed|implemented|platform|application|product/;
  const skillRegex = /skills?|technologies|tools|javascript|node|react|python|sql|aws|azure|docker|mongodb|github|api/;
  const experienceRegex = /experience|years|responsible|led|managed|team|engineer|developer|worked|achieved|optimized|performance|architecture/;

  if (educationRegex.test(normalized)) return "education";
  if (skillRegex.test(normalized)) return "skills";
  if (projectRegex.test(normalized)) return "projects";
  if (experienceRegex.test(normalized)) return "experience";
  if (/linkedin|github|email|@|phone|contact|address/.test(normalized)) return "contact";
  return "summary";
};

const formatResumeDetails = (text) => {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && line.length > 2);

  const sections = {
    contact: [],
    summary: [],
    skills: [],
    education: [],
    projects: [],
    experience: [],
    other: [],
  };

  lines.forEach((line, index) => {
    const type = index < 4 ? classifyResumeLine(line) : classifyResumeLine(line);
    if (sections[type]) {
      sections[type].push(line);
    } else {
      sections.other.push(line);
    }
  });

  if (!sections.summary.length && lines.length) {
    sections.summary.push(lines.slice(0, 3).join(" "));
  }

  return sections;
};

const renderResumeDetails = (text) => {
  const sections = formatResumeDetails(text);
  const sectionOrder = ["contact", "summary", "skills", "education", "projects", "experience", "other"];
  const sectionTitles = {
    contact: "Contact & Profile",
    summary: "Professional summary",
    skills: "Key skills",
    education: "Education highlights",
    projects: "Project experience",
    experience: "Work experience",
    other: "Additional details",
  };

  const html = sectionOrder
    .filter((key) => sections[key].length)
    .map((key) => {
      const sectionLines = sections[key];
      const content = sectionLines.length === 1
        ? `<p>${sectionLines[0]}</p>`
        : `<ul>${sectionLines.map((line) => `<li>${line}</li>`).join("")}</ul>`;
      return `<section class="resume-section"><h4>${sectionTitles[key]}</h4>${content}</section>`;
    })
    .join("");

  setHtml(resumeDetailsGrid, html || "<p>No structured resume details were detected.</p>");
  toggleHidden(resumeDetailsContainer, true);
};

const showAnalysisSummary = (analysis) => {
  const technical = analysis.technicalSkills.length ? analysis.technicalSkills.join(", ") : "None detected.";
  const soft = analysis.softSkills.length ? analysis.softSkills.join(", ") : "None detected.";
  const missing = analysis.missingSkills.length ? analysis.missingSkills.join(", ") : "None detected.";
  const recommendation = analysis.recommendations.length ? analysis.recommendations[0] : "Review the resume summary, experience, and skills sections for stronger ATS alignment.";

  const items = [
    `<li><strong>ATS score</strong><span>${analysis.atsScore} / 100 — resume compatibility with common applicant tracking systems.</span></li>`,
    `<li><strong>Technical skills found</strong><span>${technical}</span></li>`,
    `<li><strong>Soft skills found</strong><span>${soft}</span></li>`,
    `<li><strong>Missing required skills</strong><span>${missing}</span></li>`,
    `<li><strong>Recommended next step</strong><span>${recommendation}</span></li>`,
  ];

  setHtml(analysisList, items.join(""));
  toggleHidden(analysisSummary, true);
};

const extractTextFromPDF = async (file) => {
  const pdfjs = await loadPdfJs();
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  let extractedText = "";
  for (let pageIndex = 1; pageIndex <= pdf.numPages; pageIndex += 1) {
    const page = await pdf.getPage(pageIndex);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item) => item.str).join(" ");
    extractedText += `${pageText}\n\n`;
  }

  return extractedText.trim();
};

const calculateAtsScore = (normalizedText) => {
  const foundTechnical = matchKeywords(normalizedText, TECHNICAL_SKILLS).length;
  const foundSoft = matchKeywords(normalizedText, SOFT_SKILLS).length;
  const foundRequired = matchKeywords(normalizedText, REQUIRED_SKILLS).length;

  const technicalScore = Math.min(50, Math.round((foundTechnical / TECHNICAL_SKILLS.length) * 50));
  const softScore = Math.min(25, Math.round((foundSoft / SOFT_SKILLS.length) * 25));
  const requiredScore = Math.min(25, Math.round((foundRequired / REQUIRED_SKILLS.length) * 25));

  return Math.min(100, technicalScore + softScore + requiredScore);
};

const analyzeResumeText = (text) => {
  const normalized = normalizeText(text);
  const technicalSkills = Array.from(new Set(matchKeywords(normalized, TECHNICAL_SKILLS)));
  const softSkills = Array.from(new Set(matchKeywords(normalized, SOFT_SKILLS)));
  const missingSkills = REQUIRED_SKILLS.filter((keyword) => !normalized.includes(keyword));

  return {
    atsScore: calculateAtsScore(normalized),
    technicalSkills,
    softSkills,
    missingSkills,
    recommendations: [],
  };
};

const extractKeywords = (text) => {
  const normalized = normalizeText(text);
  const words = getDoc(normalized);
  return Array.from(words).filter((word) => !STOPWORDS.has(word));
};

const matchJobDescription = (resumeText, jobDescription) => {
  const resumeKeywords = new Set(extractKeywords(resumeText));
  const jobKeywords = extractKeywords(jobDescription).slice(0, 60);

  const matchedKeywords = jobKeywords.filter((keyword) => resumeKeywords.has(keyword));
  const missingKeywords = jobKeywords.filter((keyword) => !resumeKeywords.has(keyword));

  const score = jobKeywords.length ? Math.round((matchedKeywords.length / jobKeywords.length) * 100) : 0;
  const recommendations = [];

  if (missingKeywords.length) {
    recommendations.push(`Add key terms from the job description: ${missingKeywords.slice(0, 5).join(", ")}.`);
  } else {
    recommendations.push("Your resume already contains the important job description keywords.");
  }

  recommendations.push(
    score < 70
      ? "Highlight the missing skills and relevant achievements in your summary and experience sections."
      : "Emphasize measurable results for the matched keywords to improve recruiter confidence."
  );
  recommendations.push("Use exact role names and tools from the job description to increase ATS compatibility.");

  return { matchScore: score, matchedKeywords, missingKeywords, recommendations };
};

const generateInterviewQuestions = (skills) => {
  const normalizedSkills = skills.map((skill) => skill.toLowerCase());
  const questions = [];

  if (normalizedSkills.some((skill) => skill.includes("react"))) questions.push(...REACT_QUESTIONS);
  if (normalizedSkills.some((skill) => skill.includes("node"))) questions.push(...NODE_QUESTIONS);
  if (questions.length < 10) questions.push(...FALLBACK_QUESTIONS);

  return questions.slice(0, 10);
};

const createPdfDocument = () => {
  const jsPDFConstructor = window.jspdf?.jsPDF || window.jsPDF;
  if (!jsPDFConstructor) throw new Error("jsPDF is not loaded.");
  return new jsPDFConstructor({ unit: "pt", format: "a4" });
};

const addWrappedText = (doc, text, x, y, maxWidth, lineHeight = 16) => {
  const lines = doc.splitTextToSize(text, maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * lineHeight;
};

const generatePdfReport = (analysis, interviewQuestions) => {
  const doc = createPdfDocument();
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  let cursorY = 50;

  doc.setFontSize(18);
  doc.text("AI Resume Analyzer Report", margin, cursorY);
  cursorY += 30;
  doc.setFontSize(12);
  doc.text(`ATS Score: ${analysis.atsScore}`, margin, cursorY);
  cursorY += 24;

  const skills = Array.from(new Set([...(analysis.technicalSkills || []), ...(analysis.softSkills || [])]));
  cursorY = addWrappedText(doc, `Skills: ${skills.length ? skills.join(", ") : "None"}`, margin, cursorY, pageWidth - margin * 2);
  cursorY += 14;
  cursorY = addWrappedText(doc, `Missing Skills: ${analysis.missingSkills.length ? analysis.missingSkills.join(", ") : "None"}`, margin, cursorY, pageWidth - margin * 2);
  cursorY += 20;

  doc.setFontSize(14);
  doc.text("Recommendations:", margin, cursorY);
  cursorY += 18;
  doc.setFontSize(12);
  (analysis.recommendations || []).forEach((recommendation) => {
    cursorY = addWrappedText(doc, `• ${recommendation}`, margin + 10, cursorY, pageWidth - margin * 2 - 10);
    cursorY += 4;
  });
  cursorY += 10;

  doc.setFontSize(14);
  doc.text("Interview Questions:", margin, cursorY);
  cursorY += 18;
  doc.setFontSize(12);
  interviewQuestions.forEach((question, index) => {
    cursorY = addWrappedText(doc, `${index + 1}. ${question}`, margin + 10, cursorY, pageWidth - margin * 2 - 10);
    cursorY += 4;
  });

  return doc;
};

const downloadReport = () => {
  clearError();
  if (!window.lastAtsAnalysis) {
    showError("Please upload a resume and run analysis before downloading the report.");
    return;
  }

  const interviewQuestions = generateInterviewQuestions(window.lastAtsAnalysis.technicalSkills || []);
  const doc = generatePdfReport(window.lastAtsAnalysis, interviewQuestions);
  doc.save("resume-analysis-report.pdf");
};

const validateFile = (file) => {
  if (!file) {
    showError("No file detected. Please select a PDF.");
    return false;
  }

  const fileType = file.type || "";
  const fileName = file.name.toLowerCase();
  if (fileType !== SUPPORTED_TYPE && !fileName.endsWith(".pdf")) {
    showError("Only PDF files are allowed. Please upload a PDF.");
    return false;
  }

  if (file.size > MAX_FILE_SIZE) {
    showError("File is too large. Maximum size is 5MB.");
    return false;
  }

  return true;
};

const handleFile = async (file) => {
  clearError();
  if (!validateFile(file)) return "";

  showPreview(file);
  showLoading();

  try {
    const extractedText = await extractTextFromPDF(file);
    hideLoading();
    renderResumeDetails(extractedText);
    setText(messageText, "Text extracted successfully.");
    window.lastExtractedText = extractedText;
    window.lastAtsAnalysis = analyzeResumeText(extractedText);
    showAnalysisSummary(window.lastAtsAnalysis);
    console.log("ATS analysis result:", window.lastAtsAnalysis);
    return extractedText;
  } catch (error) {
    hideLoading();
    showError("Failed to extract PDF text. Please try another file.");
    console.error("PDF text extraction error:", error);
    return "";
  }
};

const handleDrop = (event) => {
  event.preventDefault();
  event.stopPropagation();
  dropzone.classList.remove("drag-over");

  const file = event.dataTransfer.files?.[0];
  if (!file) {
    showError("No file was dropped. Try again.");
    return;
  }

  handleFile(file);
};

["dragenter", "dragover"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.add("drag-over");
  });
});

["dragleave", "dragend"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    event.stopPropagation();
    dropzone.classList.remove("drag-over");
  });
});

dropzone.addEventListener("drop", handleDrop);
fileInput.addEventListener("change", (event) => {
  handleFile(event.target.files?.[0]);
});

downloadReportBtn?.addEventListener("click", downloadReport);

window.extractTextFromPDF = extractTextFromPDF;
window.analyzeResumeText = analyzeResumeText;
window.matchJobDescription = matchJobDescription;
window.generateInterviewQuestions = generateInterviewQuestions;
window.generatePdfReport = generatePdfReport;
window.downloadReport = downloadReport;
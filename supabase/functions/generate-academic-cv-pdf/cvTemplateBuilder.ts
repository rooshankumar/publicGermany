// ─────────────────────────────────────────────────────────────────────────────
// CV Template Builder — single-page Europass-style CV
// Matches the user-provided cv_template.html exactly.
// Same builder is used for the live preview and the PDFShift edge function,
// so what you see in the preview is what you download.
// ─────────────────────────────────────────────────────────────────────────────

export interface CVPersonalInfo {
  full_name: string;
  email?: string;
  phone?: string;
  address?: string;
  linkedin_url?: string;
  avatar_url?: string;
  signature_url?: string;
  passport_number?: string;
  date_of_birth?: string;
  place_of_birth?: string;
  nationality?: string;
  gender?: string;
}

export interface CVEducation {
  degree_title: string;
  field_of_study?: string;
  institution: string;
  country?: string;
  city?: string;
  start_year?: number;
  end_year?: number;
  start_date?: string;
  end_date?: string;
  key_subjects?: string[] | string;
  final_grade?: string;
  max_scale?: number;
  total_credits?: number;
  credit_system?: string;
  thesis_title?: string;
  website_url?: string;
  description?: string;
}

export interface CVWorkExperience {
  job_title: string;
  organisation: string;
  city?: string;
  country?: string;
  city_country?: string;
  start_date: string;
  end_date?: string;
  is_current?: boolean;
  description?: string[] | string;
}

export interface CVLanguage {
  language_name: string;
  mother_tongue?: boolean;
  listening?: string;
  reading?: string;
  writing?: string;
  speaking?: string;
}

export interface CVCertification {
  title: string;
  institution?: string;
  date?: string;
  description?: string;
}

export interface CVPublication {
  title: string;
  year: string;
  journal?: string;
  doi_url?: string;
}

export interface CVCustomSection {
  title: string;
  items: { label: string; description?: string[] | string }[];
}

export interface CVRecommendation {
  name: string;
  designation?: string;
  department?: string;
  institution?: string;
  email?: string;
  lor_link?: string;
  contact?: string;
}

export type CVLanguageCode = "en" | "de";

export interface CVBuildOptions {
  headerBgColor?: string;
  language?: CVLanguageCode;
  density?: "compact" | "standard" | "expanded";
  fontSize?: "small" | "standard" | "large" | "extra-large" | "very-large" | "ultra-large";
  sectionOrder?: string[];
}

const CUSTOM_SECTION_PREFIX = "custom-";

// ─── i18n labels (English default, German optional) ─────────────────────────
const CV_LABELS = {
  en: {
    docTitle: "Curriculum Vitae",
    photo: "Photo",
    passport: "Passport",
    dob: "Date of birth",
    nationality: "Nationality",
    gender: "Gender",
    pob: "Place of birth",
    phone: "Phone",
    email: "Email",
    linkedin: "LinkedIn",
    address: "Address",
    present: "Present",
    secEducation: "Education and Training",
    secWork: "Work Experience",
    secPublications: "Research Publications",
    secCertifications: "Certificates & Achievements",
    secLanguages: "Language Skills",
    secRecommendations: "Recommendations",
    secSkills: "Skills",
    finalGrade: "Final Grade",
    credits: "Credits",
    coreAreas: "Core Areas",
    thesis: "Thesis",
    journal: "Journal",
    year: "Year",
    issuedBy: "Issued by",
    date: "Date",
    motherTongue: "Mother tongue",
    language: "Language",
    listening: "Listening",
    reading: "Reading",
    writing: "Writing",
    speaking: "Speaking",
    langNote: "A1–A2: Basic · B1–B2: Independent · C1–C2: Proficient",
    signature: "Signature",
  },
  de: {
    docTitle: "Lebenslauf",
    photo: "Foto",
    passport: "Reisepass",
    dob: "Geburtsdatum",
    nationality: "Staatsangehörigkeit",
    gender: "Geschlecht",
    pob: "Geburtsort",
    phone: "Telefon",
    email: "E-Mail",
    linkedin: "LinkedIn",
    address: "Anschrift",
    present: "Heute",
    secEducation: "Ausbildung und Weiterbildung",
    secWork: "Berufserfahrung",
    secPublications: "Wissenschaftliche Veröffentlichungen",
    secCertifications: "Zertifikate & Auszeichnungen",
    secLanguages: "Sprachkenntnisse",
    secRecommendations: "Referenzen",
    secSkills: "Kenntnisse",
    finalGrade: "Abschlussnote",
    credits: "Leistungspunkte",
    coreAreas: "Schwerpunkte",
    thesis: "Abschlussarbeit",
    journal: "Fachzeitschrift",
    year: "Jahr",
    issuedBy: "Ausgestellt von",
    date: "Datum",
    motherTongue: "Muttersprache",
    language: "Sprache",
    listening: "Hören",
    reading: "Lesen",
    writing: "Schreiben",
    speaking: "Sprechen",
    langNote: "A1–A2: Grundkenntnisse · B1–B2: Selbstständige Sprachverwendung · C1–C2: Kompetente Sprachverwendung",
    signature: "Unterschrift",
  },
} as const;

type CVLabels = typeof CV_LABELS["en"];

function getLabels(lang?: CVLanguageCode): CVLabels {
  return (lang === "de" ? CV_LABELS.de : CV_LABELS.en) as CVLabels;
}

function localeOf(lang?: CVLanguageCode): string {
  return lang === "de" ? "de-DE" : "en-GB";
}
const TOP_LEVEL_SECTION_KEYS = ["education", "work", "publications", "languages", "certifications", "recommendations"] as const;

function normalizeSectionOrder(order: string[] = [], customCount: number): string[] {
  const normalized: string[] = [];
  const customKeys = Array.from({ length: customCount }, (_, i) => `${CUSTOM_SECTION_PREFIX}${i}`);

  for (const key of order) {
    if (key === "custom") {
      normalized.push(...customKeys);
      continue;
    }
    const customMatch = /^custom-(\d+)$/.exec(key);
    if (customMatch) {
      const index = Number(customMatch[1]);
      if (index >= 0 && index < customCount) normalized.push(`${CUSTOM_SECTION_PREFIX}${index}`);
      continue;
    }
    if ((TOP_LEVEL_SECTION_KEYS as readonly string[]).includes(key)) {
      normalized.push(key);
    }
  }

  const tailKeys = TOP_LEVEL_SECTION_KEYS.filter(k => k !== "recommendations");
  for (const topKey of tailKeys) {
    if (!normalized.includes(topKey)) normalized.push(topKey);
  }
  for (const key of customKeys) {
    if (!normalized.includes(key)) normalized.push(key);
  }
  if (!normalized.includes("recommendations")) normalized.push("recommendations");
  return normalized;
}

// ─── helpers ────────────────────────────────────────────────────────────────
export function escapeHtml(v: string | null | undefined): string {
  if (v == null) return "";
  return String(v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

// Sanitize rich HTML from contentEditable: keep formatting tags, strip styles/scripts.
export function sanitizeRichHtml(value: unknown): string {
  if (value == null) return "";
  if (Array.isArray(value)) {
    return value.map(v => String(v ?? "").trim()).filter(Boolean)
      .map(l => `<p>${l.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")}</p>`).join("");
  }
  let html = String(value);
  const ALLOWED = /^(b|strong|i|em|u|p|br|ul|ol|li|span|sub|sup|div)$/i;
  html = html
    .replace(/<\?[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<([^>]+)>/g, (m, inner) => {
      const closing = inner.startsWith("/");
      const name = (closing ? inner.slice(1) : inner).split(/[\s/>]/)[0];
      if (!ALLOWED.test(name)) return "";
      return closing ? `</${name.toLowerCase()}>` : `<${name.toLowerCase()}>`;
    });
  return html.trim();
}

export function toLines(value: unknown): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.map(v => String(v ?? "").trim()).filter(Boolean);
  let text = String(value)
    .replace(/<\/(?:p|div|li|h[1-6])[^>]*>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#039;/g, "'");
  return text.split(/\r?\n/).map(l => l.replace(/^\s*[-*•·]\s*/, "").trim()).filter(Boolean);
}

function fmtMonthYear(dateStr?: string | number, lang?: CVLanguageCode): string {
  if (!dateStr) return "";
  const value = String(dateStr).trim();
  if (/^\d{4}$/.test(value)) return value;
  const d = new Date(value);
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString(localeOf(lang), { month: "short", year: "numeric" });
}

function fmtYearRange(startYear?: number | string, endYear?: number | string,
                     startDate?: string, endDate?: string, isCurrent?: boolean,
                     lang?: CVLanguageCode): string {
  const presentLabel = getLabels(lang).present;
  // Prefer full date formatting if dates are provided
  if (startDate || endDate) {
    const s = fmtMonthYear(startDate, lang) || (startYear ? String(new Date(String(startYear)).getFullYear()) : "");
    const e = isCurrent ? presentLabel : (fmtMonthYear(endDate, lang) || (endYear ? String(new Date(String(endYear)).getFullYear()) : ""));
    if (!s && !e) return "";
    if (s && e) return `${s} – ${e}`;
    return s || e;
  }
  // Fallback to year-only format
  const yr = (v?: string | number) => {
    if (!v) return "";
    const s = String(v);
    const m = s.match(/(\d{4})/);
    return m ? m[1] : "";
  };
  const s = yr(startYear);
  const e = isCurrent ? presentLabel : yr(endYear);
  if (!s && !e) return "";
  if (s && e) return `${s} – ${e}`;
  return s || e;
}

function fmtDOB(v?: string, lang?: CVLanguageCode): string {
  if (!v) return "";
  const d = new Date(v);
  if (isNaN(d.getTime())) return escapeHtml(v);
  return d.toLocaleDateString(localeOf(lang), { day: "2-digit", month: "short", year: "numeric" });
}

function fmtGrade(grade?: string, max?: number, system?: string): string {
  if (!grade) return "";
  const n = Number(String(grade).replace(/%/g, ""));
  const pct = (system ?? "").toLowerCase().includes("percent") || max === 100;
  if (pct && !isNaN(n)) return `${Math.min(Math.max(n, 0), 100)}%`;
  if (max && max > 0) return `${escapeHtml(grade)} / ${max}`;
  return escapeHtml(grade);
}

// ─── Header ─────────────────────────────────────────────────────────────────
function buildHeader(p: any, lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const items: string[] = [];
  const add = (label: string, val?: string) => {
    if (val) items.push(`<span class="hd-item"><span class="hd-label">${label}:</span> ${val}</span>`);
  };
  add(t.passport, escapeHtml(p.passport_number));
  add(t.dob, fmtDOB(p.date_of_birth, lang));
  add(t.nationality, escapeHtml(p.nationality));
  add(t.gender, escapeHtml(p.gender));
  add(t.pob, escapeHtml(p.place_of_birth));
  add(t.phone, escapeHtml(p.phone));
  if (p.email) add(t.email, `<a href="mailto:${escapeHtml(p.email)}">${escapeHtml(p.email)}</a>`);
  if (p.linkedin_url) add(t.linkedin, `<a href="${escapeHtml(p.linkedin_url)}">${escapeHtml(p.linkedin_url)}</a>`);
  add(t.address, escapeHtml(p.address));

  // Distribute across rows of ~2 items for compactness
  const rows: string[] = [];
  for (let i = 0; i < items.length; i += 2) {
    const chunk = items.slice(i, i + 2).join("");
    rows.push(`<div class="row"${i ? ' style="margin-top:3px;"' : ''}>${chunk}</div>`);
  }

  const photo = p.avatar_url
    ? `<img src="${escapeHtml(p.avatar_url)}" alt="${escapeHtml(p.full_name)}" />`
    : `<div class="photo-empty">${escapeHtml(t.photo)}</div>`;

  return `
<div class="header">
  <div class="photo-circle">${photo}</div>
  <div class="header-right">
    <div class="header-name">${escapeHtml(p.full_name || "")}</div>
    <div class="header-details">${rows.join("")}</div>
  </div>
</div>`;
}

function sectionWrap(title: string, body: string): string {
  if (!body.trim()) return "";
  return `
<div class="section">
  <div class="sec-head"><div class="sec-dot"></div><h2>${escapeHtml(title)}</h2></div>
  ${body}
</div>`;
}

// ─── Education ──────────────────────────────────────────────────────────────
function buildEducation(eds: any[], lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const filtered = (eds || []).filter(e => e && (e.degree_title || e.institution || e.field_of_study));
  if (!filtered.length) return "";
  const body = filtered.map(edu => {
    const titleParts = [edu.degree_title, edu.field_of_study].filter(Boolean).map(escapeHtml);
    const title = titleParts.join(" – ");
    const dates = fmtYearRange(edu.start_year, edu.end_year, edu.start_date, edu.end_date, false, lang);
    const inst = [edu.institution, edu.city, edu.country].filter(Boolean).map(escapeHtml).join(", ");

    const metaBits: string[] = [];
    const grade = fmtGrade(edu.final_grade, edu.max_scale, edu.credit_system);
    if (grade) metaBits.push(`<b>${escapeHtml(t.finalGrade)}:</b> ${grade}`);
    if (edu.total_credits) {
      const sys = edu.credit_system ? ` (${escapeHtml(edu.credit_system)})` : "";
      metaBits.push(`<b>${escapeHtml(t.credits)}:</b> ${escapeHtml(String(edu.total_credits))}${sys}`);
    }
    const subjects = Array.isArray(edu.key_subjects)
      ? edu.key_subjects.join(" · ")
      : (edu.key_subjects || "");
    const subjectsLine = subjects
      ? `<b>${escapeHtml(t.coreAreas)}:</b> ${escapeHtml(subjects)}`
      : "";
    const thesis = edu.thesis_title ? `<b>${escapeHtml(t.thesis)}:</b> <i>${escapeHtml(edu.thesis_title)}</i>` : "";
    const descHtml = sanitizeRichHtml(edu.description);
    const descBlock = descHtml ? `<div class="rich-desc">${descHtml}</div>` : "";

    const metaLines = [metaBits.join(" &nbsp;|&nbsp; "), thesis, subjectsLine, descBlock].filter(Boolean).join("<br>");

    return `
<div class="row-entry">
  <div class="row-top">
    <div class="row-title">${title}</div>
    ${dates ? `<div class="row-date">${dates}</div>` : ""}
  </div>
  ${inst ? `<div class="row-inst">${inst}</div>` : ""}
  ${metaLines ? `<div class="row-meta">${metaLines}</div>` : ""}
</div>`;
  }).join("");
  return sectionWrap(t.secEducation, body);
}

// ─── Work ───────────────────────────────────────────────────────────────────
function buildWork(works: any[], lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const filtered = (works || []).filter(w => w && (w.job_title || w.organisation));
  if (!filtered.length) return "";
  const body = filtered.map(w => {
    const dates = fmtYearRange(undefined, undefined, w.start_date, w.end_date, w.is_current, lang);
    const location = [w.city, w.country].filter(Boolean).join(", ") || w.city_country || "";
    const inst = [w.organisation, location].filter(Boolean).map(escapeHtml).join(", ");
    const descHtml = sanitizeRichHtml(w.description);
    return `
<div class="row-entry">
  <div class="row-top">
    <div class="row-title">${escapeHtml(w.job_title || "")}</div>
    ${dates ? `<div class="row-date">${dates}</div>` : ""}
  </div>
  ${inst ? `<div class="row-inst">${inst}</div>` : ""}
  ${descHtml ? `<div class="rich-desc">${descHtml}</div>` : ""}
</div>`;
  }).join("");
  return sectionWrap(t.secWork, body);
}

// ─── Publications ───────────────────────────────────────────────────────────
function buildPublications(pubs: any[], lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const filtered = (pubs || []).filter(p => p && (p.title || p.journal));
  if (!filtered.length) return "";
  const body = filtered.map(p => {
    const meta: string[] = [];
    if (p.journal) meta.push(`<b>${escapeHtml(t.journal)}:</b> ${escapeHtml(p.journal)}`);
    if (p.year) meta.push(`<b>${escapeHtml(t.year)}:</b> ${escapeHtml(String(p.year))}`);
    if (p.doi_url) meta.push(`<a href="${escapeHtml(p.doi_url)}">${escapeHtml(p.doi_url)}</a>`);
    return `
<div class="row-entry">
  <div class="row-top">
    <div class="row-title">${escapeHtml(p.title || "")}</div>
    ${p.year ? `<div class="row-date">${escapeHtml(String(p.year))}</div>` : ""}
  </div>
  ${meta.length ? `<div class="row-meta">${meta.join(" &nbsp;|&nbsp; ")}</div>` : ""}
</div>`;
  }).join("");
  return sectionWrap(t.secPublications, body);
}

// ─── Certifications ─────────────────────────────────────────────────────────
function buildCertifications(certs: any[], lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const filtered = (certs || []).filter(c => c && (c.title || c.institution));
  if (!filtered.length) return "";
  const body = filtered.map(c => {
    const meta: string[] = [];
    if (c.institution) meta.push(`<b>${escapeHtml(t.issuedBy)}:</b> ${escapeHtml(c.institution)}`);
    if (c.date) meta.push(`<b>${escapeHtml(t.date)}:</b> ${escapeHtml(c.date)}`);
    if (c.description) meta.push(escapeHtml(c.description));
    return `
<div class="cert-item">
  <div class="cert-title">${escapeHtml(c.title || "")}</div>
  ${meta.length ? `<div class="cert-meta">${meta.join(" &nbsp;|&nbsp; ")}</div>` : ""}
</div>`;
  }).join("");
  return sectionWrap(t.secCertifications, body);
}

// ─── Languages ──────────────────────────────────────────────────────────────
function buildLanguages(langs: any[], lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const filtered = (langs || []).filter(l => l && l.language_name);
  if (!filtered.length) return "";
  const mothers = filtered.filter(l => l.mother_tongue).map(l => escapeHtml(l.language_name)).join(", ");
  const others = filtered.filter(l => !l.mother_tongue);
  const rows = others.map(l => `
<tr>
  <td class="lang-name">${escapeHtml(l.language_name || "")}</td>
  <td>${escapeHtml(l.listening || "—")}</td>
  <td>${escapeHtml(l.reading   || "—")}</td>
  <td>${escapeHtml(l.writing   || "—")}</td>
  <td>${escapeHtml(l.speaking  || "—")}</td>
</tr>`).join("");

  const table = others.length ? `
<table class="lang-table">
  <thead>
    <tr>
      <th class="lang-name-col">${escapeHtml(t.language)}</th>
      <th>${escapeHtml(t.listening)}</th>
      <th>${escapeHtml(t.reading)}</th>
      <th>${escapeHtml(t.writing)}</th>
      <th>${escapeHtml(t.speaking)}</th>
    </tr>
  </thead>
  <tbody>${rows}</tbody>
</table>
<div class="lang-note">${escapeHtml(t.langNote)}</div>` : "";

  const body = `
${mothers ? `<div class="row-meta" style="margin-bottom:4px;"><b>${escapeHtml(t.motherTongue)}:</b> ${mothers}</div>` : ""}
${table}`;
  return sectionWrap(t.secLanguages, body);
}

// ─── Custom (Skills, etc) ───────────────────────────────────────────────────
function buildCustomSection(section: any, lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const validItems = (section.items || []).filter((it: any) => it && (it.label || (Array.isArray(it.description) ? it.description.length : it.description)));
  if (!validItems.length) return "";
  const groups = validItems.map((item: any, i: number) => {
    const descHtml = sanitizeRichHtml(item.description);
    return `<div class="skill-group"${i ? ' style="margin-top:4px;"' : ''}>
  ${item.label ? `<div class="skill-label">${escapeHtml(item.label)}</div>` : ""}
  ${descHtml ? `<div class="rich-desc">${descHtml}</div>` : ""}
</div>`;
  }).join("");
  return sectionWrap(section.title || t.secSkills, groups);
}

function buildCustomSections(sections: any[], lang?: CVLanguageCode): string {
  if (!sections?.length) return "";
  return sections.map(section => buildCustomSection(section, lang)).filter(Boolean).join("");
}

// ─── Recommendations ────────────────────────────────────────────────────────
function buildRecommendations(recs: any[], lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  const filtered = (recs || []).filter(r => r && (r.name || r.email || r.institution));
  if (!filtered.length) return "";
  const cells = filtered.map(r => {
    const subline = [r.designation, r.department, r.institution].filter(Boolean).map(escapeHtml).join(" · ");
    const contactBits: string[] = [];
    if (r.email) contactBits.push(`✉ <a href="mailto:${escapeHtml(r.email)}">${escapeHtml(r.email)}</a>`);
    if (r.contact) contactBits.push(escapeHtml(r.contact));
    if (r.lor_link) contactBits.push(`<a href="${escapeHtml(r.lor_link)}">LOR</a>`);
    return `
<div class="ref-item">
  <div class="ref-name">${escapeHtml(r.name || "")}</div>
  ${subline ? `${subline}<br>` : ""}
  ${contactBits.join(" &nbsp;|&nbsp; ")}
</div>`;
  }).join("");
  return sectionWrap(t.secRecommendations, `<div class="ref-row">${cells}</div>`);
}

function buildSignature(p: any, lang?: CVLanguageCode): string {
  const t = getLabels(lang);
  if (!p.signature_url && !p.full_name) return "";
  return `
<div class="sig-wrap">
  <div class="sig-box">
    ${p.signature_url ? `<img src="${escapeHtml(p.signature_url)}" alt="${escapeHtml(t.signature)}" />` : ""}
    <div class="sig-label">${escapeHtml(p.full_name || "")}</div>
  </div>
</div>`;
}

// ─── CSS ────────────────────────────────────────────────────────────────────
function buildCSS(opts: CVBuildOptions = {}): string {
  const raw = (opts.headerBgColor || "").trim();
  const accent = /^#?[0-9a-fA-F]{3,8}$/.test(raw.replace("#", ""))
    ? (raw.startsWith("#") ? raw : `#${raw}`)
    : "#003399";
  const density = opts.density || "standard";
  const fontScale = opts.fontSize === "small" ? 0.9
    : opts.fontSize === "large" ? 1.1
    : opts.fontSize === "extra-large" ? 1.2
    : opts.fontSize === "very-large" ? 1.3
    : opts.fontSize === "ultra-large" ? 1.4
    : 1;
  const dens = density === "compact"
    ? { fs: "9.2px",  lh: "1.40", padX: "20px", padY: "12px", entryGap: "5px" }
    : density === "expanded"
    ? { fs: "10.6px", lh: "1.55", padX: "26px", padY: "18px", entryGap: "8px" }
    : { fs: "9.8px",  lh: "1.45", padX: "22px", padY: "14px", entryGap: "6px" };

  return `
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@300;400;600;700&display=swap" rel="stylesheet">
<style>
@page { size: A4 portrait; margin: 0.5cm 0 0 0; }
@page :first { size: A4 portrait; margin: 0 0 0.5cm 0; }
:root { --accent: ${accent}; --accent-light: #ffffff; --font-scale: ${fontScale}; }

*, *::before, *::after {
  margin: 0; padding: 0; box-sizing: border-box;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
}

html, body {
  font-family: 'Calibri', 'Open Sans', Arial, sans-serif;
  font-size: calc(${dens.fs} * var(--font-scale));
  color: #1a1a1a;
  background: #fff;
  line-height: ${dens.lh};
  -webkit-font-smoothing: antialiased;
}

.page {
  width: 100%;
  background: #fff;
  padding: 0 ${dens.padX} ${dens.padY} ${dens.padX};
}

/* HEADER — full-bleed across the page */
.header {
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--accent);
  color: #fff;
  padding: 14px ${dens.padX};
  margin: 0 -${dens.padX} ${dens.padY} -${dens.padX};
}
.photo-circle {
  width: 82px; height: 82px;
  border-radius: 50%;
  border: 2.5px solid #fff;
  overflow: hidden; flex-shrink: 0;
  background: transparent;
  display: flex; align-items: center; justify-content: center;
}
.photo-circle img { width: 100%; height: 100%; object-fit: cover; object-position: center top; display: block; }
.photo-empty { color: #fff; font-size: calc(9px * var(--font-scale)); opacity: 0.85; }
.header-right { flex: 1; }
.header-name {
  font-size: calc(22px * var(--font-scale)); font-weight: 700; letter-spacing: 0.4px;
  color: #fff; margin-bottom: 6px;
}
.header-details { font-size: calc(9px * var(--font-scale)); color: var(--accent-light); line-height: 1.6; opacity: 0.95; }
.header-details .row { display: flex; flex-wrap: wrap; gap: 2px 18px; }
.hd-item { display: inline; }
.hd-label { font-weight: 700; color: #fff; }
.header-details a { color: #fff; text-decoration: underline; }

/* SECTION */
.section { margin-bottom: 9px; page-break-inside: auto; }
.sec-head {
  display: flex; align-items: center; gap: 6px;
  border-bottom: 1.5px solid var(--accent);
  padding-bottom: 2px; margin-bottom: 5px;
  page-break-after: avoid; break-after: avoid;
}
.sec-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--accent); flex-shrink: 0; }
.sec-head h2 {
  font-size: calc(9.5px * var(--font-scale)); font-weight: 700; color: var(--accent);
  letter-spacing: 0.9px; text-transform: uppercase;
}

/* ROW ENTRY */
.row-entry {
  margin-bottom: ${dens.entryGap}; padding-bottom: ${dens.entryGap};
  border-bottom: 1px solid #f0f0f0;
  page-break-inside: avoid; break-inside: avoid;
}
.row-entry:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.row-top { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 1px; gap: 8px; }
.row-title { font-weight: 700; font-size: calc(10px * var(--font-scale)); color: var(--accent); }
.row-date  { font-size: calc(8.8px * var(--font-scale)); color: #555; white-space: nowrap; margin-left: 8px; }
.row-inst  { font-size: calc(9px * var(--font-scale)); color: #333; font-style: italic; margin-bottom: 2px; }
.row-meta  { font-size: calc(9px * var(--font-scale)); color: #444; line-height: 1.5; }
.row-meta b { color: #222; }
.row-meta a { color: var(--accent); text-decoration: none; }
.rich-desc { font-size: calc(9px * var(--font-scale)); color: #444; line-height: 1.5; margin-top: 2px; }
.rich-desc p { margin: 0 0 2px 0; }
.rich-desc p:last-child { margin-bottom: 0; }
.rich-desc ul, .rich-desc ol { margin: 2px 0 2px 16px; padding: 0; }
.rich-desc li { margin: 0 0 1px 0; }
.rich-desc b, .rich-desc strong { color: #222; font-weight: 700; }
.rich-desc i, .rich-desc em { font-style: italic; }
.rich-desc u { text-decoration: underline; }
.rich-desc sub { vertical-align: sub; font-size: calc(7.5px * var(--font-scale)); }
.rich-desc sup { vertical-align: super; font-size: calc(7.5px * var(--font-scale)); }

/* CERT */
.cert-item { margin-bottom: 5px; padding-bottom: 5px; border-bottom: 1px solid #f0f0f0; }
.cert-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.cert-title { font-weight: 700; font-size: calc(9.8px * var(--font-scale)); color: var(--accent); }
.cert-meta  { font-size: calc(9px * var(--font-scale)); color: #444; line-height: 1.5; }
.cert-meta b { color: #222; }

/* LANGUAGE TABLE — strictly L/R/W/S */
.lang-table { width: 100%; border-collapse: collapse; font-size: calc(8.8px * var(--font-scale)); margin-top: 3px; page-break-inside: avoid; }
.lang-table th {
  background: var(--accent); color: #fff;
  padding: 3px 6px; text-align: center; font-size: calc(8.3px * var(--font-scale)); font-weight: 600;
}
.lang-table th.lang-name-col { text-align: left; width: 70px; }
.lang-table td { padding: 3px 6px; text-align: center; border-bottom: 1px solid #e8e8e8; }
.lang-table td.lang-name { text-align: left; font-weight: 700; color: var(--accent); }
.lang-table tr:nth-child(even) td { background: #f5f8ff; }
.lang-note { font-size: calc(7.8px * var(--font-scale)); color: #777; margin-top: 3px; font-style: italic; }

/* SKILLS */
.skill-group { margin-bottom: 4px; }
.skill-label { font-weight: 700; font-size: calc(9px * var(--font-scale)); color: var(--accent); margin-bottom: 1px; }
.skill-text  { font-size: calc(9px * var(--font-scale)); color: #444; line-height: 1.5; }

/* REFS */
.ref-row { display: flex; flex-direction: column; gap: 6px; }
.ref-item { padding-bottom: 5px; border-bottom: 1px solid #f0f0f0; }
.ref-item:last-child { border-bottom: none; padding-bottom: 0; }
.ref-item { font-size: calc(9px * var(--font-scale)); color: #444; line-height: 1.55; }
.ref-name { font-weight: 700; font-size: calc(9.5px * var(--font-scale)); color: var(--accent); }
.ref-item a { color: var(--accent); text-decoration: none; }

/* SIGNATURE */
.sig-wrap { display: flex; justify-content: flex-end; margin-top: 8px; page-break-inside: avoid; }
.sig-box { text-align: center; }
.sig-box img { height: 40px; object-fit: contain; display: block; margin: 0 auto 2px; }
.sig-label { font-size: calc(8px * var(--font-scale)); color: #555; border-top: 1px solid #bbb; padding-top: 2px; font-style: italic; }

/* SCREEN PREVIEW — single page, no extra blank canvas */
@media screen {
  html, body { background: #fff; }
  .page { width: 100%; max-width: 100%; margin: 0; box-shadow: none; }
}
</style>`;
}

// ─── Main ───────────────────────────────────────────────────────────────────
export function buildCVHtml(
  personal: any,
  educations: any[] = [],
  workExperiences: any[] = [],
  languages: any[] = [],
  publications: any[] = [],
  certifications: any[] = [],
  customSections: any[] = [],
  recommendations: any[] = [],
  options: CVBuildOptions = {},
): string {
  const lang: CVLanguageCode = options.language === "de" ? "de" : "en";
  const t = getLabels(lang);
  const order = normalizeSectionOrder(options.sectionOrder, customSections.length);
  const map: Record<string, string> = {
    education:       buildEducation(educations, lang),
    work:            buildWork(workExperiences, lang),
    publications:    buildPublications(publications, lang),
    certifications:  buildCertifications(certifications, lang),
    languages:       buildLanguages(languages, lang),
    recommendations: buildRecommendations(recommendations, lang),
  };
  customSections.forEach((section, idx) => {
    map[`${CUSTOM_SECTION_PREFIX}${idx}`] = buildCustomSection(section, lang);
  });
  const body = order.map(k => map[k] || "").filter(Boolean).join("\n");

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(personal.full_name || t.docTitle)} – ${escapeHtml(t.docTitle)}</title>
${buildCSS(options)}
</head>
<body>
<div class="page">
  ${buildHeader(personal, lang)}
  ${body}
  ${buildSignature(personal, lang)}
</div>
</body>
</html>`;
}



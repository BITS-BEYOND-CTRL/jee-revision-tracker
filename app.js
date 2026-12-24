"use strict";

const STORAGE_KEY = "jee-revision-tracker-v1";
const SNAPSHOT_KEY = "jee-revision-tracker-safety-snapshot-v1";
const EXAM_START = new Date("2027-01-20T00:00:00+05:30");
const SUBJECTS = ["Physics", "Chemistry", "Maths"];
const STATUSES = ["not-started", "in-progress", "revised", "weak"];
const PRIORITIES = ["High", "Medium", "Lower"];
const ERROR_TYPES = ["Concept gap", "Formula recall", "Calculation", "Reading mistake", "Time pressure", "Guesswork"];
const REVISION_INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 };
const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

// Complete JEE Main Paper 1 syllabus structure: Physics 20 units,
// Chemistry 20 units and Mathematics 14 units.
const OFFICIAL_TOPICS = [
  ["Physics",1,"Units and Measurements","Class 11","High","SI units, least count, significant figures, errors, dimensions and dimensional analysis"],
  ["Physics",2,"Kinematics","Class 11","High","Straight-line motion, graphs, vectors, relative velocity, projectile and uniform circular motion"],
  ["Physics",3,"Laws of Motion","Class 11","High","Newton's laws, momentum, impulse, equilibrium, friction and circular-motion dynamics"],
  ["Physics",4,"Work, Energy and Power","Class 11","High","Work, kinetic and potential energy, work-energy theorem, spring energy, vertical circle and collisions"],
  ["Physics",5,"Rotational Motion","Class 11","High","Centre of mass, torque, angular momentum, moment of inertia, axes theorems and rigid-body equilibrium"],
  ["Physics",6,"Gravitation","Class 11","Medium","Gravitation, acceleration due to gravity, Kepler's laws, potential, escape velocity and satellites"],
  ["Physics",7,"Properties of Solids and Liquids","Class 11","High","Elasticity, fluid pressure, Pascal's law, viscosity, Bernoulli's principle, surface tension and heat transfer"],
  ["Physics",8,"Thermodynamics","Class 11","High","Zeroth and first laws, internal energy, isothermal and adiabatic processes, second law and reversibility"],
  ["Physics",9,"Kinetic Theory of Gases","Class 11","Medium","Ideal-gas equation, pressure, RMS speed, degrees of freedom, equipartition, specific heats and mean free path"],
  ["Physics",10,"Oscillations and Waves","Class 11","High","SHM, spring oscillations, pendulum, wave speed, superposition, standing waves, harmonics and beats"],
  ["Physics",11,"Electrostatics","Class 12","High","Coulomb's law, electric field and dipole, Gauss's law, potential, dielectrics and capacitors"],
  ["Physics",12,"Current Electricity","Class 12","High","Drift velocity, Ohm's law, resistance, cells, Kirchhoff's laws, Wheatstone and metre bridges"],
  ["Physics",13,"Magnetic Effects of Current and Magnetism","Class 12","High","Biot-Savart and Ampere laws, forces and torque, galvanometer, magnetic dipole and magnetic materials"],
  ["Physics",14,"Electromagnetic Induction and Alternating Currents","Class 12","High","Faraday and Lenz laws, inductance, AC values, LCR resonance, power, generator and transformer"],
  ["Physics",15,"Electromagnetic Waves","Class 12","Medium","Displacement current, EM-wave properties and the electromagnetic spectrum with applications"],
  ["Physics",16,"Optics","Class 12","High","Mirrors, lenses, prism, instruments, Huygens' principle, interference, diffraction and polarization"],
  ["Physics",17,"Dual Nature of Matter and Radiation","Class 12","High","Photoelectric effect, Einstein's equation, matter waves and de Broglie relation"],
  ["Physics",18,"Atoms and Nuclei","Class 12","High","Rutherford and Bohr models, hydrogen spectrum, nucleus, mass defect, binding energy, fission and fusion"],
  ["Physics",19,"Electronic Devices","Class 12","High","Semiconductor diodes, rectifier, LED, photodiode, solar cell, Zener diode and logic gates"],
  ["Physics",20,"Experimental Skills","Practical","Medium","Vernier and screw gauge, pendulum, elasticity, fluids, sound, calorimetry, electrical and optical experiments"],

  ["Chemistry",1,"Some Basic Concepts in Chemistry","Physical Chemistry","High","Mole concept, molar mass, percentage composition, empirical and molecular formulae, stoichiometry"],
  ["Chemistry",2,"Atomic Structure","Physical Chemistry","High","Photoelectric effect, hydrogen spectrum, Bohr model, dual nature, uncertainty, orbitals and electronic configuration"],
  ["Chemistry",3,"Chemical Bonding and Molecular Structure","Physical Chemistry","High","Ionic and covalent bonding, VSEPR, valence bond and molecular orbital theory, dipole moment and hydrogen bonding"],
  ["Chemistry",4,"Chemical Thermodynamics","Physical Chemistry","High","First law, enthalpy and Hess's law, bond and reaction enthalpies, entropy, Gibbs energy and spontaneity"],
  ["Chemistry",5,"Solutions","Physical Chemistry","High","Concentration terms, Raoult's law, ideal and non-ideal solutions, colligative properties and van't Hoff factor"],
  ["Chemistry",6,"Equilibrium","Physical Chemistry","High","Chemical equilibrium, Kp and Kc, Le Chatelier, acids and bases, pH, buffers, hydrolysis and solubility product"],
  ["Chemistry",7,"Redox Reactions and Electrochemistry","Physical Chemistry","High","Oxidation number, conductance, Kohlrausch's law, cells, electrode potential, Nernst equation and batteries"],
  ["Chemistry",8,"Chemical Kinetics","Physical Chemistry","High","Rate law, order and molecularity, zero and first-order reactions, half-life, Arrhenius equation and collision theory"],
  ["Chemistry",9,"Classification of Elements and Periodicity in Properties","Inorganic Chemistry","High","Periodic table, s/p/d/f blocks, radii, ionization enthalpy, electron gain enthalpy, valence and reactivity trends"],
  ["Chemistry",10,"p-Block Elements","Inorganic Chemistry","High","Groups 13-18: configurations, physical and chemical trends, and unique behaviour of first elements"],
  ["Chemistry",11,"d- and f-Block Elements","Inorganic Chemistry","High","Transition elements and trends, K2Cr2O7 and KMnO4, lanthanoids, lanthanoid contraction and actinoids"],
  ["Chemistry",12,"Coordination Compounds","Inorganic Chemistry","High","Werner's theory, ligands, IUPAC names, isomerism, valence bond and crystal field theory, colour and magnetism"],
  ["Chemistry",13,"Purification and Characterisation of Organic Compounds","Organic Chemistry","Medium","Crystallization, distillation, chromatography, element detection and estimation, empirical and molecular formulae"],
  ["Chemistry",14,"Some Basic Principles of Organic Chemistry","Organic Chemistry","High","Hybridization, functional groups, isomerism, IUPAC names, intermediates, electronic effects and reaction types"],
  ["Chemistry",15,"Hydrocarbons","Organic Chemistry","High","Alkanes, alkenes, alkynes and benzene: preparation, properties, mechanisms and electrophilic substitution"],
  ["Chemistry",16,"Organic Compounds Containing Halogens","Organic Chemistry","High","Haloalkanes and haloarenes: C-X bond, substitution mechanisms, preparation, reactions, uses and environmental effects"],
  ["Chemistry",17,"Organic Compounds Containing Oxygen","Organic Chemistry","High","Alcohols, phenols, ethers, aldehydes, ketones and carboxylic acids: reactions, mechanisms and distinguishing tests"],
  ["Chemistry",18,"Organic Compounds Containing Nitrogen","Organic Chemistry","High","Amines: classification, structure, basicity and identification; diazonium salts and synthetic importance"],
  ["Chemistry",19,"Biomolecules","Organic Chemistry","Medium","Carbohydrates, glucose and fructose, amino acids and proteins, vitamins, nucleic acids and hormones"],
  ["Chemistry",20,"Principles Related to Practical Chemistry","Practical","Medium","Functional-group and salt tests, preparations, titrimetry, enthalpy experiments, sols and reaction kinetics"],

  ["Maths",1,"Sets, Relations and Functions","Algebra","High","Sets and operations, power set, relations and equivalence relations, one-one/onto and composite functions"],
  ["Maths",2,"Complex Numbers and Quadratic Equations","Algebra","High","Argand plane, algebra, modulus and argument; quadratic roots, coefficients, nature and formation of equations"],
  ["Maths",3,"Matrices and Determinants","Algebra","High","Matrix algebra and types, determinants, area, adjoint and inverse, consistency and linear equations"],
  ["Maths",4,"Permutations and Combinations","Algebra","High","Fundamental counting principle, P(n,r), C(n,r) and applications"],
  ["Maths",5,"Binomial Theorem and Its Simple Applications","Algebra","High","Positive integral index, general term, middle term and applications"],
  ["Maths",6,"Sequence and Series","Algebra","High","Arithmetic and geometric progressions, inserted means and AM-GM relation"],
  ["Maths",7,"Limit, Continuity and Differentiability","Calculus","High","Functions and graphs, limits, continuity, derivatives, rate of change, monotonicity, maxima and minima"],
  ["Maths",8,"Integral Calculus","Calculus","High","Antiderivatives, substitution, parts and partial fractions, definite integrals, fundamental theorem and areas"],
  ["Maths",9,"Differential Equations","Calculus","High","Order and degree, separation of variables, homogeneous and linear differential equations"],
  ["Maths",10,"Co-ordinate Geometry","Geometry","High","Straight lines, triangle centres, circles, parabola, ellipse and hyperbola"],
  ["Maths",11,"Three-Dimensional Geometry","Geometry","High","Coordinates and distance, direction ratios/cosines, line equations, skew lines and shortest distance"],
  ["Maths",12,"Vector Algebra","Geometry","High","Vectors and scalars, addition, components, scalar product and vector product"],
  ["Maths",13,"Statistics and Probability","Statistics & Trigonometry","High","Mean, median, mode, variance and standard deviation; probability theorems, Bayes' theorem and distributions"],
  ["Maths",14,"Trigonometry","Statistics & Trigonometry","High","Trigonometric identities and functions, inverse trigonometric functions and properties"]
];

const LEGACY_NAME_MAP = {
  "units, dimensions and errors": "Units and Measurements",
  "kinematics and projectile motion": "Kinematics",
  "laws of motion and friction": "Laws of Motion",
  "rotational mechanics": "Rotational Motion",
  "thermodynamics": null,
  "electrostatics and capacitors": "Electrostatics",
  "magnetism and electromagnetic induction": "Magnetic Effects of Current and Magnetism",
  "modern physics": "Dual Nature of Matter and Radiation",
  "mole concept and stoichiometry": "Some Basic Concepts in Chemistry",
  "chemical bonding": "Chemical Bonding and Molecular Structure",
  "chemical and ionic equilibrium": "Equilibrium",
  "electrochemistry": "Redox Reactions and Electrochemistry",
  "organic chemistry: goc and isomerism": "Some Basic Principles of Organic Chemistry",
  "hydrocarbons and haloalkanes": "Hydrocarbons",
  "alcohols, phenols and ethers": "Organic Compounds Containing Oxygen",
  "aldehydes, ketones and carboxylic acids": "Organic Compounds Containing Oxygen",
  "quadratic equations": "Complex Numbers and Quadratic Equations",
  "sequences and series": "Sequence and Series",
  "limits, continuity and differentiability": "Limit, Continuity and Differentiability",
  "application of derivatives": "Limit, Continuity and Differentiability",
  "definite and indefinite integration": "Integral Calculus",
  "coordinate geometry": "Co-ordinate Geometry",
  "vector algebra and 3d geometry": "Vector Algebra",
  "probability": "Statistics and Probability"
};

const $ = (selector) => document.querySelector(selector);
const topicList = $("#topicList");
const template = $("#topicTemplate");

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
function cleanText(value, maxLength) {
  return typeof value === "string" ? value.replace(/[\u0000-\u001F\u007F]/g, " ").trim().slice(0, maxLength) : "";
}
function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.min(max, Math.max(min, number)) : fallback;
}
function validDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));
}
function todayKey() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function formatDate(value) {
  if (!validDate(value)) return "Not revised yet";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${value}T00:00:00`));
}
function officialTopic([subject, unit, name, group, priority, subtopics]) {
  return {
    id: `official-${subject.toLowerCase()}-${unit}`,
    subject, unit, name, group, priority, subtopics,
    official: true,
    status: "not-started",
    confidence: 3,
    revisions: 0,
    lastRevised: null,
    pyqs: 0,
    notes: "",
    checks: { theory: false, formulas: false, pyqs: false, test: false }
  };
}
function defaultState() {
  return {
    schemaVersion: 3,
    topics: OFFICIAL_TOPICS.map(officialTopic),
    mocks: [],
    sessions: [],
    errors: [],
    targetScore: 220,
    theme: "light",
    animations: true,
    scene: "rainy",
    pinSalt: "",
    pinHash: ""
  };
}
function sanitizeTopic(topic) {
  if (!topic || typeof topic !== "object") return null;
  const subject = SUBJECTS.includes(topic.subject) ? topic.subject : null;
  const name = cleanText(topic.name, 120);
  if (!subject || !name) return null;
  const checks = topic.checks && typeof topic.checks === "object" ? topic.checks : {};
  return {
    id: cleanText(topic.id, 100) || makeId(),
    subject,
    unit: topic.unit === null || topic.unit === undefined ? null : Math.round(clampNumber(topic.unit, 1, 30, 1)),
    name,
    group: cleanText(topic.group, 50) || "Custom",
    priority: PRIORITIES.includes(topic.priority) ? topic.priority : "Medium",
    subtopics: cleanText(topic.subtopics, 500),
    official: topic.official === true,
    status: STATUSES.includes(topic.status) ? topic.status : "not-started",
    confidence: Math.round(clampNumber(topic.confidence, 1, 5, 3)),
    revisions: Math.round(clampNumber(topic.revisions, 0, 10000, 0)),
    lastRevised: validDate(topic.lastRevised) ? topic.lastRevised : null,
    pyqs: Math.round(clampNumber(topic.pyqs, 0, 10000, 0)),
    notes: cleanText(topic.notes, 500),
    checks: {
      theory: checks.theory === true,
      formulas: checks.formulas === true,
      pyqs: checks.pyqs === true,
      test: checks.test === true
    }
  };
}
function sanitizeState(input) {
  if (!input || typeof input !== "object" || !Array.isArray(input.topics) || !Array.isArray(input.mocks)) return null;
  const topics = input.topics.slice(0, 500).map(sanitizeTopic).filter(Boolean);
  const mocks = input.mocks.slice(0, 500).map((mock) => {
    if (!mock || typeof mock !== "object" || !validDate(mock.date)) return null;
    const physics = Math.round(clampNumber(mock.physics, -25, 100, 0));
    const chemistry = Math.round(clampNumber(mock.chemistry, -25, 100, 0));
    const maths = Math.round(clampNumber(mock.maths, -25, 100, 0));
    return { id: cleanText(mock.id, 100) || makeId(), date: mock.date, physics, chemistry, maths,
      total: physics + chemistry + maths, notes: cleanText(mock.notes, 160) };
  }).filter(Boolean);
  const sessions = Array.isArray(input.sessions) ? input.sessions.slice(0, 2000).map((session) => {
    if (!session || typeof session !== "object" || !validDate(session.date)) return null;
    return { id: cleanText(session.id, 100) || makeId(), date: session.date,
      minutes: Math.round(clampNumber(session.minutes, 1, 1440, 1)) };
  }).filter(Boolean) : [];
  const errors = Array.isArray(input.errors) ? input.errors.slice(0, 1000).map((error) => {
    if (!error || typeof error !== "object") return null;
    const text = cleanText(error.text, 180);
    if (!text) return null;
    return { id: cleanText(error.id, 100) || makeId(),
      subject: SUBJECTS.includes(error.subject) ? error.subject : "Physics",
      type: ERROR_TYPES.includes(error.type) ? error.type : "Concept gap",
      text, date: validDate(error.date) ? error.date : todayKey(), resolved: error.resolved === true };
  }).filter(Boolean) : [];
  return {
    schemaVersion: 3,
    topics, mocks, sessions, errors,
    targetScore: Math.round(clampNumber(input.targetScore, 0, 300, 220)),
    theme: input.theme === "dark" ? "dark" : "light",
    animations: input.animations !== false,
    scene: ["rainy", "sakura", "sunset", "forest"].includes(input.scene) ? input.scene : "rainy",
    pinSalt: /^[A-Za-z0-9+/=]{8,128}$/.test(input.pinSalt || "") ? input.pinSalt : "",
    pinHash: /^[a-f0-9]{64}$/.test(input.pinHash || "") ? input.pinHash : ""
  };
}
function mergeOfficialTopics(savedState) {
  const official = OFFICIAL_TOPICS.map(officialTopic);
  const byOfficialId = new Map(official.map((topic) => [topic.id, topic]));
  const bySubjectName = new Map(official.map((topic) => [`${topic.subject}|${topic.name.toLowerCase()}`, topic]));
  const custom = [];

  for (const saved of savedState.topics) {
    let target = byOfficialId.get(saved.id) || bySubjectName.get(`${saved.subject}|${saved.name.toLowerCase()}`);
    if (!target) {
      const mappedName = LEGACY_NAME_MAP[saved.name.toLowerCase()];
      if (saved.name.toLowerCase() === "thermodynamics") {
        target = bySubjectName.get(`${saved.subject}|${saved.subject === "Chemistry" ? "chemical thermodynamics" : "thermodynamics"}`);
      } else if (mappedName) {
        target = bySubjectName.get(`${saved.subject}|${mappedName.toLowerCase()}`);
      }
    }
    if (target) {
      // Preserve the student's progress while refreshing official syllabus text.
      Object.assign(target, {
        status: saved.status,
        confidence: saved.confidence,
        revisions: Math.max(target.revisions, saved.revisions),
        lastRevised: saved.lastRevised || target.lastRevised,
        pyqs: Math.max(target.pyqs, saved.pyqs),
        notes: saved.notes || target.notes,
        checks: {
          theory: target.checks.theory || saved.checks.theory,
          formulas: target.checks.formulas || saved.checks.formulas,
          pyqs: target.checks.pyqs || saved.checks.pyqs,
          test: target.checks.test || saved.checks.test
        }
      });
    } else if (!saved.official) {
      custom.push(saved);
    }
  }
  savedState.topics = [...official, ...custom.slice(0, 200)];
  return savedState;
}
function loadState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    const clean = sanitizeState(parsed);
    if (clean) return mergeOfficialTopics(clean);
  } catch {
    // A damaged local copy falls back to a fresh complete syllabus.
  }
  return defaultState();
}
let state = loadState();
function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    $("#securityStatus").textContent = "Browser storage is full or blocked. Export a backup now so you do not lose progress.";
  }
}

function nextRevisionDate(topic) {
  if (!validDate(topic.lastRevised)) return null;
  const date = new Date(`${topic.lastRevised}T00:00:00`);
  date.setDate(date.getDate() + (REVISION_INTERVALS[topic.confidence] || 4));
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}
function isDue(topic) {
  const due = nextRevisionDate(topic);
  return Boolean(due && due <= todayKey());
}
function isWeak(topic) {
  return topic.status === "weak" || (topic.status === "revised" && topic.confidence <= 2);
}
function minutesLabel(minutes) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}
function studyMinutesOn(dateKey) {
  return state.sessions.filter((s) => s.date === dateKey).reduce((sum, s) => sum + s.minutes, 0);
}
function studyStreak() {
  const dates = new Set(state.sessions.map((s) => s.date));
  const cursor = new Date(`${todayKey()}T00:00:00`);
  if (!dates.has(todayKey())) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (true) {
    const local = new Date(cursor.getTime() - cursor.getTimezoneOffset() * 60000);
    if (!dates.has(local.toISOString().slice(0, 10))) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
function topicScore(topic) {
  const statusScore = { "not-started": 0, "in-progress": 35, "weak": 30, "revised": 75 }[topic.status] || 0;
  const checkScore = Object.values(topic.checks).filter(Boolean).length * 4;
  const confidenceScore = topic.status === "not-started" ? 0 : (topic.confidence - 1) * 2;
  const revisionScore = Math.min(5, topic.revisions);
  return Math.min(100, statusScore + checkScore + confidenceScore + revisionScore);
}
function readinessScore() {
  const official = state.topics.filter((t) => t.official);
  const syllabus = official.length ? official.reduce((sum, t) => sum + topicScore(t), 0) / official.length : 0;
  if (!state.mocks.length) return Math.round(syllabus);
  const mockAverage = state.mocks.reduce((sum, m) => sum + m.total, 0) / state.mocks.length;
  const mockScore = Math.max(0, Math.min(100, (mockAverage / 300) * 100));
  return Math.round((syllabus * 0.75) + (mockScore * 0.25));
}
function renderCountdown() {
  $("#daysLeft").textContent = Math.max(0, Math.ceil((EXAM_START - new Date()) / 86400000));
}
function renderStats() {
  const official = state.topics.filter((t) => t.official);
  const complete = official.filter((t) => t.status === "revised").length;
  const percent = official.length ? Math.round((complete / official.length) * 100) : 0;
  $("#readinessScore").textContent = `${readinessScore()}%`;
  $("#overallProgress").textContent = `${percent}%`;
  $("#completedCount").textContent = `${complete}/${official.length}`;
  $("#weakCount").textContent = state.topics.filter(isWeak).length;
  $("#dueCount").textContent = state.topics.filter(isDue).length;
  $("#studyToday").textContent = minutesLabel(studyMinutesOn(todayKey()));
  $("#pyqCount").textContent = state.topics.reduce((sum, t) => sum + t.pyqs, 0);
  $("#openErrors").textContent = state.errors.filter((e) => !e.resolved).length;
  $("#progressBar").style.width = `${percent}%`;
  $("#mockAverage").textContent = state.mocks.length
    ? `${Math.round(state.mocks.reduce((sum, m) => sum + m.total, 0) / state.mocks.length)}/300`
    : "—";
  $("#targetScore").value = state.targetScore;
  const latest = [...state.mocks].sort((a, b) => b.date.localeCompare(a.date))[0];
  $("#targetSummary").textContent = latest
    ? (latest.total >= state.targetScore
      ? `Latest mock ${latest.total}/300 — target reached. Raise the target or protect consistency.`
      : `Latest mock ${latest.total}/300 — ${state.targetScore - latest.total} marks below your target.`)
    : "Add a mock score to see the gap to your target.";
}
function filteredTopics() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const subject = $("#subjectFilter").value;
  const group = $("#groupFilter").value;
  const status = $("#statusFilter").value;
  const sort = $("#sortSelect").value;
  const priorityRank = { High: 0, Medium: 1, Lower: 2 };
  const subjectRank = { Physics: 0, Chemistry: 1, Maths: 2 };
  const topics = state.topics.filter((topic) => {
    const haystack = `${topic.subject} unit ${topic.unit || ""} ${topic.name} ${topic.group} ${topic.subtopics} ${topic.notes}`.toLowerCase();
    return (!query || haystack.includes(query))
      && (subject === "All" || topic.subject === subject)
      && (group === "All" || topic.group === group)
      && (status === "All" || (status === "weak" ? isWeak(topic) : status === "due" ? isDue(topic) : topic.status === status));
  });
  topics.sort((a, b) => {
    if (sort === "priority") return priorityRank[a.priority] - priorityRank[b.priority] || subjectRank[a.subject] - subjectRank[b.subject] || (a.unit || 99) - (b.unit || 99);
    if (sort === "due") return (nextRevisionDate(a) || "9999-12-31").localeCompare(nextRevisionDate(b) || "9999-12-31");
    if (sort === "confidence") return a.confidence - b.confidence || a.name.localeCompare(b.name);
    if (sort === "name") return a.name.localeCompare(b.name);
    return subjectRank[a.subject] - subjectRank[b.subject] || (a.unit || 99) - (b.unit || 99) || a.name.localeCompare(b.name);
  });
  return topics;
}
function renderTopics() {
  topicList.replaceChildren();
  const topics = filteredTopics();
  $("#emptyTopics").hidden = topics.length > 0;
  $("#topicCountText").textContent = `Showing ${topics.length} of ${state.topics.length} topics (${state.topics.filter((t) => t.official).length} official syllabus units).`;
  topics.forEach((topic, index) => {
    const node = template.content.firstElementChild.cloneNode(true);
    node.style.animationDelay = `${Math.min(index, 18) * 35}ms`;
    node.dataset.subject = topic.subject;
    node.querySelector(".subject-badge").textContent = topic.subject;
    const priority = node.querySelector(".priority-badge");
    priority.textContent = `${topic.priority} priority`;
    priority.dataset.priority = topic.priority;
    node.querySelector(".unit-label").textContent = topic.official ? `Unit ${topic.unit} · ${topic.group}` : `Custom topic · ${topic.group}`;
    node.querySelector(".topic-name").textContent = topic.name;
    node.querySelector(".subtopics").textContent = topic.subtopics || "Your custom revision topic.";

    const deleteButton = node.querySelector(".delete-topic");
    deleteButton.hidden = topic.official;
    deleteButton.addEventListener("click", () => {
      if (!confirm(`Delete custom topic “${topic.name}”?`)) return;
      state.topics = state.topics.filter((item) => item.id !== topic.id);
      saveState(); render();
    });

    for (const key of ["theory", "formulas", "pyqs", "test"]) {
      const checkbox = node.querySelector(`.check-${key}`);
      checkbox.checked = topic.checks[key];
      checkbox.addEventListener("change", () => {
        topic.checks[key] = checkbox.checked;
        if (Object.values(topic.checks).every(Boolean) && topic.status === "not-started") topic.status = "in-progress";
        saveState(); renderStats(); renderFocus();
      });
    }
    const status = node.querySelector(".topic-status");
    status.value = topic.status;
    status.addEventListener("change", () => { topic.status = status.value; saveState(); render(); });

    const confidence = node.querySelector(".topic-confidence");
    const confidenceValue = node.querySelector(".confidence-value");
    confidence.value = topic.confidence;
    confidenceValue.textContent = `${topic.confidence}/5`;
    confidence.addEventListener("input", () => {
      topic.confidence = Number(confidence.value);
      confidenceValue.textContent = `${topic.confidence}/5`;
      saveState(); renderStats(); renderWeakAreas(); renderFocus();
    });
    confidence.addEventListener("change", renderTopics);

    const pyqs = node.querySelector(".topic-pyqs");
    pyqs.value = topic.pyqs;
    pyqs.addEventListener("change", () => {
      topic.pyqs = Math.round(clampNumber(pyqs.value, 0, 10000, 0));
      if (topic.pyqs > 0) topic.checks.pyqs = true;
      saveState(); render();
    });
    const notes = node.querySelector(".topic-notes");
    notes.value = topic.notes;
    notes.addEventListener("change", () => { topic.notes = cleanText(notes.value, 500); saveState(); });

    node.querySelector(".revision-count").textContent = `${topic.revisions} revision${topic.revisions === 1 ? "" : "s"} · readiness ${topicScore(topic)}%`;
    node.querySelector(".last-revised").textContent = `Last: ${formatDate(topic.lastRevised)}`;
    const nextRevision = node.querySelector(".next-revision");
    const dueDate = nextRevisionDate(topic);
    nextRevision.textContent = dueDate ? `${isDue(topic) ? "Due now" : "Next revision"}: ${formatDate(dueDate)}` : "Next revision: after your first revision";
    nextRevision.classList.toggle("due", isDue(topic));

    node.querySelector(".revise-button").addEventListener("click", (event) => {
      celebrate(event.currentTarget);
      topic.revisions += 1;
      topic.lastRevised = todayKey();
      if (topic.status !== "weak") topic.status = "revised";
      saveState(); render();
    });
    topicList.append(node);
  });
  observeReveals(topicList.querySelectorAll(".topic"));
}
function focusReason(topic) {
  if (isDue(topic)) return `Revision due ${formatDate(nextRevisionDate(topic))} · confidence ${topic.confidence}/5`;
  if (topic.status === "weak") return `Marked weak · confidence ${topic.confidence}/5`;
  if (topic.status === "in-progress") return `Already started · confidence ${topic.confidence}/5`;
  if (topic.status === "not-started") return `${topic.priority} suggested priority · not started`;
  return `Confidence ${topic.confidence}/5`;
}
function renderFocus() {
  const priorityRank = { High: 0, Medium: 1, Lower: 2 };
  const rank = (topic) => isDue(topic) ? 0 : topic.status === "weak" ? 1 : topic.status === "in-progress" ? 2 : topic.status === "not-started" ? 3 : 4;
  const focus = [...state.topics].filter((t) => rank(t) < 4)
    .sort((a, b) => rank(a) - rank(b) || priorityRank[a.priority] - priorityRank[b.priority] || a.confidence - b.confidence || a.name.localeCompare(b.name))
    .slice(0, 8);
  const list = $("#focusList");
  list.replaceChildren();
  $("#emptyFocus").hidden = focus.length > 0;
  focus.forEach((topic, index) => {
    const item = document.createElement("li");
    item.style.animationDelay = `${index * 70}ms`;
    const title = document.createElement("strong");
    title.textContent = topic.name;
    const reason = document.createElement("span");
    reason.className = "focus-reason";
    reason.textContent = `${topic.subject} · ${focusReason(topic)}`;
    item.append(title, reason);
    list.append(item);
  });
  const daysLeft = Math.max(1, Math.ceil((EXAM_START - new Date()) / 86400000));
  const unfinished = state.topics.filter((t) => t.official && t.status !== "revised").length;
  const perDay = unfinished ? Math.max(1, Math.ceil(unfinished / daysLeft)) : 0;
  $("#dailyPlanText").textContent = unfinished
    ? `${unfinished} official units are not marked revised and Session 1 starts in ${daysLeft} days. Aim for about ${perDay} unit${perDay === 1 ? "" : "s"} per day, while clearing due revisions and weak areas first.`
    : "Every official unit is marked revised. Now protect the score with spaced revision, PYQs and mocks.";

  const subjectProgress = $("#subjectProgress");
  subjectProgress.replaceChildren();
  for (const subject of SUBJECTS) {
    const topics = state.topics.filter((t) => t.official && t.subject === subject);
    const revised = topics.filter((t) => t.status === "revised").length;
    const percent = topics.length ? Math.round((revised / topics.length) * 100) : 0;
    const row = document.createElement("div"); row.className = "subject-row";
    const label = document.createElement("span"); label.textContent = subject;
    const track = document.createElement("div"); track.className = "progress-track";
    const bar = document.createElement("span"); bar.style.width = `${percent}%`; track.append(bar);
    const value = document.createElement("span"); value.textContent = `${revised}/${topics.length}`;
    row.append(label, track, value);
    subjectProgress.append(row);
  }

  const upcoming = state.topics.map((topic) => ({ topic, due: nextRevisionDate(topic) }))
    .filter(({ due }) => due && due > todayKey())
    .sort((a, b) => a.due.localeCompare(b.due)).slice(0, 10);
  const upcomingList = $("#upcomingList");
  upcomingList.replaceChildren();
  $("#emptyUpcoming").hidden = upcoming.length > 0;
  for (const { topic, due } of upcoming) {
    const item = document.createElement("li");
    item.textContent = `${formatDate(due)} — ${topic.name} (${topic.subject})`;
    upcomingList.append(item);
  }
}
function renderWeakAreas() {
  const weak = state.topics.filter(isWeak).sort((a, b) => a.confidence - b.confidence || a.name.localeCompare(b.name));
  const list = $("#weakList");
  list.replaceChildren();
  $("#emptyWeak").hidden = weak.length > 0;
  for (const topic of weak.slice(0, 20)) {
    const item = document.createElement("li");
    const title = document.createElement("strong"); title.textContent = topic.name;
    item.append(title, document.createTextNode(` — ${topic.subject}, confidence ${topic.confidence}/5`));
    list.append(item);
  }
  if (weak.length > 20) {
    const item = document.createElement("li");
    item.textContent = `Plus ${weak.length - 20} more weak areas in the checklist filter.`;
    list.append(item);
  }
}
function renderErrors() {
  const list = $("#errorList");
  list.replaceChildren();
  const errors = [...state.errors].sort((a, b) => Number(a.resolved) - Number(b.resolved) || b.date.localeCompare(a.date));
  $("#emptyErrors").hidden = errors.length > 0;
  for (const error of errors.slice(0, 30)) {
    const item = document.createElement("li");
    item.className = error.resolved ? "resolved" : "";
    const text = document.createElement("span");
    text.textContent = `${error.subject} · ${error.type}: ${error.text}`;
    const button = document.createElement("button");
    button.className = "button small";
    button.type = "button";
    button.textContent = error.resolved ? "Reopen" : "Fixed";
    button.addEventListener("click", () => { error.resolved = !error.resolved; saveState(); render(); });
    item.append(text, button);
    list.append(item);
  }
}
function renderMocks() {
  const list = $("#mockList");
  list.replaceChildren();
  const mocks = [...state.mocks].sort((a, b) => b.date.localeCompare(a.date));
  $("#emptyMocks").hidden = mocks.length > 0;
  for (const mock of mocks) {
    const item = document.createElement("article"); item.className = "mock-item";
    const header = document.createElement("header");
    const date = document.createElement("strong"); date.textContent = formatDate(mock.date);
    const total = document.createElement("span"); total.className = "mock-total"; total.textContent = `${mock.total}/300`;
    header.append(date, total);
    const scores = document.createElement("p");
    scores.textContent = `Physics ${mock.physics} · Chemistry ${mock.chemistry} · Maths ${mock.maths}`;
    item.append(header, scores);
    if (mock.notes) { const notes = document.createElement("p"); notes.textContent = mock.notes; item.append(notes); }
    const actions = document.createElement("p");
    const deleteButton = document.createElement("button");
    deleteButton.className = "button danger"; deleteButton.type = "button"; deleteButton.textContent = "Delete";
    deleteButton.addEventListener("click", () => {
      if (!confirm("Delete this mock score?")) return;
      state.mocks = state.mocks.filter((entry) => entry.id !== mock.id);
      saveState(); render();
    });
    actions.append(deleteButton); item.append(actions); list.append(item);
  }
  renderMockAnalysis();
  renderMockTrend();
}
function renderMockAnalysis() {
  const container = $("#mockAnalysis");
  container.replaceChildren();
  if (!state.mocks.length) return;
  const averages = SUBJECTS.map((subject) => {
    const key = subject.toLowerCase();
    return { subject, average: Math.round(state.mocks.reduce((sum, m) => sum + m[key], 0) / state.mocks.length) };
  });
  const weakest = [...averages].sort((a, b) => a.average - b.average)[0];
  const strongest = [...averages].sort((a, b) => b.average - a.average)[0];
  const cards = [
    ...averages.map(({ subject, average }) => [`${subject} average`, `${average}/100`]),
    ["Strongest subject", strongest.subject],
    ["Needs most work", weakest.subject],
    ["Best total", `${Math.max(...state.mocks.map((m) => m.total))}/300`]
  ];
  for (const [label, value] of cards) {
    const card = document.createElement("div"); card.className = "analysis-card";
    const small = document.createElement("small"); small.textContent = label;
    const strong = document.createElement("strong"); strong.textContent = value;
    card.append(small, strong); container.append(card);
  }
}
function renderMockTrend() {
  const container = $("#mockTrend");
  container.replaceChildren();
  const mocks = [...state.mocks].sort((a, b) => a.date.localeCompare(b.date));
  if (!mocks.length) return;
  const latest = mocks[mocks.length - 1];
  const previous = mocks[mocks.length - 2];
  const summary = document.createElement("p"); summary.className = "trend-summary";
  summary.textContent = previous
    ? `Latest ${latest.total}/300 (${latest.total - previous.total >= 0 ? "+" : ""}${latest.total - previous.total} from your previous mock).`
    : `First mock saved: ${latest.total}/300. Add another to see your trend.`;
  const bars = document.createElement("div"); bars.className = "trend-bars";
  for (const mock of mocks.slice(-8)) {
    const wrap = document.createElement("div"); wrap.className = "trend-bar-wrap";
    wrap.title = `${formatDate(mock.date)}: ${mock.total}/300`;
    const value = document.createElement("span"); value.className = "trend-value"; value.textContent = mock.total;
    const bar = document.createElement("div"); bar.className = "trend-bar";
    bar.style.height = `${Math.max(8, Math.round((Math.max(0, mock.total) / 300) * 96))}px`;
    const date = document.createElement("span"); date.className = "trend-date";
    date.textContent = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(`${mock.date}T00:00:00`));
    wrap.append(value, bar, date); bars.append(wrap);
  }
  container.append(summary, bars);
}
function renderTimerSummary() {
  const total = state.sessions.reduce((sum, s) => sum + s.minutes, 0);
  $("#timerSummary").textContent = state.sessions.length
    ? `${minutesLabel(studyMinutesOn(todayKey()))} today · ${minutesLabel(total)} total · ${studyStreak()}-day study streak`
    : "No study sessions saved yet. Finish or save a session and it will count here.";
}
function applyTheme() {
  document.documentElement.dataset.theme = state.theme === "dark" ? "dark" : "light";
  $("#themeToggle").textContent = state.theme === "dark" ? "Light mode" : "Dark mode";
  $("#pinButton").textContent = state.pinHash ? "Change or remove PIN" : "Set PIN lock";
  $("#lockButton").hidden = !state.pinHash;
  document.documentElement.classList.toggle("animations-off", state.animations === false);
  const animationToggle = $("#animationToggle");
  animationToggle.textContent = state.animations === false ? "Animations off" : "Animations on";
  animationToggle.setAttribute("aria-pressed", String(state.animations !== false));
}
function render() {
  renderCountdown(); renderStats(); renderTopics(); renderMocks();
  renderWeakAreas(); renderErrors(); renderFocus(); renderTimerSummary(); applyTheme();
}

for (const selector of ["#searchInput", "#subjectFilter", "#groupFilter", "#statusFilter", "#sortSelect"]) {
  $(selector).addEventListener("input", renderTopics);
}
$("#topicForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const name = cleanText($("#newTopicName").value, 100);
  if (!name) return;
  state.topics.push({
    id: makeId(), subject: $("#newTopicSubject").value, unit: null, name,
    group: "Custom", priority: "Medium", subtopics: "Your custom revision topic.", official: false,
    status: "not-started", confidence: 3, revisions: 0, lastRevised: null, pyqs: 0, notes: "",
    checks: { theory: false, formulas: false, pyqs: false, test: false }
  });
  event.target.reset(); saveState(); render();
});
$("#targetScore").addEventListener("change", (event) => {
  state.targetScore = Math.round(clampNumber(event.target.value, 0, 300, 220));
  saveState(); renderStats();
});
$("#mockDate").value = todayKey();
$("#mockForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const physics = Math.round(clampNumber($("#physicsScore").value, -25, 100, 0));
  const chemistry = Math.round(clampNumber($("#chemistryScore").value, -25, 100, 0));
  const maths = Math.round(clampNumber($("#mathsScore").value, -25, 100, 0));
  state.mocks.push({ id: makeId(), date: $("#mockDate").value, physics, chemistry, maths,
    total: physics + chemistry + maths, notes: cleanText($("#mockNotes").value, 160) });
  event.target.reset(); $("#mockDate").value = todayKey(); saveState(); render();
});
$("#errorForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const text = cleanText($("#errorText").value, 180);
  if (!text) return;
  state.errors.push({ id: makeId(), subject: $("#errorSubject").value, type: $("#errorType").value,
    text, date: todayKey(), resolved: false });
  event.target.reset(); saveState(); render();
});
$("#themeToggle").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState(); applyTheme();
});
$("#printButton").addEventListener("click", () => window.print());

// Study timer
let timerMinutes = 25;
let timerRemaining = timerMinutes * 60;
let timerInterval = null;
let timerStartedAt = null;
function paintTimer() {
  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;
  $("#timerDisplay").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  $("#timerStart").textContent = timerInterval ? "Pause" : (timerRemaining < timerMinutes * 60 ? "Resume" : "Start");
  $("#timerDisplay").classList.toggle("running", Boolean(timerInterval));
  const sceneClock = $("#sceneClock");
  if (sceneClock) sceneClock.textContent = $("#timerDisplay").textContent;
}
function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null; timerStartedAt = null;
}
function saveStudySession(minutes) {
  if (minutes < 1) { alert("Study for at least a minute before saving the session."); return false; }
  state.sessions.push({ id: makeId(), date: todayKey(), minutes });
  saveState(); renderStats(); renderTimerSummary(); return true;
}
for (const button of document.querySelectorAll(".preset")) {
  button.addEventListener("click", () => {
    stopTimer(); timerMinutes = Number(button.dataset.minutes); timerRemaining = timerMinutes * 60;
    for (const preset of document.querySelectorAll(".preset")) preset.classList.toggle("active", preset === button);
    paintTimer();
  });
}
$("#timerStart").addEventListener("click", () => {
  if (timerInterval) { stopTimer(); paintTimer(); return; }
  timerStartedAt = Date.now();
  const startingRemaining = timerRemaining;
  timerInterval = setInterval(() => {
    timerRemaining = Math.max(0, startingRemaining - Math.floor((Date.now() - timerStartedAt) / 1000));
    paintTimer();
    if (timerRemaining === 0) {
      stopTimer(); saveStudySession(timerMinutes); timerRemaining = timerMinutes * 60; paintTimer();
      alert("Session complete — saved to your study total. Take a short break.");
    }
  }, 250);
  paintTimer();
});
$("#timerSave").addEventListener("click", () => {
  const elapsed = Math.floor((timerMinutes * 60 - timerRemaining) / 60);
  if (!saveStudySession(elapsed)) return;
  stopTimer(); timerRemaining = timerMinutes * 60; paintTimer();
});
$("#timerReset").addEventListener("click", () => { stopTimer(); timerRemaining = timerMinutes * 60; paintTimer(); });

// Verified and encrypted backups
function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}
function base64ToBytes(value) {
  const binary = atob(value);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}
async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function downloadJson(filename, value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
async function verifiedBackup() {
  const data = sanitizeState(state);
  return {
    app: "jee-revision-tracker",
    schemaVersion: 3,
    exportedAt: new Date().toISOString(),
    data,
    checksum: await sha256Hex(JSON.stringify(data))
  };
}
$("#exportButton").addEventListener("click", async () => {
  downloadJson("jee-revision-tracker-backup.json", await verifiedBackup());
  $("#securityStatus").textContent = "Verified backup exported. Keep it somewhere private.";
});
async function deriveKey(password, salt) {
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}
$("#encryptedExportButton").addEventListener("click", async () => {
  const password = prompt("Create a backup password (at least 8 characters). You will need it to import this file.");
  if (password === null) return;
  if (password.length < 8) { alert("Use at least 8 characters for the backup password."); return; }
  const confirmation = prompt("Type the backup password again.");
  if (confirmation !== password) { alert("The passwords did not match. Nothing was exported."); return; }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(password, salt);
  const plaintext = new TextEncoder().encode(JSON.stringify(await verifiedBackup()));
  const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plaintext);
  downloadJson("jee-revision-tracker-encrypted-backup.json", {
    app: "jee-revision-tracker",
    encrypted: true,
    algorithm: "AES-GCM-256 with PBKDF2-SHA256",
    iterations: 210000,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(ciphertext))
  });
  $("#securityStatus").textContent = "Encrypted backup exported. Store the password separately from the file.";
});
function saveSafetySnapshot() {
  try { localStorage.setItem(SNAPSHOT_KEY, JSON.stringify(state)); } catch { /* Import still validates before replacing data. */ }
}
async function parseBackup(parsed) {
  if (parsed && parsed.encrypted === true) {
    const password = prompt("Enter the password for this encrypted backup.");
    if (password === null) throw new Error("Import cancelled");
    const key = await deriveKey(password, base64ToBytes(parsed.salt));
    const plaintext = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: base64ToBytes(parsed.iv) }, key, base64ToBytes(parsed.ciphertext)
    );
    parsed = JSON.parse(new TextDecoder().decode(plaintext));
  }
  if (parsed && parsed.app === "jee-revision-tracker" && parsed.data) {
    if (typeof parsed.checksum !== "string" || await sha256Hex(JSON.stringify(parsed.data)) !== parsed.checksum) {
      throw new Error("Checksum mismatch");
    }
    parsed = parsed.data;
  }
  const clean = sanitizeState(parsed);
  if (!clean) throw new Error("Invalid backup structure");
  return mergeOfficialTopics(clean);
}
$("#importInput").addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;
  try {
    if (file.size > MAX_IMPORT_BYTES) throw new Error("Backup is larger than 2 MB");
    const imported = await parseBackup(JSON.parse(await file.text()));
    if (!confirm("Import this backup? Your current tracker will be saved as a safety snapshot first.")) return;
    saveSafetySnapshot();
    const keepTheme = state.theme;
    state = imported;
    if (!state.theme) state.theme = keepTheme;
    saveState(); render(); checkLock();
    $("#securityStatus").textContent = "Backup imported and verified successfully.";
  } catch (error) {
    alert(error.message === "Import cancelled" ? "Import cancelled." : "That backup could not be verified or decrypted. Your current data was not changed.");
  } finally {
    event.target.value = "";
  }
});
$("#restoreButton").addEventListener("click", () => {
  try {
    const snapshot = sanitizeState(JSON.parse(localStorage.getItem(SNAPSHOT_KEY)));
    if (!snapshot) throw new Error("No snapshot");
    if (!confirm("Restore the safety snapshot saved before your last import or reset?")) return;
    state = mergeOfficialTopics(snapshot);
    saveState(); render(); checkLock();
    $("#securityStatus").textContent = "Safety snapshot restored.";
  } catch {
    alert("No safety snapshot is available yet.");
  }
});
$("#resetButton").addEventListener("click", () => {
  if (!confirm("Reset all progress, mocks, mistakes and study sessions? A safety snapshot will be saved first.")) return;
  saveSafetySnapshot();
  const theme = state.theme;
  state = defaultState(); state.theme = theme;
  sessionStorage.removeItem("jee-tracker-unlocked");
  saveState(); render();
  $("#securityStatus").textContent = "Tracker reset. The previous data is available through Restore safety snapshot.";
});

// Optional PIN lock. This protects against casual access; encrypted backups
// protect exported files. Browser storage itself is not encrypted at rest.
async function hashPin(pin, saltBase64) {
  const salt = base64ToBytes(saltBase64);
  const material = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 210000, hash: "SHA-256" }, material, 256
  );
  return [...new Uint8Array(bits)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function checkLock() {
  const locked = Boolean(state.pinHash && sessionStorage.getItem("jee-tracker-unlocked") !== state.pinHash.slice(0, 16));
  $("#lockScreen").hidden = !locked;
  document.body.classList.toggle("locked", locked);
  if (locked) setTimeout(() => $("#unlockPin").focus(), 50);
}
$("#unlockForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const pin = $("#unlockPin").value;
  const hash = await hashPin(pin, state.pinSalt);
  if (hash === state.pinHash) {
    sessionStorage.setItem("jee-tracker-unlocked", state.pinHash.slice(0, 16));
    $("#unlockPin").value = "";
    $("#unlockError").textContent = "";
    checkLock();
  } else {
    $("#unlockError").textContent = "Incorrect PIN. Try again.";
  }
});
$("#lockButton").addEventListener("click", () => {
  sessionStorage.removeItem("jee-tracker-unlocked");
  checkLock();
});
$("#pinButton").addEventListener("click", async () => {
  if (state.pinHash) {
    const current = prompt("Enter your current PIN to change or remove it.");
    if (current === null) return;
    if (await hashPin(current, state.pinSalt) !== state.pinHash) { alert("Incorrect current PIN."); return; }
    if (confirm("Remove the PIN lock? Choose Cancel to set a new PIN instead.")) {
      state.pinSalt = ""; state.pinHash = "";
      sessionStorage.removeItem("jee-tracker-unlocked");
      saveState(); applyTheme();
      $("#securityStatus").textContent = "PIN lock removed.";
      return;
    }
  }
  const pin = prompt("Set a 4-8 digit PIN. Remember it — there is no recovery inside the tracker.");
  if (pin === null) return;
  if (!/^\d{4,8}$/.test(pin)) { alert("Use 4 to 8 digits only."); return; }
  const confirmation = prompt("Type the PIN again.");
  if (confirmation !== pin) { alert("The PINs did not match."); return; }
  state.pinSalt = bytesToBase64(crypto.getRandomValues(new Uint8Array(16)));
  state.pinHash = await hashPin(pin, state.pinSalt);
  sessionStorage.setItem("jee-tracker-unlocked", state.pinHash.slice(0, 16));
  saveState(); applyTheme();
  $("#securityStatus").textContent = "PIN lock is on for this browser.";
});

$("#animationToggle").addEventListener("click", () => {
  state.animations = state.animations === false;
  saveState();
  applyTheme();
  if (state.animations) observeReveals(document.querySelectorAll(".panel, .stat, .topic"));
});

// Gentle scroll-reveal animations. Content remains visible if
// IntersectionObserver is unavailable or animations are turned off.
const revealObserver = "IntersectionObserver" in window
  ? new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          revealObserver.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08, rootMargin: "0px 0px -30px 0px" })
  : null;
function observeReveals(elements) {
  for (const element of elements) {
    if (!revealObserver || state.animations === false) {
      element.classList.add("revealed");
    } else if (!element.classList.contains("revealed")) {
      element.classList.add("reveal");
      revealObserver.observe(element);
    }
  }
}
function celebrate(anchor) {
  if (state.animations === false || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const rect = anchor.getBoundingClientRect();
  const colours = ["#3157d5", "#ffb020", "#20b26b", "#7c5cff", "#ff6b9d"];
  for (let i = 0; i < 18; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = `${rect.left + rect.width / 2}px`;
    piece.style.top = `${rect.top + rect.height / 2}px`;
    piece.style.background = colours[i % colours.length];
    piece.style.setProperty("--dx", `${(Math.random() - 0.5) * 260}px`);
    piece.style.setProperty("--dy", `${-40 - Math.random() * 170}px`);
    piece.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
    document.body.append(piece);
    setTimeout(() => piece.remove(), 950);
  }
}

paintTimer();
saveState();
render();
observeReveals(document.querySelectorAll(".panel, .stat"));
checkLock();

if ("serviceWorker" in navigator && location.protocol === "https:") {
  navigator.serviceWorker.register("service-worker.js").catch(() => {
    // The tracker still works online if offline registration is unavailable.
  });
}


// Cross-platform installation. Chrome/Edge on Android, Windows, Mac and
// Linux can show a native install prompt; iOS uses Safari's Share menu.
let deferredInstallPrompt = null;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
  $("#installStatus").textContent = "This browser can install the tracker as an app. Tap Install app to add it to your device.";
});
window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  $("#installButton").textContent = "App installed";
  $("#installStatus").textContent = "Installed. You can now open JEE Tracker from your home screen, dock, taskbar or app launcher.";
});
$("#installButton").addEventListener("click", async () => {
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (isStandalone) {
    $("#installStatus").textContent = "You are already using the installed app version.";
    document.querySelector("#devices").scrollIntoView({ behavior: "smooth" });
    return;
  }
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    $("#installStatus").textContent = choice.outcome === "accepted"
      ? "Installing JEE Tracker on this device…"
      : "Installation was cancelled. You can still use the website normally.";
    deferredInstallPrompt = null;
    return;
  }
  $("#installStatus").textContent = isIOS
    ? "On iPhone or iPad: open this page in Safari, tap Share, then Add to Home Screen."
    : "If no install prompt appears, use your browser menu and choose Install app or Add to Home screen. The website also works without installing.";
  document.querySelector("#devices").scrollIntoView({ behavior: "smooth" });
});

// Animated lo-fi focus room with generated ambient audio.
const sceneMessages = {
  rainy: "Rain outside, warm lamp inside. Ready when you are.",
  sakura: "Sakura dawn. One topic, one calm breath, one small win.",
  sunset: "Golden hour focus. Finish strong, then rest properly.",
  forest: "Forest morning. Fresh mind, clear target, steady progress."
};
function buildSceneParticles() {
  const container = $("#sceneParticles");
  container.replaceChildren();
  for (let i = 0; i < 30; i += 1) {
    const particle = document.createElement("span");
    particle.className = "scene-particle";
    const size = 4 + Math.random() * 8;
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.width = `${size}px`;
    particle.style.height = state.scene === "rainy" ? `${size * 2.6}px` : `${size}px`;
    particle.style.animationDuration = `${7 + Math.random() * 9}s`;
    particle.style.animationDelay = `${-Math.random() * 14}s`;
    particle.style.setProperty("--drift", `${(Math.random() - 0.5) * 130}px`);
    container.append(particle);
  }
}
function applyScene(scene, announce = true) {
  state.scene = sceneMessages[scene] ? scene : "rainy";
  $("#lofiScene").dataset.scene = state.scene;
  for (const button of document.querySelectorAll(".scene-theme")) {
    button.classList.toggle("active", button.dataset.scene === state.scene);
  }
  if (announce) $("#sceneMessage").textContent = sceneMessages[state.scene];
  buildSceneParticles();
  saveState();
}
for (const button of document.querySelectorAll(".scene-theme")) {
  button.addEventListener("click", () => applyScene(button.dataset.scene));
}
$("#sceneWindow").addEventListener("click", () => {
  const order = ["rainy", "sakura", "sunset", "forest"];
  applyScene(order[(order.indexOf(state.scene) + 1) % order.length]);
});
$("#sceneLamp").addEventListener("click", () => {
  const scene = $("#lofiScene");
  scene.classList.toggle("lamp-off");
  $("#sceneMessage").textContent = scene.classList.contains("lamp-off")
    ? "Lamp off. Just you, the window and the next topic."
    : "Lamp on. Cozy mode restored.";
});

let audioContext = null;
let masterGain = null;
let rainSource = null;
let rainGain = null;
let musicTimer = null;
let chordIndex = 0;
let musicPlaying = false;
function ensureAudio() {
  if (!audioContext) {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) throw new Error("Web Audio is not supported in this browser.");
    audioContext = new AudioEngine();
    masterGain = audioContext.createGain();
    masterGain.gain.value = Number($("#ambientVolume").value) / 100 * 0.55;
    const compressor = audioContext.createDynamicsCompressor();
    masterGain.connect(compressor).connect(audioContext.destination);
  }
  return audioContext.resume();
}
function noiseBuffer(seconds = 2) {
  const buffer = audioContext.createBuffer(1, audioContext.sampleRate * seconds, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.025 * white) / 1.025;
    data[i] = last * 3.2;
  }
  return buffer;
}
async function toggleRain() {
  try {
    await ensureAudio();
    if (rainSource) {
      rainGain.gain.linearRampToValueAtTime(0, audioContext.currentTime + 0.6);
      const source = rainSource;
      setTimeout(() => { try { source.stop(); } catch { /* already stopped */ } }, 700);
      rainSource = null;
      $("#rainToggle").textContent = "Rain sound";
      $("#sceneMessage").textContent = "Rain sound off. The room is quiet again.";
      return;
    }
    rainSource = audioContext.createBufferSource();
    rainSource.buffer = noiseBuffer(3);
    rainSource.loop = true;
    const filter = audioContext.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1150;
    rainGain = audioContext.createGain();
    rainGain.gain.value = 0;
    rainGain.gain.linearRampToValueAtTime(0.32, audioContext.currentTime + 1.2);
    rainSource.connect(filter).connect(rainGain).connect(masterGain);
    rainSource.start();
    $("#rainToggle").textContent = "Stop rain";
    $("#sceneMessage").textContent = "Soft rain on. Perfect revision weather.";
  } catch {
    alert("Ambient sound is not available in this browser.");
  }
}
function playTone(frequency, start, duration, volume, type = "sine") {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  oscillator.type = type;
  oscillator.frequency.value = frequency;
  filter.type = "lowpass";
  filter.frequency.value = 1500;
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.35);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(filter).connect(gain).connect(masterGain);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.1);
}
function playHat(start, volume = 0.025) {
  const source = audioContext.createBufferSource();
  source.buffer = noiseBuffer(0.12);
  const filter = audioContext.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 5200;
  const gain = audioContext.createGain();
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
  source.connect(filter).connect(gain).connect(masterGain);
  source.start(start);
}
function playChord() {
  if (!musicPlaying || !audioContext) return;
  const chords = [
    [130.81, 261.63, 329.63, 392.00, 493.88], // Cmaj7
    [110.00, 220.00, 261.63, 329.63, 392.00], // Am7
    [87.31, 174.61, 220.00, 261.63, 329.63],  // Fmaj7
    [98.00, 196.00, 246.94, 293.66, 349.23]   // G7 colour
  ];
  const chord = chords[chordIndex % chords.length];
  chordIndex += 1;
  const now = audioContext.currentTime + 0.05;
  playTone(chord[0], now, 4.4, 0.11, "triangle");
  chord.slice(1).forEach((frequency, index) => {
    playTone(frequency, now + index * 0.16, 4.1, 0.045, index % 2 ? "sine" : "triangle");
  });
  for (let beat = 0; beat < 8; beat += 1) {
    playHat(now + beat * 0.5, beat % 2 ? 0.014 : 0.026);
    if (beat === 0 || beat === 4) playTone(64, now + beat * 0.5, 0.28, 0.08, "sine");
  }
}
async function toggleMusic() {
  try {
    await ensureAudio();
    musicPlaying = !musicPlaying;
    $("#lofiScene").classList.toggle("playing", musicPlaying);
    $("#musicToggle").textContent = musicPlaying ? "Pause lo-fi" : "Play lo-fi";
    if (musicPlaying) {
      playChord();
      musicTimer = setInterval(playChord, 4000);
      $("#sceneMessage").textContent = "Lo-fi playing. Pick one topic and stay with it.";
    } else {
      clearInterval(musicTimer);
      musicTimer = null;
      $("#sceneMessage").textContent = "Music paused. Silence can be productive too.";
    }
  } catch {
    alert("Lo-fi audio is not available in this browser.");
  }
}
$("#musicToggle").addEventListener("click", toggleMusic);
$("#sceneVinyl").addEventListener("click", toggleMusic);
$("#rainToggle").addEventListener("click", toggleRain);
$("#ambientVolume").addEventListener("input", (event) => {
  if (masterGain) masterGain.gain.value = Number(event.target.value) / 100 * 0.55;
});
$("#sceneCat").addEventListener("click", async () => {
  $("#sceneMessage").textContent = "Meow. The cat believes in your JEE rank.";
  try {
    await ensureAudio();
    const now = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(620, now);
    oscillator.frequency.exponentialRampToValueAtTime(920, now + 0.14);
    oscillator.frequency.exponentialRampToValueAtTime(520, now + 0.34);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    oscillator.connect(gain).connect(masterGain);
    oscillator.start(now);
    oscillator.stop(now + 0.42);
  } catch { /* The message still works without audio. */ }
});
$("#focusModeButton").addEventListener("click", async () => {
  const panel = $("#focusRoom");
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (panel.requestFullscreen) await panel.requestFullscreen();
    else panel.scrollIntoView({ behavior: "smooth" });
  } catch {
    panel.scrollIntoView({ behavior: "smooth" });
  }
});
applyScene(state.scene, false);
paintTimer();

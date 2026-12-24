const STORAGE_KEY = "jee-revision-tracker-v1";
const EXAM_START = new Date("2027-01-20T00:00:00+05:30");

const starterTopics = [
  ["Physics", "Units, dimensions and errors"],
  ["Physics", "Kinematics and projectile motion"],
  ["Physics", "Laws of motion and friction"],
  ["Physics", "Work, energy and power"],
  ["Physics", "Rotational mechanics"],
  ["Physics", "Gravitation"],
  ["Physics", "Thermodynamics"],
  ["Physics", "Electrostatics and capacitors"],
  ["Physics", "Current electricity"],
  ["Physics", "Magnetism and electromagnetic induction"],
  ["Physics", "Optics"],
  ["Physics", "Modern physics"],
  ["Chemistry", "Mole concept and stoichiometry"],
  ["Chemistry", "Atomic structure"],
  ["Chemistry", "Chemical bonding"],
  ["Chemistry", "Thermodynamics"],
  ["Chemistry", "Chemical and ionic equilibrium"],
  ["Chemistry", "Electrochemistry"],
  ["Chemistry", "Chemical kinetics"],
  ["Chemistry", "Coordination compounds"],
  ["Chemistry", "Organic chemistry: GOC and isomerism"],
  ["Chemistry", "Hydrocarbons and haloalkanes"],
  ["Chemistry", "Alcohols, phenols and ethers"],
  ["Chemistry", "Aldehydes, ketones and carboxylic acids"],
  ["Maths", "Sets, relations and functions"],
  ["Maths", "Quadratic equations"],
  ["Maths", "Sequences and series"],
  ["Maths", "Permutations and combinations"],
  ["Maths", "Binomial theorem"],
  ["Maths", "Matrices and determinants"],
  ["Maths", "Limits, continuity and differentiability"],
  ["Maths", "Application of derivatives"],
  ["Maths", "Definite and indefinite integration"],
  ["Maths", "Differential equations"],
  ["Maths", "Coordinate geometry"],
  ["Maths", "Vector algebra and 3D geometry"],
  ["Maths", "Probability"],
  ["Maths", "Trigonometry"]
];

const $ = (selector) => document.querySelector(selector);
const topicList = $("#topicList");
const template = $("#topicTemplate");

function makeId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function defaultState() {
  return {
    topics: starterTopics.map(([subject, name]) => ({
      id: makeId(),
      subject,
      name,
      status: "not-started",
      confidence: 3,
      revisions: 0,
      lastRevised: null
    })),
    mocks: [],
    sessions: [],
    theme: "light"
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.topics) && Array.isArray(saved.mocks)) {
      if (!Array.isArray(saved.sessions)) saved.sessions = [];
      if (!saved.theme) saved.theme = "light";
      return saved;
    }
  } catch {
    // Fall through to a fresh tracker if saved data is damaged.
  }
  return defaultState();
}

let state = loadState();

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function formatDate(value) {
  if (!value) return "Not revised yet";
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${value}T00:00:00`));
}

function todayKey() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

const REVISION_INTERVALS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 14 };

function nextRevisionDate(topic) {
  if (!topic.lastRevised) return null;
  const date = new Date(`${topic.lastRevised}T00:00:00`);
  date.setDate(date.getDate() + (REVISION_INTERVALS[topic.confidence] || 4));
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function isDue(topic) {
  const due = nextRevisionDate(topic);
  return Boolean(due && due <= todayKey());
}

function minutesLabel(minutes) {
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours}h ${rest}m` : `${hours}h`;
}

function studyMinutesOn(dateKey) {
  return state.sessions
    .filter((session) => session.date === dateKey)
    .reduce((sum, session) => sum + session.minutes, 0);
}

function studyStreak() {
  const dates = new Set(state.sessions.map((session) => session.date));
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

function isWeak(topic) {
  return topic.status === "weak" || (topic.status === "revised" && topic.confidence <= 2);
}

function renderCountdown() {
  const milliseconds = EXAM_START - new Date();
  $("#daysLeft").textContent = Math.max(0, Math.ceil(milliseconds / 86400000));
}

function renderStats() {
  const complete = state.topics.filter((topic) => topic.status === "revised").length;
  const total = state.topics.length;
  const percent = total ? Math.round((complete / total) * 100) : 0;
  $("#overallProgress").textContent = `${percent}%`;
  $("#completedCount").textContent = `${complete}/${total}`;
  $("#weakCount").textContent = state.topics.filter(isWeak).length;
  $("#dueCount").textContent = state.topics.filter(isDue).length;
  $("#studyToday").textContent = minutesLabel(studyMinutesOn(todayKey()));
  $("#progressBar").style.width = `${percent}%`;

  if (!state.mocks.length) {
    $("#mockAverage").textContent = "—";
  } else {
    const average = state.mocks.reduce((sum, mock) => sum + mock.total, 0) / state.mocks.length;
    $("#mockAverage").textContent = `${Math.round(average)}/300`;
  }
}

function filteredTopics() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const subject = $("#subjectFilter").value;
  const status = $("#statusFilter").value;
  return state.topics.filter((topic) => {
    const matchesQuery = !query || topic.name.toLowerCase().includes(query);
    const matchesSubject = subject === "All" || topic.subject === subject;
    const matchesStatus = status === "All" || (status === "weak" ? isWeak(topic) : topic.status === status);
    return matchesQuery && matchesSubject && matchesStatus;
  });
}

function renderTopics() {
  topicList.replaceChildren();
  const topics = filteredTopics();
  $("#emptyTopics").hidden = topics.length > 0;

  for (const topic of topics) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.subject = topic.subject;
    node.querySelector(".subject-badge").textContent = topic.subject;
    node.querySelector(".topic-name").textContent = topic.name;

    const status = node.querySelector(".topic-status");
    status.value = topic.status;
    status.addEventListener("change", () => {
      topic.status = status.value;
      saveState();
      render();
    });

    const confidence = node.querySelector(".topic-confidence");
    const confidenceValue = node.querySelector(".confidence-value");
    confidence.value = topic.confidence;
    confidenceValue.textContent = `${topic.confidence}/5`;
    confidence.addEventListener("input", () => {
      topic.confidence = Number(confidence.value);
      confidenceValue.textContent = `${topic.confidence}/5`;
      saveState();
      renderStats();
      renderWeakAreas();
      renderFocus();
    });

    node.querySelector(".revision-count").textContent =
      `${topic.revisions} revision${topic.revisions === 1 ? "" : "s"}`;
    node.querySelector(".last-revised").textContent = `Last: ${formatDate(topic.lastRevised)}`;
    const nextRevision = node.querySelector(".next-revision");
    const dueDate = nextRevisionDate(topic);
    nextRevision.textContent = dueDate
      ? `${isDue(topic) ? "Due now" : "Next revision"}: ${formatDate(dueDate)}`
      : "Next revision: after your first revision";
    nextRevision.classList.toggle("due", isDue(topic));

    node.querySelector(".revise-button").addEventListener("click", () => {
      topic.revisions += 1;
      topic.lastRevised = todayKey();
      if (topic.status !== "weak") topic.status = "revised";
      saveState();
      render();
    });

    node.querySelector(".delete-topic").addEventListener("click", () => {
      if (!confirm(`Delete “${topic.name}” from your tracker?`)) return;
      state.topics = state.topics.filter((item) => item.id !== topic.id);
      saveState();
      render();
    });

    topicList.append(node);
  }
}

function renderMocks() {
  const list = $("#mockList");
  list.replaceChildren();
  const mocks = [...state.mocks].sort((a, b) => b.date.localeCompare(a.date));
  $("#emptyMocks").hidden = mocks.length > 0;

  for (const mock of mocks) {
    const item = document.createElement("article");
    item.className = "mock-item";
    const notes = mock.notes ? `<p>${escapeHtml(mock.notes)}</p>` : "";
    item.innerHTML = `
      <header>
        <strong>${formatDate(mock.date)}</strong>
        <span class="mock-total">${mock.total}/300</span>
      </header>
      <p>Physics ${mock.physics} · Chemistry ${mock.chemistry} · Maths ${mock.maths}</p>
      ${notes}
      <p><button class="button danger delete-mock" type="button">Delete</button></p>`;
    item.querySelector(".delete-mock").addEventListener("click", () => {
      state.mocks = state.mocks.filter((entry) => entry.id !== mock.id);
      saveState();
      render();
    });
    list.append(item);
  }
}

function escapeHtml(value) {
  const element = document.createElement("div");
  element.textContent = value;
  return element.innerHTML;
}

function renderWeakAreas() {
  const weak = state.topics.filter(isWeak);
  const list = $("#weakList");
  list.replaceChildren();
  $("#emptyWeak").hidden = weak.length > 0;
  for (const topic of weak) {
    const item = document.createElement("li");
    item.innerHTML = `<strong>${escapeHtml(topic.name)}</strong> — ${escapeHtml(topic.subject)}, confidence ${topic.confidence}/5`;
    list.append(item);
  }
}

function focusReason(topic) {
  if (isDue(topic)) return `Revision due ${formatDate(nextRevisionDate(topic))} · confidence ${topic.confidence}/5`;
  if (topic.status === "weak") return `Marked weak · confidence ${topic.confidence}/5`;
  if (topic.status === "in-progress") return `Already started · confidence ${topic.confidence}/5`;
  if (topic.status === "not-started") return "Not started yet";
  return `Confidence ${topic.confidence}/5`;
}

function renderFocus() {
  const priority = (topic) => {
    if (isDue(topic)) return 0;
    if (topic.status === "weak") return 1;
    if (topic.status === "in-progress") return 2;
    if (topic.status === "not-started") return 3;
    return 4;
  };
  const focus = [...state.topics]
    .filter((topic) => priority(topic) < 4)
    .sort((a, b) => priority(a) - priority(b) || a.confidence - b.confidence || a.name.localeCompare(b.name))
    .slice(0, 6);
  const list = $("#focusList");
  list.replaceChildren();
  $("#emptyFocus").hidden = focus.length > 0;
  for (const topic of focus) {
    const item = document.createElement("li");
    item.innerHTML = `<strong>${escapeHtml(topic.name)}</strong> · ${escapeHtml(topic.subject)}<span class="focus-reason">${escapeHtml(focusReason(topic))}</span>`;
    list.append(item);
  }

  const subjects = ["Physics", "Chemistry", "Maths"];
  $("#subjectProgress").innerHTML = subjects.map((subject) => {
    const topics = state.topics.filter((topic) => topic.subject === subject);
    const revised = topics.filter((topic) => topic.status === "revised").length;
    const percent = topics.length ? Math.round((revised / topics.length) * 100) : 0;
    return `<div class="subject-row"><span>${subject}</span><div class="progress-track"><span style="width:${percent}%"></span></div><span>${percent}%</span></div>`;
  }).join("");
}

function renderMockTrend() {
  const container = $("#mockTrend");
  const mocks = [...state.mocks].sort((a, b) => a.date.localeCompare(b.date));
  if (!mocks.length) {
    container.innerHTML = "";
    return;
  }
  const latest = mocks[mocks.length - 1];
  const previous = mocks[mocks.length - 2];
  const best = Math.max(...mocks.map((mock) => mock.total));
  const change = previous
    ? `Latest ${latest.total}/300 (${latest.total - previous.total >= 0 ? "+" : ""}${latest.total - previous.total} from your previous mock). Best so far: ${best}/300.`
    : `First mock saved: ${latest.total}/300. Add another to see your trend.`;
  const recent = mocks.slice(-8);
  container.innerHTML = `<p class="trend-summary">${escapeHtml(change)}</p><div class="trend-bars">${recent.map((mock) => `
    <div class="trend-bar-wrap" title="${formatDate(mock.date)}: ${mock.total}/300">
      <span class="trend-value">${mock.total}</span>
      <div class="trend-bar" style="height:${Math.max(8, Math.round((mock.total / 300) * 96))}px"></div>
      <span class="trend-date">${new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short" }).format(new Date(`${mock.date}T00:00:00`))}</span>
    </div>`).join("")}</div>`;
}

function renderTimerSummary() {
  const total = state.sessions.reduce((sum, session) => sum + session.minutes, 0);
  const streak = studyStreak();
  $("#timerSummary").textContent = state.sessions.length
    ? `${minutesLabel(studyMinutesOn(todayKey()))} today · ${minutesLabel(total)} total · ${streak}-day study streak`
    : "No study sessions saved yet. Finish or save a session and it will count here.";
}

function applyTheme() {
  document.documentElement.dataset.theme = state.theme === "dark" ? "dark" : "light";
  $("#themeToggle").textContent = state.theme === "dark" ? "Light mode" : "Dark mode";
}

function render() {
  renderCountdown();
  renderStats();
  renderTopics();
  renderMocks();
  renderMockTrend();
  renderWeakAreas();
  renderFocus();
  renderTimerSummary();
  applyTheme();
}

for (const selector of ["#searchInput", "#subjectFilter", "#statusFilter"]) {
  $(selector).addEventListener("input", renderTopics);
}

$("#topicForm").addEventListener("submit", (event) => {
  event.preventDefault();
  state.topics.push({
    id: makeId(),
    subject: $("#newTopicSubject").value,
    name: $("#newTopicName").value.trim(),
    status: "not-started",
    confidence: 3,
    revisions: 0,
    lastRevised: null
  });
  event.target.reset();
  saveState();
  render();
});

$("#mockDate").value = todayKey();
$("#mockForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const physics = Number($("#physicsScore").value);
  const chemistry = Number($("#chemistryScore").value);
  const maths = Number($("#mathsScore").value);
  state.mocks.push({
    id: makeId(),
    date: $("#mockDate").value,
    physics,
    chemistry,
    maths,
    total: physics + chemistry + maths,
    notes: $("#mockNotes").value.trim()
  });
  event.target.reset();
  $("#mockDate").value = todayKey();
  saveState();
  render();
});

$("#exportButton").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "jee-revision-tracker-backup.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

$("#importInput").addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;
  try {
    const imported = JSON.parse(await file.text());
    if (!Array.isArray(imported.topics) || !Array.isArray(imported.mocks)) {
      throw new Error("Invalid backup");
    }
    if (!Array.isArray(imported.sessions)) imported.sessions = [];
    if (!imported.theme) imported.theme = state.theme || "light";
    state = imported;
    saveState();
    render();
    alert("Backup imported successfully.");
  } catch {
    alert("That file does not look like a valid tracker backup.");
  } finally {
    event.target.value = "";
  }
});

$("#resetButton").addEventListener("click", () => {
  if (!confirm("Reset all topics, confidence ratings, mock scores and study sessions?")) return;
  state = defaultState();
  saveState();
  render();
});

$("#themeToggle").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  saveState();
  applyTheme();
});

let timerMinutes = 25;
let timerRemaining = timerMinutes * 60;
let timerInterval = null;
let timerStartedAt = null;

function paintTimer() {
  const minutes = Math.floor(timerRemaining / 60);
  const seconds = timerRemaining % 60;
  $("#timerDisplay").textContent = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  $("#timerStart").textContent = timerInterval ? "Pause" : (timerRemaining < timerMinutes * 60 ? "Resume" : "Start");
}

function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
  timerStartedAt = null;
}

function saveStudySession(minutes) {
  if (minutes < 1) {
    alert("Study for at least a minute before saving the session.");
    return false;
  }
  state.sessions.push({ id: makeId(), date: todayKey(), minutes });
  saveState();
  renderStats();
  renderTimerSummary();
  return true;
}

for (const button of document.querySelectorAll(".preset")) {
  button.addEventListener("click", () => {
    stopTimer();
    timerMinutes = Number(button.dataset.minutes);
    timerRemaining = timerMinutes * 60;
    for (const preset of document.querySelectorAll(".preset")) preset.classList.toggle("active", preset === button);
    paintTimer();
  });
}

$("#timerStart").addEventListener("click", () => {
  if (timerInterval) {
    stopTimer();
    paintTimer();
    return;
  }
  timerStartedAt = Date.now();
  const startingRemaining = timerRemaining;
  timerInterval = setInterval(() => {
    timerRemaining = Math.max(0, startingRemaining - Math.floor((Date.now() - timerStartedAt) / 1000));
    paintTimer();
    if (timerRemaining === 0) {
      stopTimer();
      saveStudySession(timerMinutes);
      timerRemaining = timerMinutes * 60;
      paintTimer();
      alert("Session complete — saved to your study total. Take a short break.");
    }
  }, 250);
  paintTimer();
});

$("#timerSave").addEventListener("click", () => {
  const elapsedMinutes = Math.floor((timerMinutes * 60 - timerRemaining) / 60);
  if (!saveStudySession(elapsedMinutes)) return;
  stopTimer();
  timerRemaining = timerMinutes * 60;
  paintTimer();
});

$("#timerReset").addEventListener("click", () => {
  stopTimer();
  timerRemaining = timerMinutes * 60;
  paintTimer();
});

paintTimer();
saveState();
render();

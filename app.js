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
    mocks: []
  };
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.topics) && Array.isArray(saved.mocks)) return saved;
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
    });

    node.querySelector(".revision-count").textContent =
      `${topic.revisions} revision${topic.revisions === 1 ? "" : "s"}`;
    node.querySelector(".last-revised").textContent = formatDate(topic.lastRevised);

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

function render() {
  renderCountdown();
  renderStats();
  renderTopics();
  renderMocks();
  renderWeakAreas();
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
  if (!confirm("Reset all topics, confidence ratings and mock scores?")) return;
  state = defaultState();
  saveState();
  render();
});

saveState();
render();

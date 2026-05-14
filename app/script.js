const LS_KEYS = {
  screening: "mocall_screening_results",
  respondents: "mocall_respondents",
  calls: "mocall_calls",
  selectedRespondent: "mocall_selected_respondent",
  selectedCall: "mocall_selected_call",
  selectedCampaignCondition: "mocall_selected_campaign_condition",
  campaigns: "mocall_campaigns",
  quota: "mocall_quota",
  demoVersion: "mocall_demo_version",
};

const DEMO_VERSION = "2026-05-15-v5-consent-merged";

const CONDITIONS = [
  "Nhóm Chuyển tiền",
  "Nhóm Thanh toán hóa đơn",
  "Nhóm Đặt vé du lịch",
  "Nhóm Người dùng không hoạt động",
  "Nhóm Giao dịch cửa hàng",
];

const CITIES = [
  "Hồ Chí Minh",
  "Hà Nội",
  "Đà Nẵng",
  "Cần Thơ",
  "Bình Dương",
  "Đồng Nai",
  "Hải Phòng",
  "Nha Trang",
  "Vũng Tàu",
  "Huế",
];

const FULL_NAMES = [
  "Nguyễn Trần Minh", "Trần Thị Linh", "Phạm Hoàng Anh", "Lê Minh Khoa", "Võ Ngọc Mai", "Bùi Khánh Vy", "Đặng Gia Bảo", "Phan Quốc Huy", "Hoàng Anh Thư", "Ngô Thanh Tùng",
  "Lý Thu Hà", "Đỗ Quang Nam", "Mai Thảo Nhi", "Vũ Tuấn Kiệt", "Trịnh Bích Ngọc", "Cao Đức Phúc", "Tạ Ngọc Anh", "Dương Hoài Nam", "Lâm Gia Linh", "Chu Minh Quân",
  "Phùng Hải Yến", "Huỳnh Lan Hương", "Nguyễn Kim Oanh", "Trần Bảo Châu", "Phạm Hữu Đạt", "Lê Thanh Nhân", "Võ Khánh Linh", "Bùi Tiến Dũng", "Đặng Mỹ Linh", "Phan Thiên Ân",
  "Hoàng Ngọc Mai", "Ngô Văn Khoa", "Lý Diễm My", "Đỗ Thanh Hà", "Mai Hồng Nhung", "Vũ Quốc Bảo", "Trịnh Cẩm Tú", "Cao Gia Huy", "Tạ Kim Ngân", "Dương Minh Đức",
  "Lâm Thu Hiền", "Chu Bảo Hân", "Phùng Đức Anh", "Huỳnh Ngọc Trâm", "Nguyễn Hoàng Long", "Trần Bích Hạnh", "Phạm Tuấn Anh", "Lê Yến Nhi", "Võ Quang Đạt", "Bùi Gia Khánh"
];
const DEFAULT_QUOTA = [
  { condition: "Nhóm Chuyển tiền", target: 20 },
  { condition: "Nhóm Thanh toán hóa đơn", target: 20 },
  { condition: "Nhóm Đặt vé du lịch", target: 15 },
  { condition: "Nhóm Người dùng không hoạt động", target: 10 },
  { condition: "Nhóm Giao dịch cửa hàng", target: 15 },
];

const SAMPLE_TRANSCRIPT = `[00:03] CTV: Hello, this is the research team. This call is recorded to verify registration details. Do you agree to continue?\n[00:09] Respondent: Yes, I agree.\n[00:22] CTV: What do you usually use your e-wallet for?\n[00:28] Respondent: I mostly use it to transfer money to family members.\n[01:10] CTV: When are you available for an interview?\n[01:16] Respondent: Friday after 3 PM works for me.`;

function generateMockScreeningResults(total = 50) {
  const results = [];
  for (let i = 1; i <= total; i++) {
    const agentId = `AGT${String(i).padStart(3, "0")}`;
    const isNotFound = i % 11 === 0;

    if (isNotFound) {
      results.push({
        agent_id: agentId,
        username: null,
        age: null,
        city_name: null,
        gender: null,
        conditions: null,
        screening_status: "Not Found",
      });
      continue;
    }

    const condition = CONDITIONS[(i - 1) % CONDITIONS.length];
    const city = CITIES[(i - 1) % CITIES.length];
    const gender = i % 2 === 0 ? "Female" : "Male";
    const age = 22 + (i % 15);
    const username = FULL_NAMES[(i - 1) % FULL_NAMES.length];

    results.push({
      agent_id: agentId,
      username,
      age,
      city_name: city,
      gender,
      conditions: condition,
      screening_status: "Matched",
    });
  }
  return results;
}

const MOCK_SCREENING_RESULTS = generateMockScreeningResults(50);

function readLS(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } }
function writeLS(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function initMockData() {
  const currentVersion = localStorage.getItem(LS_KEYS.demoVersion);
  if (currentVersion !== DEMO_VERSION) {
    localStorage.removeItem(LS_KEYS.screening);
    localStorage.removeItem(LS_KEYS.respondents);
    localStorage.removeItem(LS_KEYS.calls);
    localStorage.removeItem(LS_KEYS.selectedRespondent);
    localStorage.removeItem(LS_KEYS.selectedCall);
    localStorage.removeItem(LS_KEYS.selectedCampaignCondition);
    localStorage.setItem(LS_KEYS.demoVersion, DEMO_VERSION);
  }

  if (!localStorage.getItem(LS_KEYS.quota)) writeLS(LS_KEYS.quota, DEFAULT_QUOTA);

  if (!localStorage.getItem(LS_KEYS.screening)) {
    writeLS(LS_KEYS.screening, MOCK_SCREENING_RESULTS);
  }

  const existingRespondents = readLS(LS_KEYS.respondents, []);
  if (!localStorage.getItem(LS_KEYS.respondents) || !existingRespondents.length) {
    const seededRespondents = MOCK_SCREENING_RESULTS
      .filter(r => r.screening_status === "Matched")
      .map(r => ({ ...r, call_status: "Ready", review_status: "Not Started" }));
    writeLS(LS_KEYS.respondents, seededRespondents);
  }

  const existingCalls = readLS(LS_KEYS.calls, []);
  if (!localStorage.getItem(LS_KEYS.calls) || !existingCalls.length) {
    const respondents = readLS(LS_KEYS.respondents, []);

    const seedByAgent = (agentId, patch = {}) => {
      const src = respondents.find(r => r.agent_id === agentId);
      if (!src) return null;
      return {
        call_id: `CALL-${String((respondents.findIndex(r => r.agent_id === agentId) + 1)).padStart(3, "0")}`,
        agent_id: src.agent_id,
        username: src.username,
        age: src.age,
        city_name: src.city_name,
        gender: src.gender,
        conditions: src.conditions,
        call_status: "Completed",
        review_status: "Pending Review",
        sync_status: "Not Synced",
        ai_condition_check: "Matched",
        confidence: 91,
        use_case_mentioned: "Money Transfer",
        available_time: "Friday after 3 PM",
        consent_status: "Accepted",
        special_note: "Prefers evening interview",
        transcript: SAMPLE_TRANSCRIPT,
        warning: "",
        flagged_reason: "",
        created_at: new Date().toISOString(),
        ...patch,
      };
    };

    const seedIds = ["AGT001", "AGT004", "AGT005", "AGT008", "AGT012", "AGT013", "AGT014", "AGT015", "AGT016", "AGT017", "AGT018", "AGT019"];
    const seededCalls = seedIds.map((id, idx) => {
      if (id === "AGT004") return seedByAgent(id, { review_status: "Flagged", ai_condition_check: "Unclear", confidence: 62 });
      if (id === "AGT005") return seedByAgent(id, { review_status: "Flagged", ai_condition_check: "Mismatch", confidence: 68 });
      if (id === "AGT008") return seedByAgent(id, {
        consent_status: "Declined",
        ai_condition_check: "N/A",
        confidence: 0,
        transcript: "",
        manual_notes: "Người tham gia từ chối cho phép ghi âm. Đồng ý phỏng vấn miệng:\n- Sử dụng ví điện tử ~3 lần/tuần\n- Chủ yếu để chuyển tiền cho người thân\n- Available phỏng vấn: Thứ 6 sau 3PM, hoặc Chủ nhật cả ngày\n- Có thể nhận điện thoại lại, không nhận Zoom",
        use_case_mentioned: "Money Transfer",
        available_time: "Friday after 3 PM / Sunday",
        special_note: "Refused recording, phone interview only",
      });
      if (idx % 4 === 0) return seedByAgent(id, { review_status: "Approved", sync_status: "Synced", confidence: 90 + (idx % 5) });
      if (idx % 3 === 0) return seedByAgent(id, { review_status: "Pending Review", confidence: 79, warning: "Review Recommended" });
      return seedByAgent(id, {});
    }).filter(Boolean);

    writeLS(LS_KEYS.calls, seededCalls);

    const respondentMap = new Map(readLS(LS_KEYS.respondents, []).map(r => [r.agent_id, { ...r }]));
    seededCalls.forEach(call => {
      const row = respondentMap.get(call.agent_id);
      if (!row) return;
      row.call_status = "Called";
      row.review_status = call.review_status;
      respondentMap.set(call.agent_id, row);
    });
    writeLS(LS_KEYS.respondents, Array.from(respondentMap.values()));
  }
}

function getRespondents() { return readLS(LS_KEYS.respondents, []); }
function saveRespondents(data) { writeLS(LS_KEYS.respondents, data); }
function getCalls() { return readLS(LS_KEYS.calls, []); }
function saveCalls(data) { writeLS(LS_KEYS.calls, data); }
function getQuota() { return readLS(LS_KEYS.quota, DEFAULT_QUOTA); }
function getCampaigns() { return readLS(LS_KEYS.campaigns, []); }
function saveCampaigns(data) { writeLS(LS_KEYS.campaigns, data); }

function calculateDashboardStats() {
  const respondents = getRespondents();
  const calls = getCalls();
  return {
    screened: respondents.length,
    ready: respondents.filter(r => r.call_status === "Ready").length,
    called: respondents.filter(r => r.call_status === "Called").length,
    pending: calls.filter(c => c.review_status === "Pending Review").length,
    flagged: calls.filter(c => c.review_status === "Flagged").length,
    approved: calls.filter(c => c.review_status === "Approved" && c.sync_status === "Synced").length,
  };
}

function calculateQuotaStats() {
  const calls = getCalls();
  const base = getQuota().map(q => ({ ...q, approved: 0, pending: 0, flagged: 0, remaining: q.target, progress: 0 }));
  base.forEach(row => {
    const inCond = calls.filter(c => c.conditions === row.condition);
    row.approved = inCond.filter(c => c.review_status === "Approved" && c.sync_status === "Synced").length;
    row.pending = inCond.filter(c => c.review_status === "Pending Review").length;
    row.flagged = inCond.filter(c => c.review_status === "Flagged").length;
    row.remaining = Math.max(0, row.target - row.approved);
    row.progress = row.target ? Math.round((row.approved / row.target) * 100) : 0;
  });
  return base;
}

function showToast(message, type = "") {
  const wrap = document.querySelector("#toastWrap") || Object.assign(document.body.appendChild(document.createElement("div")), { id: "toastWrap", className: "toast-wrap" });
  const el = document.createElement("div");
  el.className = `toast ${type}`.trim();
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function openModal(id) { const m = document.getElementById(id); if (m) m.classList.add("open"); }
function closeModal(id) { const m = document.getElementById(id); if (m) m.classList.remove("open"); }
function displayLabel(v) {
  const map = {
    "Pending Review": "Chờ duyệt",
    Approved: "Đã duyệt",
    Flagged: "Cần chú ý",
    Synced: "Đã đồng bộ",
    "Not Synced": "Chưa đồng bộ",
    Matched: "Khớp",
    Mismatch: "Không khớp",
    Unclear: "Chưa rõ",
    "Review Recommended": "Khuyến nghị review",
    Ready: "Sẵn sàng",
    Called: "Đã gọi",
    "Not Started": "Chưa bắt đầu",
    Completed: "Hoàn tất",
    Accepted: "Đồng ý",
    Declined: "Từ chối",
  };
  return map[v] || v;
}
function closeAllHeaderMenus() {
  document.querySelectorAll(".th-filter-menu.open").forEach(m => m.classList.remove("open"));
}
function buildHeaderMenu(menuId, values, selected, onPick) {
  const menu = document.getElementById(menuId);
  if (!menu) return;
  const uniq = Array.from(new Set(values.map(v => (v ?? "").toString()))).filter(v => v !== "");
  const rows = ['<button type="button" class="th-filter-item" data-value="">Tất cả</button>']
    .concat(uniq.sort((a, b) => a.localeCompare(b)).map(v => `<button type="button" class="th-filter-item${selected === v ? " active" : ""}" data-value="${v.replace(/"/g, "&quot;")}">${displayLabel(v)}</button>`));
  menu.innerHTML = rows.join("");
  menu.querySelectorAll(".th-filter-item").forEach(btn => btn.addEventListener("click", () => {
    onPick(btn.dataset.value || "");
    menu.classList.remove("open");
  }));
}
function setSelectedRespondent(agentId) { localStorage.setItem(LS_KEYS.selectedRespondent, agentId); }
function setSelectedCall(callId) { localStorage.setItem(LS_KEYS.selectedCall, callId); }

function statusBadge(status) {
  const map = {
    Matched: "b-ok", "Not Found": "b-neutral", Ready: "b-info", Called: "b-neutral", "Not Started": "b-neutral",
    "Pending Review": "b-warn", Approved: "b-ok", Flagged: "b-bad", Synced: "b-ok", "Not Synced": "b-neutral",
    Mismatch: "b-bad", Unclear: "b-bad", "Review Recommended": "b-warn",
  };
  return `<span class="badge ${map[status] || "b-neutral"}">${displayLabel(status)}</span>`;
}

function createMockCallFromRespondent(respondent, consentStatus = "Accepted", manualNotes = "") {
  const calls = getCalls();
  const callId = `CALL-${String(calls.length + 1).padStart(3, "0")}`;
  const declined = consentStatus === "Declined";

  let aiConditionCheck = "Matched";
  let confidence = 91;
  if (respondent.conditions === "Nhóm Người dùng không hoạt động") { aiConditionCheck = "Unclear"; confidence = 62; }
  if (respondent.conditions === "Nhóm Giao dịch cửa hàng") { aiConditionCheck = "Mismatch"; confidence = 68; }
  if (declined) { aiConditionCheck = "N/A"; confidence = 0; }

  let reviewStatus = "Pending Review";
  if (!declined && (confidence < 70 || aiConditionCheck === "Mismatch" || aiConditionCheck === "Unclear")) reviewStatus = "Flagged";

  return {
    call_id: callId,
    agent_id: respondent.agent_id,
    username: respondent.username,
    age: respondent.age,
    city_name: respondent.city_name,
    gender: respondent.gender,
    conditions: respondent.conditions,
    call_status: "Completed",
    review_status: reviewStatus,
    sync_status: "Not Synced",
    ai_condition_check: aiConditionCheck,
    confidence,
    use_case_mentioned: declined ? "" : "Money Transfer",
    available_time: declined ? "" : "Friday after 3 PM",
    consent_status: consentStatus,
    special_note: declined ? "" : "Prefers evening interview",
    transcript: declined ? "" : SAMPLE_TRANSCRIPT,
    manual_notes: declined ? manualNotes : "",
    warning: !declined && confidence >= 70 && confidence < 85 ? "Review Recommended" : "",
    flagged_reason: "",
    created_at: new Date().toISOString(),
  };
}

function approveCall(callId) {
  const calls = getCalls();
  const idx = calls.findIndex(c => c.call_id === callId);
  if (idx < 0) return;
  calls[idx].review_status = "Approved";
  calls[idx].sync_status = "Synced";
  saveCalls(calls);

  const respondents = getRespondents();
  const rIdx = respondents.findIndex(r => r.agent_id === calls[idx].agent_id);
  if (rIdx >= 0) respondents[rIdx].review_status = "Approved";
  saveRespondents(respondents);

  showToast(`Record approved and synced to Google Sheet. Quota updated for ${calls[idx].conditions}.`, "success");
}

function flagCall(callId, reason) {
  const calls = getCalls();
  const idx = calls.findIndex(c => c.call_id === callId);
  if (idx < 0) return;
  calls[idx].review_status = "Flagged";
  calls[idx].flagged_reason = reason || "Other";
  saveCalls(calls);
  showToast("Record flagged.", "warn");
}

const NAV_ICONS = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`,
  campaign: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l18-8v18l-18-8z"/><path d="M7 11v6"/></svg>`,
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.86 19.86 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.86 19.86 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.92z"/></svg>`,
};

function renderSidebar(active) {
  const sidebar = document.querySelector(".sidebar nav");
  if (!sidebar) return;
  const isDash = active === "dashboard.html";
  const opTab = location.search.includes("tab=operation") || !location.search;
  const aiTab = location.search.includes("tab=ai");
  sidebar.innerHTML = [
    `<a class="${isDash ? "active" : ""}" href="dashboard.html?tab=operation"><span class="nav-icon">${NAV_ICONS.dashboard}</span>Bảng điều khiển</a>`,
    `<a class="sub ${isDash && opTab ? "active" : ""}" href="dashboard.html?tab=operation">Vận hành</a>`,
    `<a class="sub ${isDash && aiTab ? "active" : ""}" href="dashboard.html?tab=ai">Theo dõi AI</a>`,
    `<a class="${active === "campaign.html" ? "active" : ""}" href="campaign.html"><span class="nav-icon">${NAV_ICONS.campaign}</span>Chiến dịch</a>`,
    `<a class="${active === "call-records.html" ? "active" : ""}" href="call-records.html"><span class="nav-icon">${NAV_ICONS.phone}</span>Lịch sử cuộc gọi</a>`,
  ].join("");
}

function fillSelect(id, values, withAll = true) {
  const el = document.getElementById(id);
  if (!el) return;
  const opts = (withAll ? ['<option value="">All</option>'] : []).concat(values.map(v => `<option>${v}</option>`));
  el.innerHTML = opts.join("");
}

function getSelectedRespondent() {
  const id = localStorage.getItem(LS_KEYS.selectedRespondent);
  return getRespondents().find(r => r.agent_id === id);
}
function getSelectedCall() {
  const id = localStorage.getItem(LS_KEYS.selectedCall);
  return getCalls().find(c => c.call_id === id);
}

function getTimeRangeBounds(range) {
  if (!range) return null;
  const now = new Date();
  const end = new Date(now);
  const start = new Date(now);
  if (range === "today") {
    start.setHours(0, 0, 0, 0);
    end.setHours(23, 59, 59, 999);
    return { start, end };
  }
  if (range === "7d") {
    start.setDate(start.getDate() - 7);
    return { start, end };
  }
  if (range === "30d") {
    start.setDate(start.getDate() - 30);
    return { start, end };
  }
  return null;
}

function setupDashboard() {
  const s = calculateDashboardStats();
  const calls = getCalls();
  const tab = new URLSearchParams(location.search).get("tab") || "operation";
  document.getElementById("dash-op")?.classList.toggle("open", tab !== "ai");
  document.getElementById("dash-ai")?.classList.toggle("open", tab === "ai");
  document.getElementById("stats").innerHTML = [
    ["Đã sàng lọc", s.screened], ["Sẵn sàng gọi", s.ready], ["Đã gọi", s.called],
    ["Chờ duyệt", s.pending], ["Cần chú ý", s.flagged], ["Đã duyệt & Đồng bộ", s.approved],
  ].map(([k, v]) => `<div class="card"><div class="stat-label">${k}</div><div class="stat-value">${v}</div></div>`).join("");

  const q = calculateQuotaStats();
  const lowest = [...q].sort((a, b) => a.progress - b.progress)[0];
  document.getElementById("priority").innerHTML = `<p><strong>Ưu tiên hôm nay:</strong> ${lowest ? lowest.condition : "N/A"}</p><p class="muted">Chờ duyệt: ${s.pending} | Cần chú ý: ${s.flagged}</p>`;

  const highestBacklog = [...q].sort((a, b) => (b.pending + b.flagged) - (a.pending + a.flagged))[0];
  const bestProgress = [...q].sort((a, b) => b.progress - a.progress)[0];
  const syncRate = s.called ? Math.round((s.approved / s.called) * 100) : 0;

  const opsFocus = document.getElementById("opsFocus");
  if (opsFocus) {
    opsFocus.innerHTML = [
      `<div class="fancy-row"><span>Nhóm ưu tiên</span><strong>${lowest ? lowest.condition : "N/A"}</strong></div>`,
      `<div class="fancy-row"><span>Tồn đọng lớn nhất</span><strong>${highestBacklog ? highestBacklog.condition : "N/A"}</strong></div>`,
      `<div class="fancy-row"><span>Chờ duyệt + Cần chú ý</span><strong>${s.pending + s.flagged}</strong></div>`,
    ].join("");
  }

  const pipelineHealth = document.getElementById("pipelineHealth");
  if (pipelineHealth) {
    pipelineHealth.innerHTML = [
      `<div class="fancy-row"><span>Tiến độ tốt nhất</span><strong>${bestProgress ? `${bestProgress.condition} (${bestProgress.progress}%)` : "N/A"}</strong></div>`,
      `<div class="fancy-row"><span>Tỷ lệ duyệt đồng bộ</span><strong>${syncRate}%</strong></div>`,
      `<div class="fancy-row"><span>Sẵn sàng gọi</span><strong>${s.ready}</strong></div>`,
    ].join("");
  }

  const quotaChart = document.getElementById("quotaChart");
  if (quotaChart) {
    quotaChart.innerHTML = q.map(row => {
      const width = Math.max(4, row.progress);
      return `
      <div class="chart-row">
        <div class="chart-meta"><span>${row.condition}</span><strong>${row.approved}/${row.target} (${row.progress}%)</strong></div>
        <div class="chart-track"><div class="chart-fill" style="width:${width}%"></div></div>
        <div class="muted small">Còn thiếu: ${row.remaining} bản ghi duyệt</div>
      </div>`;
    }).join("");
  }

  const reviewCounts = {
    pending: calls.filter(c => c.review_status === "Pending Review").length,
    approved: calls.filter(c => c.review_status === "Approved").length,
    flagged: calls.filter(c => c.review_status === "Flagged").length,
  };
  const reviewTotal = Math.max(1, reviewCounts.pending + reviewCounts.approved + reviewCounts.flagged);

  const statusBars = document.getElementById("statusBars");
  if (statusBars) {
    const items = [
      ["Chờ duyệt", reviewCounts.pending, "var(--warn)"],
      ["Đã duyệt", reviewCounts.approved, "var(--ok)"],
      ["Cần chú ý", reviewCounts.flagged, "var(--bad)"],
    ];
    statusBars.innerHTML = items.map(([name, value, color]) => {
      const width = Math.max(4, Math.round((value / reviewTotal) * 100));
      return `
      <div class="chart-row">
        <div class="chart-meta"><span>${name}</span><strong>${value}</strong></div>
        <div class="chart-track"><div class="chart-fill" style="width:${width}%; background:${color};"></div></div>
      </div>`;
    }).join("");
  }

  const statusDonutLegend = document.getElementById("statusDonutLegend");
  if (statusDonutLegend) {
    const pendingRate = Math.round((reviewCounts.pending / reviewTotal) * 100);
    const approvedRate = Math.round((reviewCounts.approved / reviewTotal) * 100);
    const flaggedRate = Math.round((reviewCounts.flagged / reviewTotal) * 100);
    statusDonutLegend.innerHTML = [
      `<div class="fancy-row"><span>Tổng cuộc gọi đã review</span><strong>${reviewTotal}</strong></div>`,
      `<div class="fancy-row"><span>Chờ duyệt / Đã duyệt / Cần chú ý</span><strong>${pendingRate}% / ${approvedRate}% / ${flaggedRate}%</strong></div>`,
      `<div class="muted small">Công thức: tỷ lệ = số lượng trạng thái / tổng đã review</div>`,
    ].join("");
  }

  const confidenceBuckets = document.getElementById("confidenceBuckets");
  if (confidenceBuckets) {
    const high = calls.filter(c => c.confidence >= 85).length;
    const medium = calls.filter(c => c.confidence >= 70 && c.confidence <= 84).length;
    const low = calls.filter(c => c.confidence < 70).length;
    const lowRiskRate = reviewTotal ? Math.round((low / reviewTotal) * 100) : 0;
    confidenceBuckets.innerHTML = [
      `<div class="fancy-row"><span>Cao (>=85%)</span><strong>${high}</strong></div>`,
      `<div class="fancy-row"><span>Trung bình (70-84%)</span><strong>${medium}</strong></div>`,
      `<div class="fancy-row"><span>Thấp (&lt;70%)</span><strong>${low}</strong></div>`,
      `<div class="fancy-row"><span>Tỷ lệ rủi ro thấp</span><strong>${lowRiskRate}%</strong></div>`,
    ].join("");
  }

  const aiCheckBreakdown = document.getElementById("aiCheckBreakdown");
  if (aiCheckBreakdown) {
    const matched = calls.filter(c => c.ai_condition_check === "Matched").length;
    const mismatch = calls.filter(c => c.ai_condition_check === "Mismatch").length;
    const unclear = calls.filter(c => c.ai_condition_check === "Unclear").length;
    const qualityScore = reviewTotal ? Math.max(0, Math.round((matched / reviewTotal) * 100 - ((mismatch + unclear) / reviewTotal) * 30)) : 0;
    aiCheckBreakdown.innerHTML = [
      `<div class="fancy-row"><span>Khớp</span><strong>${matched}</strong></div>`,
      `<div class="fancy-row"><span>Không khớp</span><strong>${mismatch}</strong></div>`,
      `<div class="fancy-row"><span>Chưa rõ</span><strong>${unclear}</strong></div>`,
      `<div class="fancy-row"><span>Điểm chất lượng AI</span><strong>${qualityScore}/100</strong></div>`,
    ].join("");
  }

  const todaySnapshot = document.getElementById("todaySnapshot");
  if (todaySnapshot) {
    const completionRate = s.screened ? Math.round((s.called / s.screened) * 100) : 0;
    const highestGap = [...q].sort((a, b) => b.remaining - a.remaining)[0];
    const highestRiskCondition = [...q]
      .map(row => {
        const total = row.approved + row.pending + row.flagged;
        const riskRate = total ? Math.round((row.flagged / total) * 100) : 0;
        return { condition: row.condition, riskRate, total };
      })
      .sort((a, b) => b.riskRate - a.riskRate)[0];
    todaySnapshot.innerHTML = [
      `<div class="fancy-row"><span>Độ phủ sàng lọc</span><strong>${completionRate}%</strong></div>`,
      `<div class="fancy-row"><span>Đã hoàn tất gọi</span><strong>${s.called}</strong></div>`,
      `<div class="fancy-row"><span>Bản ghi đã đồng bộ</span><strong>${s.approved}</strong></div>`,
      `<div class="fancy-row"><span>Thiếu quota nhiều nhất</span><strong>${highestGap ? highestGap.condition : "N/A"}</strong></div>`,
      `<div class="fancy-row"><span>Rủi ro cần chú ý cao nhất</span><strong>${highestRiskCondition ? `${highestRiskCondition.condition} (${highestRiskCondition.riskRate}%)` : "N/A"}</strong></div>`,
    ].join("");
  }


  const aiMismatchChart = document.getElementById("aiMismatchChart");
  if (aiMismatchChart) {
    aiMismatchChart.innerHTML = q.map(row => {
      const condCalls = calls.filter(c => c.conditions === row.condition);
      const mismatch = condCalls.filter(c => c.ai_condition_check === "Mismatch" || c.ai_condition_check === "Unclear").length;
      const rate = condCalls.length ? Math.round((mismatch / condCalls.length) * 100) : 0;
      return `<div class="chart-row">
        <div class="chart-meta"><span>${row.condition}</span><strong>${rate}% không khớp (${mismatch}/${condCalls.length})</strong></div>
        <div class="chart-track"><div class="chart-fill" style="width:${Math.max(4, rate)}%;background:var(--bad)"></div></div>
      </div>`;
    }).join("");
  }

  const confidenceByStatus = document.getElementById("confidenceByStatus");
  if (confidenceByStatus) {
    const statuses = ["Pending Review", "Approved", "Flagged"];
    confidenceByStatus.innerHTML = statuses.map(name => {
      const subset = calls.filter(c => c.review_status === name);
      const avg = subset.length ? Math.round(subset.reduce((a, b) => a + (b.confidence || 0), 0) / subset.length) : 0;
      return `<div class="chart-row">
        <div class="chart-meta"><span>${name === "Pending Review" ? "Chờ duyệt" : name === "Approved" ? "Đã duyệt" : "Cần chú ý"}</span><strong>TB ${avg}% (${subset.length} cuộc gọi)</strong></div>
        <div class="chart-track"><div class="chart-fill" style="width:${Math.max(4, avg)}%;background:${name === "Approved" ? "var(--ok)" : name === "Flagged" ? "var(--bad)" : "var(--warn)"}"></div></div>
      </div>`;
    }).join("");
  }
}

function setupCampaign() {
  const container = document.getElementById("campaignCards");
  if (!container) return;
  const addBtn = document.getElementById("addCampaignBtn");
  const saveBtn = document.getElementById("saveCampaignBtn");
  const nameInput = document.getElementById("campaignNameInput");
  const descriptionInput = document.getElementById("campaignDescriptionInput");
  const targetInput = document.getElementById("campaignTargetInput");
  const startInput = document.getElementById("campaignStartInput");
  const endInput = document.getElementById("campaignEndInput");

  const escapeHtml = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const formatDt = (s) => {
    if (!s) return "";
    const d = new Date(s);
    if (isNaN(d)) return "";
    return d.toLocaleString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  const renderUserCampaigns = () => {
    const section = document.getElementById("userCampaignsSection");
    const grid = document.getElementById("userCampaignsGrid");
    if (!section || !grid) return;
    const items = getCampaigns();
    if (!items.length) { section.hidden = true; return; }
    section.hidden = false;
    grid.innerHTML = items.map(c => {
      const range = (c.start_at || c.end_at)
        ? `${formatDt(c.start_at) || "?"} → ${formatDt(c.end_at) || "?"}`
        : "";
      return `<div class="project-card" data-id="${escapeHtml(c.id)}">
        <div class="project-card-head">
          <strong>${escapeHtml(c.name)}</strong>
          ${c.target ? `<span class="badge b-info">0/${c.target}</span>` : ""}
        </div>
        <div class="chart-track"><div class="chart-fill" style="width:4%"></div></div>
        ${c.description ? `<p class="muted small" style="margin:8px 0 0;white-space:pre-wrap">${escapeHtml(c.description)}</p>` : ""}
        ${range ? `<div class="campaign-dates"><span class="campaign-dates-label">🗓 Thời gian</span><span>${escapeHtml(range)}</span></div>` : ""}
        <div class="actions" style="margin-top:10px;justify-content:flex-end">
          <button class="btn btn-danger del-campaign" data-id="${escapeHtml(c.id)}">Xoá</button>
        </div>
      </div>`;
    }).join("");
    grid.querySelectorAll(".del-campaign").forEach(btn => btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.dataset.id;
      saveCampaigns(getCampaigns().filter(x => x.id !== id));
      renderUserCampaigns();
      showToast("Đã xoá chiến dịch.", "success");
    }));
  };
  renderUserCampaigns();

  const quotaRows = calculateQuotaStats();
  container.innerHTML = quotaRows.map((row) => {
    const progress = Math.max(4, row.progress);
    return `<div class="project-card" data-condition="${row.condition}">
      <div class="project-card-head">
        <strong>${row.condition}</strong>
        <span class="badge b-info">${row.approved}/${row.target}</span>
      </div>
      <div class="chart-track"><div class="chart-fill" style="width:${progress}%"></div></div>
      <p class="muted small" style="margin:8px 0 0">Quota mặc định cho điều kiện này.</p>
      <div class="campaign-dates"><span class="campaign-dates-label">🗓 Trạng thái</span><span>Đang theo dõi liên tục</span></div>
      <div class="actions" style="margin-top:10px;justify-content:flex-end">
        <button class="btn btn-primary view-condition" data-condition="${row.condition}">Xem</button>
      </div>
    </div>`;
  }).join("");

  container.querySelectorAll(".view-condition").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      localStorage.setItem(LS_KEYS.selectedCampaignCondition, btn.dataset.condition);
      location.href = "respondents.html";
    });
  });

  addBtn?.addEventListener("click", () => {
    const now = Date.now();
    if (startInput && !startInput.value) startInput.value = new Date(now + 3600000).toISOString().slice(0, 16);
    if (endInput && !endInput.value) endInput.value = new Date(now + 7 * 24 * 3600000).toISOString().slice(0, 16);
    openModal("addCampaignModal");
  });

  saveBtn?.addEventListener("click", () => {
    const name = (nameInput?.value || "").trim();
    const description = (descriptionInput?.value || "").trim();
    const target = parseInt(targetInput?.value || "", 10);
    const startAt = startInput?.value || "";
    const endAt = endInput?.value || "";
    if (!name) {
      showToast("Vui lòng nhập tên chiến dịch.", "error");
      return;
    }
    if (!target || target < 1) {
      showToast("Vui lòng nhập mục tiêu số lượng (>=1).", "error");
      return;
    }
    if (startAt && endAt && new Date(endAt) <= new Date(startAt)) {
      showToast("Thời gian kết thúc phải sau thời gian bắt đầu.", "error");
      return;
    }
    const items = getCampaigns();
    items.push({
      id: `CMP-${Date.now()}`,
      name,
      description,
      target,
      start_at: startAt,
      end_at: endAt,
      created_at: new Date().toISOString(),
    });
    saveCampaigns(items);
    closeModal("addCampaignModal");
    if (nameInput) nameInput.value = "";
    if (descriptionInput) descriptionInput.value = "";
    if (targetInput) targetInput.value = "";
    if (startInput) startInput.value = "";
    if (endInput) endInput.value = "";
    renderUserCampaigns();
    showToast("Đã lưu chiến dịch.", "success");
  });
}
function setupScreening() {
  const run = document.getElementById("runScreeningBtn");
  const fileInput = document.getElementById("agentFile");
  run?.addEventListener("click", () => {
    if (!fileInput?.files?.length) return showToast("Please select a file first.", "error");
    openModal("processingModal");
    const steps = ["Uploading file...", "Validating Agent IDs...", "Matching respondent profiles...", "Generating Conditions...", "Screening completed."];
    const target = document.getElementById("processingSteps");
    target.innerHTML = "";
    let i = 0;
    const t = setInterval(() => {
      target.innerHTML += `<li>${steps[i]}</li>`;
      i++;
      if (i === steps.length) {
        clearInterval(t);
        writeLS(LS_KEYS.screening, MOCK_SCREENING_RESULTS);
        showToast("Screening completed", "success");
        setTimeout(() => { location.href = "screening-result.html"; }, 700);
      }
    }, 700);
  });
}

function setupScreeningResult() {
  const results = readLS(LS_KEYS.screening, []);
  if (!results.length) {
    document.getElementById("resultTableWrap").innerHTML = '<div class="empty">Chưa có kết quả screening. Hãy tải tệp Agent ID để bắt đầu.</div>';
    return;
  }
  const matched = results.filter(r => r.screening_status === "Matched").length;
  const notFound = results.length - matched;
  document.getElementById("summaryCards").innerHTML = `<div class="card"><div class="stat-label">Total uploaded</div><div class="stat-value">${results.length}</div></div><div class="card"><div class="stat-label">Matched</div><div class="stat-value">${matched}</div></div><div class="card"><div class="stat-label">Not Found</div><div class="stat-value">${notFound}</div></div>`;

  const body = results.map(r => `<tr style="${r.screening_status === "Not Found" ? "background:#f8fafc;color:#64748b;" : ""}"><td>${r.agent_id}</td><td>${r.username ?? "-"}</td><td>${r.age ?? "-"}</td><td>${r.city_name ?? "-"}</td><td>${r.gender ?? "-"}</td><td>${r.conditions ?? "-"}</td><td>${statusBadge(r.screening_status)}</td></tr>`).join("");
  document.getElementById("resultTableBody").innerHTML = body;

  document.getElementById("saveMatchedBtn")?.addEventListener("click", () => {
    const respondents = results.filter(r => r.screening_status === "Matched").map(r => ({ ...r, call_status: "Ready", review_status: "Not Started" }));
    saveRespondents(respondents);
    showToast("Respondents saved", "success");
    setTimeout(() => location.href = "respondents.html", 600);
  });
}
function setupRespondents() {
  const data = getRespondents();
  if (!data.length) return document.getElementById("respondentWrap").innerHTML = '<div class="empty">Chưa có người tham gia. Hãy chạy Screening trước.</div>';

  const startInlineBtn = document.getElementById("startScreeningInlineBtn");
  const runInlineBtn = document.getElementById("runInlineScreeningBtn");
  const inlineFileInput = document.getElementById("inlineAgentFile");
  const inlineSteps = document.getElementById("inlineProcessingSteps");

  startInlineBtn?.addEventListener("click", () => {
    if (inlineSteps) inlineSteps.innerHTML = "";
    openModal("screeningInlineModal");
  });

  runInlineBtn?.addEventListener("click", () => {
    if (!inlineFileInput?.files?.length) return showToast("Vui lòng chọn tệp trước.", "error");
    if (inlineSteps) inlineSteps.innerHTML = "";

    const steps = [
      "Đang tải tệp...",
      "Đang kiểm tra Agent ID...",
      "Đang đối soát hồ sơ...",
      "Đang gán điều kiện...",
      "Hoàn tất screening.",
    ];

    let i = 0;
    const t = setInterval(() => {
      if (inlineSteps) inlineSteps.innerHTML += `<li>${steps[i]}</li>`;
      i++;
      if (i === steps.length) {
        clearInterval(t);
        writeLS(LS_KEYS.screening, MOCK_SCREENING_RESULTS);

        const previous = getRespondents();
        const previousMap = new Map(previous.map(r => [r.agent_id, r]));
        const merged = MOCK_SCREENING_RESULTS
          .filter(r => r.screening_status === "Matched")
          .map(r => {
            const old = previousMap.get(r.agent_id);
            return {
              ...r,
              call_status: old?.call_status || "Ready",
              review_status: old?.review_status || "Not Started",
            };
          });
        saveRespondents(merged);

        closeModal("screeningInlineModal");
        showToast("Đã hoàn tất screening và cập nhật danh sách.", "success");
        setTimeout(() => location.reload(), 450);
      }
    }, 650);
  });

  const headerState = { agent: "", name: "", age: "", city: "", gender: "", interview: "", review: "" };
  const getInterviewStatus = (call) => (!call ? "" : (call.consent_status === "Accepted" ? "Đồng ý phỏng vấn" : "Từ chối phỏng vấn"));
  const scopedCondition = localStorage.getItem(LS_KEYS.selectedCampaignCondition) || "";

  const render = () => {
    const callsMap = new Map(getCalls().map(c => [c.agent_id, c]));

    const filtered = data.filter(r => {
      const call = callsMap.get(r.agent_id);
      const interviewStatus = getInterviewStatus(call);
      return (!scopedCondition || r.conditions === scopedCondition)
        && (!headerState.agent || r.agent_id === headerState.agent)
        && (!headerState.name || (r.username || "") === headerState.name)
        && (!headerState.age || String(r.age || "") === headerState.age)
        && (!headerState.city || (r.city_name || "") === headerState.city)
        && (!headerState.gender || (r.gender || "") === headerState.gender)
        && (!headerState.interview || interviewStatus === headerState.interview)
        && (!headerState.review || (r.review_status || "") === headerState.review);
    });

    document.getElementById("respondentBody").innerHTML = filtered.map(r => {
      const call = callsMap.get(r.agent_id);
      const interviewStatus = getInterviewStatus(call);
      const interviewBadge = interviewStatus === "Đồng ý phỏng vấn"
        ? '<span class="badge b-ok">Đồng ý phỏng vấn</span>'
        : (interviewStatus === "Từ chối phỏng vấn" ? '<span class="badge b-neutral">Từ chối phỏng vấn</span>' : "");
      const showCallAgain = r.call_status !== "Ready" && interviewStatus === "Từ chối phỏng vấn";
      return `<tr><td><a href="#" data-agent="${r.agent_id}" class="open-call">${r.agent_id}</a></td><td>${r.username}</td><td>${r.age}</td><td>${r.city_name}</td><td>${r.gender}</td><td>${interviewBadge}</td><td>${statusBadge(r.review_status)}</td><td>${r.call_status === "Ready" ? `<button class="btn btn-primary start-call" data-agent="${r.agent_id}">Gọi</button>` : `<div class="inline-actions"><button class="btn btn-secondary view-call" data-agent="${r.agent_id}">Xem cuộc gọi</button>${showCallAgain ? `<button class="btn btn-primary call-again" data-agent="${r.agent_id}">Gọi lại</button>` : ""}</div>`}</td></tr>`;
    }).join("");

    const kpiCards = document.getElementById("respondentKpiCards");
    const kpiChart = document.getElementById("respondentKpiChart");
    if (kpiCards || kpiChart) {
      const callsInScope = filtered.map(r => callsMap.get(r.agent_id)).filter(Boolean);
      const accepted = callsInScope.filter(c => c.consent_status === "Accepted").length;
      const declined = callsInScope.filter(c => c.consent_status === "Declined").length;
      const calledCount = filtered.filter(r => r.call_status !== "Ready").length;
      const total = filtered.length;
      const waiting = Math.max(0, total - calledCount);
      const targetCondition = scopedCondition || (filtered[0]?.conditions ?? "");
      const quotaRow = getQuota().find(q => q.condition === targetCondition);
      const target = quotaRow?.target ?? total;
      if (kpiCards) {
        const pct = target ? Math.round((accepted / target) * 100) : 0;
        kpiCards.innerHTML = `
          <div class="kpi-big">
            <div class="kpi-big-value">${accepted}<span class="kpi-big-target">/${target}</span></div>
            <div class="kpi-big-label">Người đồng ý phỏng vấn${targetCondition ? ` · ${targetCondition}` : ""}</div>
            <div class="chart-track" style="margin-top:10px"><div class="chart-fill" style="width:${Math.max(4, pct)}%"></div></div>
            <div class="muted small" style="margin-top:6px">${pct}% mục tiêu chiến dịch</div>
          </div>`;
      }
      if (kpiChart) {
        const slices = [
          { label: "Đồng ý phỏng vấn", value: accepted, color: "var(--accent)" },
          { label: "Từ chối phỏng vấn", value: declined, color: "#1c171a" },
          { label: "Chưa gọi", value: waiting, color: "var(--pink-200)" },
        ].filter(s => s.value > 0);
        const sum = slices.reduce((a, s) => a + s.value, 0);
        const size = 160, r = 70, cx = size / 2, cy = size / 2;
        let acc = 0;
        const paths = sum
          ? slices.map(s => {
              const startAngle = (acc / sum) * 2 * Math.PI;
              acc += s.value;
              const endAngle = (acc / sum) * 2 * Math.PI;
              const large = endAngle - startAngle > Math.PI ? 1 : 0;
              const x1 = cx + r * Math.sin(startAngle), y1 = cy - r * Math.cos(startAngle);
              const x2 = cx + r * Math.sin(endAngle), y2 = cy - r * Math.cos(endAngle);
              if (slices.length === 1) {
                return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${s.color}"/>`;
              }
              return `<path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z" fill="${s.color}"/>`;
            }).join("")
          : `<circle cx="${cx}" cy="${cy}" r="${r}" fill="var(--border)"/>`;
        const legend = slices.length
          ? slices.map(s => `<div class="pie-legend-row"><span class="pie-dot" style="background:${s.color}"></span><span>${s.label}</span><strong>${s.value}${sum ? ` (${Math.round((s.value / sum) * 100)}%)` : ""}</strong></div>`).join("")
          : '<div class="muted small">Chưa có dữ liệu trong phạm vi này.</div>';
        kpiChart.innerHTML = `<div class="pie-wrap"><svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="flex-shrink:0">${paths}</svg><div class="pie-legend">${legend}</div></div>`;
      }
    }

    buildHeaderMenu("menu-respondents-agent", data.map(x => x.agent_id), headerState.agent, (v) => { headerState.agent = v; render(); });
    buildHeaderMenu("menu-respondents-name", data.map(x => x.username || ""), headerState.name, (v) => { headerState.name = v; render(); });
    buildHeaderMenu("menu-respondents-age", data.map(x => String(x.age || "")), headerState.age, (v) => { headerState.age = v; render(); });
    buildHeaderMenu("menu-respondents-city", data.map(x => x.city_name || ""), headerState.city, (v) => { headerState.city = v; render(); });
    buildHeaderMenu("menu-respondents-gender", data.map(x => x.gender || ""), headerState.gender, (v) => { headerState.gender = v; render(); });
    buildHeaderMenu("menu-respondents-interview", data.map(x => getInterviewStatus(callsMap.get(x.agent_id))), headerState.interview, (v) => { headerState.interview = v; render(); });
    buildHeaderMenu("menu-respondents-review", data.map(x => x.review_status || ""), headerState.review, (v) => { headerState.review = v; render(); });

    document.querySelectorAll(".open-call,.start-call,.view-call,.call-again").forEach(el => el.addEventListener("click", (e) => {
      e.preventDefault();
      const agent = e.currentTarget.dataset.agent;
      if (e.currentTarget.classList.contains("view-call")) {
        const call = getCalls().find(c => c.agent_id === agent);
        if (!call) {
          showToast("Chưa có cuộc gọi hoàn tất cho Agent ID này.", "warn");
          return;
        }
        setSelectedCall(call.call_id);
        location.href = "call-detail.html";
        return;
      }
      setSelectedRespondent(agent);
      location.href = "call-workspace.html";
    }));
  };

  document.querySelectorAll('.th-filter-btn[data-table="respondents"]').forEach(btn => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const col = btn.dataset.col;
    const menu = document.getElementById(`menu-respondents-${col}`);
    const willOpen = !menu.classList.contains("open");
    closeAllHeaderMenus();
    if (willOpen) menu.classList.add("open");
  }));
  document.addEventListener("click", closeAllHeaderMenus);
  document.getElementById("exportXlsxBtn")?.addEventListener("click", () => {
    const calls = getCalls().filter(c => c.consent_status === "Accepted" && (!scopedCondition || c.conditions === scopedCondition));
    const rows = Array.from(new Map(calls.map(c => [c.agent_id, c])).values()).map(c => ({
      "Agent ID": c.agent_id,
      "Trạng thái phỏng vấn": "Đồng ý phỏng vấn",
      "Condition": c.conditions,
      "Date & Time": c.created_at ? new Date(c.created_at).toLocaleString() : "",
    }));
    if (!rows.length) return showToast("Chiến dịch này chưa có ai đồng ý phỏng vấn.", "warn");
    if (typeof XLSX === "undefined") return showToast("XLSX library not loaded.", "error");
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "Danh sách đồng ý");
    XLSX.writeFile(wb, `accepted-interviews-${Date.now()}.xlsx`);
    showToast("Đã xuất XLSX thành công.", "success");
  });
  render();
}

function setupCallWorkspace() {
  const respondent = getSelectedRespondent();
  if (!respondent) return document.getElementById("workspaceWrap").innerHTML = '<div class="empty">Chưa chọn người tham gia. Vui lòng quay lại danh sách.</div>';

  document.getElementById("profileCard").innerHTML = `<p><strong>Agent ID:</strong> ${respondent.agent_id}</p><p><strong>Họ và tên:</strong> ${respondent.username}</p><p><strong>Tuổi:</strong> ${respondent.age}</p><p><strong>Thành phố:</strong> ${respondent.city_name}</p><p><strong>Giới tính:</strong> ${respondent.gender}</p><p><strong>Điều kiện:</strong> ${respondent.conditions}</p>`;
  document.getElementById("phoneCard").innerHTML = `<p><strong>Extension:</strong> 102</p><p><strong>Mục tiêu gọi:</strong> ${respondent.agent_id}</p><p><strong>Số điện thoại:</strong> Ẩn</p><p><strong>Chế độ gọi:</strong> Tích hợp Desk Phone</p>`;

  let callState = "idle";
  let consentStatus = null;
  let finalizing = false;

  const startBtn = document.getElementById("startCallBtn");
  const endBtn = document.getElementById("endCallBtn");
  const viewBtn = document.getElementById("viewDetailBtn");
  const consentCard = document.getElementById("consentCard");
  const consentBody = document.getElementById("consentBody");
  const manualNotesCard = document.getElementById("manualNotesCard");
  const recIndicator = document.getElementById("recIndicator");

  const pushTimeline = txt => { const ul = document.getElementById("timeline"); ul.innerHTML += `<li>${txt}</li>`; };

  const onAccept = () => {
    if (callState !== "in-call") return;
    consentStatus = "Accepted";
    callState = "consent-accepted";
    consentBody.innerHTML = '<div class="banner banner-success">✓ Đã đồng ý ghi âm — Đang ghi âm</div>';
    recIndicator.hidden = false;
    pushTimeline("Đã đồng ý ghi âm - bắt đầu ghi");
  };

  const onDecline = () => {
    if (callState !== "in-call") return;
    consentStatus = "Declined";
    callState = "consent-declined";
    consentBody.innerHTML = '<div class="banner banner-muted">Từ chối ghi âm — Ghi âm TẮT, ghi chú thủ công bên dưới</div>';
    manualNotesCard.hidden = false;
    pushTimeline("Từ chối ghi âm - tiếp tục mà không ghi âm");
  };

  startBtn.addEventListener("click", () => {
    if (callState !== "idle" && callState !== "ended") return;
    callState = "dialing";
    consentStatus = null;
    finalizing = false;
    document.getElementById("timeline").innerHTML = "";
    consentCard.hidden = true;
    manualNotesCard.hidden = true;
    recIndicator.hidden = true;
    viewBtn.style.display = "none";
    startBtn.disabled = true;
    const steps = ["Sẵn sàng", "Đang kết nối desk phone", "Desk phone đã kết nối", `Đang gọi ${respondent.agent_id}`, "Đang trong cuộc gọi"];
    steps.forEach((t, i) => setTimeout(() => {
      pushTimeline(t);
      if (i === steps.length - 1) {
        callState = "in-call";
        consentCard.hidden = false;
        consentBody.innerHTML = `<p class="small">Vui lòng đọc kịch bản sau cho người tham gia và ghi nhận phản hồi của họ:</p><blockquote class="consent-script">"Xin chào anh/chị, cuộc gọi này có thể được ghi âm cho mục đích nghiên cứu và đảm bảo chất lượng. Anh/chị có đồng ý cho phép ghi âm cuộc trò chuyện này không ạ?"</blockquote><div class="actions" style="margin-top:8px"><button id="consentAcceptBtn" class="btn btn-success">Người tham gia đồng ý</button><button id="consentDeclineBtn" class="btn btn-danger">Người tham gia từ chối</button></div>`;
        document.getElementById("consentAcceptBtn").addEventListener("click", onAccept);
        document.getElementById("consentDeclineBtn").addEventListener("click", onDecline);
      }
    }, i * 400));
  });

  const finalizeCall = () => {
    if (finalizing) return;
    finalizing = true;
    endBtn.disabled = true;
    recIndicator.hidden = true;
    callState = "ending";
    const isAccepted = consentStatus === "Accepted";
    const steps = isAccepted
      ? ["Cuộc gọi kết thúc", "Đã thu bản ghi", "Đang tạo transcript", "Đang trích xuất dữ liệu", "Sẵn sàng review"]
      : ["Cuộc gọi kết thúc", "Đã lưu ghi chú thủ công", "Sẵn sàng review"];
    steps.forEach((t, i) => setTimeout(() => pushTimeline(t), i * 450));
    const totalMs = steps.length * 450 + 200;
    setTimeout(() => {
      const notes = document.getElementById("manualNotes")?.value || "";
      const call = createMockCallFromRespondent(respondent, consentStatus || "Declined", notes);
      const calls = getCalls(); calls.push(call); saveCalls(calls);
      const respondents = getRespondents();
      const idx = respondents.findIndex(r => r.agent_id === respondent.agent_id);
      if (idx >= 0) { respondents[idx].call_status = "Called"; respondents[idx].review_status = call.review_status; saveRespondents(respondents); }
      setSelectedCall(call.call_id);
      viewBtn.style.display = "inline-block";
      callState = "ended";
      showToast("Đã hoàn tất cuộc gọi.", "success");
    }, totalMs);
  };

  endBtn.addEventListener("click", () => {
    if (callState === "idle" || callState === "dialing" || callState === "ending" || callState === "ended") return;
    if (consentStatus === null) {
      openModal("endWithoutConsentModal");
      return;
    }
    finalizeCall();
  });

  document.getElementById("confirmEndNoConsentBtn").addEventListener("click", () => {
    closeModal("endWithoutConsentModal");
    consentStatus = "Declined";
    callState = "consent-declined";
    consentBody.innerHTML = '<div class="banner banner-muted">Từ chối ghi âm — Ghi âm TẮT</div>';
    pushTimeline("Từ chối ghi âm - tiếp tục mà không ghi âm");
    finalizeCall();
  });

  viewBtn.addEventListener("click", () => location.href = "call-detail.html");
}

function setupCallRecords() {
  const data = getCalls();
  if (!data.length) return document.getElementById("recordsWrap").innerHTML = '<div class="empty">Chưa có cuộc gọi hoàn tất. Hãy bắt đầu gọi từ danh sách người tham gia.</div>';

  const headerState = { callId: "", agentId: "", name: "", consent: "", aiCheck: "", confidence: "", callStatus: "", reviewStatus: "", syncStatus: "" };

  const render = () => {
    const rows = data.filter(x =>
      (!headerState.callId || x.call_id === headerState.callId)
        && (!headerState.agentId || x.agent_id === headerState.agentId)
        && (!headerState.name || (x.username || "") === headerState.name)
        && (!headerState.consent || (x.consent_status || "") === headerState.consent)
        && (!headerState.aiCheck || (x.ai_condition_check || "") === headerState.aiCheck)
        && (!headerState.confidence || `${x.confidence}%` === headerState.confidence)
        && (!headerState.callStatus || (x.call_status || "") === headerState.callStatus)
        && (!headerState.reviewStatus || (x.review_status || "") === headerState.reviewStatus)
        && (!headerState.syncStatus || (x.sync_status || "") === headerState.syncStatus)
    );

    document.getElementById("recordsBody").innerHTML = rows.map(x => {
      const declined = x.consent_status === "Declined";
      const consentBadge = declined
        ? '<span class="badge b-bad">Từ chối</span>'
        : '<span class="badge b-ok">Đồng ý</span>';
      const confDisplay = declined ? "—" : `${x.confidence}%`;
      const aiDisplay = declined ? '<span class="badge b-neutral">—</span>' : statusBadge(x.ai_condition_check);
      return `<tr><td>${x.call_id}</td><td>${x.agent_id}</td><td>${x.username}</td><td>${consentBadge}</td><td>${aiDisplay}</td><td>${confDisplay}</td><td>${statusBadge(x.call_status)}</td><td>${statusBadge(x.review_status)}</td><td>${statusBadge(x.sync_status)}</td><td><button data-call="${x.call_id}" class="btn btn-primary review-btn">Xem review</button></td></tr>`;
    }).join("");
    buildHeaderMenu("menu-records-callId", data.map(x => x.call_id), headerState.callId, (v) => { headerState.callId = v; render(); });
    buildHeaderMenu("menu-records-agentId", data.map(x => x.agent_id), headerState.agentId, (v) => { headerState.agentId = v; render(); });
    buildHeaderMenu("menu-records-name", data.map(x => x.username || ""), headerState.name, (v) => { headerState.name = v; render(); });
    buildHeaderMenu("menu-records-consent", data.map(x => x.consent_status || ""), headerState.consent, (v) => { headerState.consent = v; render(); });
    buildHeaderMenu("menu-records-aiCheck", data.map(x => x.ai_condition_check || ""), headerState.aiCheck, (v) => { headerState.aiCheck = v; render(); });
    buildHeaderMenu("menu-records-confidence", data.map(x => `${x.confidence}%`), headerState.confidence, (v) => { headerState.confidence = v; render(); });
    buildHeaderMenu("menu-records-callStatus", data.map(x => x.call_status || ""), headerState.callStatus, (v) => { headerState.callStatus = v; render(); });
    buildHeaderMenu("menu-records-reviewStatus", data.map(x => x.review_status || ""), headerState.reviewStatus, (v) => { headerState.reviewStatus = v; render(); });
    buildHeaderMenu("menu-records-syncStatus", data.map(x => x.sync_status || ""), headerState.syncStatus, (v) => { headerState.syncStatus = v; render(); });
    document.querySelectorAll(".review-btn").forEach(btn => btn.addEventListener("click", e => { setSelectedCall(e.currentTarget.dataset.call); location.href = "call-detail.html"; }));
  };

  document.querySelectorAll('.th-filter-btn[data-table="records"]').forEach(btn => btn.addEventListener("click", (e) => {
    e.stopPropagation();
    const col = btn.dataset.col;
    const menu = document.getElementById(`menu-records-${col}`);
    const willOpen = !menu.classList.contains("open");
    closeAllHeaderMenus();
    if (willOpen) menu.classList.add("open");
  }));
  document.addEventListener("click", closeAllHeaderMenus);
  render();
}

function setupCallDetail() {
  const call = getSelectedCall();
  if (!call) return document.getElementById("detailWrap").innerHTML = '<div class="empty">Chưa chọn cuộc gọi. Vui lòng mở từ Lịch sử cuộc gọi.</div>';

  const declined = call.consent_status === "Declined";
  const consentBadge = declined ? `<span class="badge b-bad">Từ chối ghi âm</span>` : `<span class="badge b-ok">Đồng ý ghi âm</span>`;
  document.getElementById("detailHeader").innerHTML = `<div><strong>${call.call_id}</strong> | Agent ${call.agent_id}</div><div>${statusBadge(call.review_status)} ${declined ? '<span class="badge b-neutral">Không ghi âm</span>' : statusBadge(call.confidence + "%")} ${consentBadge}</div>`;
  document.getElementById("profileSummary").innerHTML = `<p><strong>Agent ID:</strong> ${call.agent_id}</p><p><strong>Họ và tên:</strong> ${call.username}</p><p><strong>Tuổi:</strong> ${call.age}</p><p><strong>Thành phố:</strong> ${call.city_name}</p><p><strong>Giới tính:</strong> ${call.gender}</p><p><strong>Điều kiện:</strong> ${call.conditions}</p><p><strong>Kết quả kiểm tra AI:</strong> ${declined ? "— (không có bản ghi)" : call.ai_condition_check}</p><p><strong>Độ tin cậy:</strong> ${declined ? "—" : call.confidence + "%"}</p><p><strong>Trạng thái đồng ý:</strong> ${declined ? "Từ chối" : "Đồng ý"}</p>`;

  const declinedBanner = document.getElementById("declinedBanner");
  const audioBlock = document.getElementById("audioBlock");
  const transcriptTitle = document.getElementById("transcriptTitle");
  const transcriptEl = document.getElementById("transcript");
  const extractedTitle = document.getElementById("extractedFormTitle");
  const transcriptCard = transcriptEl ? transcriptEl.closest(".card") : null;

  if (declined) {
    if (declinedBanner) declinedBanner.hidden = false;
    if (extractedTitle) extractedTitle.innerHTML = 'Biểu mẫu dữ liệu trích xuất <span class="muted small">(nhập tay — không có trích xuất AI)</span>';
    if (transcriptCard) {
      const safeNotes = (call.manual_notes || "(Không có ghi chú thủ công nào được lưu cho cuộc gọi này.)")
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
      transcriptCard.innerHTML = `<h3>Ghi chú thủ công <span class="muted small">(Từ chối ghi âm)</span></h3><div id="transcript" class="manual-notes-view">${safeNotes}</div>`;
    }
  } else {
    if (audioBlock) audioBlock.hidden = false;
    if (transcriptTitle) transcriptTitle.textContent = "Transcript";
    transcriptEl.classList.add("transcript");
    transcriptEl.classList.remove("manual-notes-view");
    transcriptEl.textContent = call.transcript;
  }
  document.getElementById("use_case_mentioned").value = call.use_case_mentioned || "";
  document.getElementById("available_time").value = call.available_time || "";
  document.getElementById("special_note").value = call.special_note || "";

  const warnings = [];
  if (declined) {
    warnings.push('<div class="warning">Người tham gia từ chối ghi âm — không có audio/transcript/AI check. Vui lòng review dựa trên ghi chú thủ công.</div>');
  } else {
    if (call.confidence < 70) warnings.push('<div class="warning bad">Tự động gắn cờ: độ tin cậy dưới 70%.</div>');
    if (call.ai_condition_check === "Mismatch") warnings.push('<div class="warning bad">Cảnh báo: Điều kiện không khớp.</div>');
    if (call.ai_condition_check === "Unclear") warnings.push('<div class="warning bad">Cảnh báo: Điều kiện chưa rõ.</div>');
    if (call.confidence >= 70 && call.confidence <= 84) warnings.push('<div class="warning">Khuyến nghị review (độ tin cậy 70-84%).</div>');
  }
  document.getElementById("warnings").innerHTML = warnings.join("");

  document.getElementById("saveCallChangesBtn").onclick = () => {
    const calls = getCalls();
    const idx = calls.findIndex(c => c.call_id === call.call_id);
    if (idx < 0) return;
    calls[idx].use_case_mentioned = document.getElementById("use_case_mentioned").value;
    calls[idx].available_time = document.getElementById("available_time").value;
    calls[idx].special_note = document.getElementById("special_note").value;
    saveCalls(calls);
    showToast("Changes saved", "success");
  };

  document.getElementById("approveCallBtn").onclick = () => { approveCall(call.call_id); setTimeout(() => location.reload(), 400); };
  document.getElementById("flagCallBtn").onclick = () => openModal("flagModal");
  document.getElementById("confirmFlagBtn").onclick = () => { flagCall(call.call_id, document.getElementById("flagReason").value); closeModal("flagModal"); setTimeout(() => location.reload(), 300); };
}

function setupQuota() {
  const rows = calculateQuotaStats();
  const totalTarget = rows.reduce((a, b) => a + b.target, 0);
  const totalApproved = rows.reduce((a, b) => a + b.approved, 0);
  document.getElementById("overall").textContent = `${totalApproved} / ${totalTarget}`;
  const lowest = [...rows].sort((a, b) => a.progress - b.progress)[0];
  document.getElementById("recommended").textContent = lowest ? lowest.condition : "N/A";

  document.getElementById("quotaBody").innerHTML = rows.map(r => `<tr><td>${r.condition}</td><td>${r.target}</td><td>${r.approved}</td><td>${r.pending}</td><td>${r.flagged}</td><td>${r.remaining}</td><td>${r.progress}%</td></tr>`).join("");
}

function resetDemoData() {
  localStorage.removeItem(LS_KEYS.screening);
  localStorage.removeItem(LS_KEYS.respondents);
  localStorage.removeItem(LS_KEYS.calls);
  writeLS(LS_KEYS.quota, DEFAULT_QUOTA);
  localStorage.removeItem(LS_KEYS.selectedRespondent);
  localStorage.removeItem(LS_KEYS.selectedCall);
  showToast("Demo data reset completed", "success");
}

function setupSettings() {
  document.getElementById("resetBtn")?.addEventListener("click", resetDemoData);
}

document.addEventListener("click", (e) => {
  if (e.target.matches("[data-close]")) closeModal(e.target.getAttribute("data-close"));
});

document.addEventListener("DOMContentLoaded", () => {
  initMockData();
  const page = document.body.dataset.page;
  if (page && page !== "index") renderSidebar(page);

  if (page === "dashboard.html") setupDashboard();
  if (page === "campaign.html") setupCampaign();
  if (page === "screening.html") setupScreening();
  if (page === "screening-result.html") setupScreeningResult();
  if (page === "respondents.html") setupRespondents();
  if (page === "call-workspace.html") setupCallWorkspace();
  if (page === "call-records.html") setupCallRecords();
  if (page === "call-detail.html") setupCallDetail();
  if (page === "quota.html") setupQuota();
  if (page === "settings.html") setupSettings();

  document.querySelectorAll(".reset-demo").forEach(btn => btn.addEventListener("click", resetDemoData));
});





















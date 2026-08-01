/* ============================================================
   Med ID — Application Logic
   ============================================================ */

/* ---------------- Utilities ---------------- */
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function nowStr() {
  return new Date().toLocaleString("en-MY", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
}
function todayStr() {
  return new Date().toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) { toast = document.createElement("div"); toast.className = "toast"; document.body.appendChild(toast); }
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove("show"), 2800);
}

function openModal(html) {
  closeModal();
  const ov = document.createElement("div");
  ov.className = "modal-overlay"; ov.id = "modal-overlay";
  ov.innerHTML = `<div class="modal">${html}</div>`;
  ov.addEventListener("click", e => { if (e.target === ov) closeModal(); });
  document.body.appendChild(ov);
}
function closeModal() { const m = $("modal-overlay"); if (m) m.remove(); }

function showConfirm(title, message, onYes, yesLabel) {
  openModal(`
    <h3>${esc(title)}</h3>
    <p>${esc(message)}</p>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" id="confirm-yes">${esc(yesLabel || "Confirm")}</button>
    </div>`);
  $("confirm-yes").onclick = () => { closeModal(); onYes(); };
}

/* ---------------- Session state ---------------- */
function getState() {
  let s = null;
  try { s = JSON.parse(sessionStorage.getItem("medid_state")); } catch (e) {}
  if (!s) {
    s = {
      addedVisits: {}, medOverrides: {}, conditionAdds: {},
      referrals: JSON.parse(JSON.stringify(SEED_REFERRALS)),
      caregivers: JSON.parse(JSON.stringify(SEED_CAREGIVERS)),
      prevActions: {}, notifications: {}, lastGenerated: {}
    };
    setState(s);
  }
  return s;
}
function setState(s) { sessionStorage.setItem("medid_state", JSON.stringify(s)); }

function getPatient(ic) {
  const base = PATIENTS.find(p => p.ic === ic);
  if (!base) return null;
  const s = getState();
  const p = JSON.parse(JSON.stringify(base));
  p.visits = p.visits.concat(s.addedVisits[ic] || []);
  if (s.medOverrides[ic]) p.medications = s.medOverrides[ic];
  if (s.conditionAdds[ic]) p.conditions = p.conditions.concat(s.conditionAdds[ic]);
  return p;
}

function addNotification(ic, text) {
  const s = getState();
  (s.notifications[ic] = s.notifications[ic] || []).unshift({ time: nowStr(), text });
  setState(s);
}

/* ---------------- Doctor auth & session ---------------- */
function currentDoctor() { return findDoctor(sessionStorage.getItem("medid_doctor") || ""); }

function requireDoctor() {
  if (!currentDoctor()) { window.location.href = "doctor.html"; return false; }
  return true;
}

function fillDoctorNav() {
  const d = currentDoctor(); if (!d) return;
  document.querySelectorAll(".js-doc-name").forEach(el => el.textContent = d.name);
  document.querySelectorAll(".js-doc-clinic").forEach(el => el.textContent = d.clinic);
}

function doctorCheckCredentials() {
  const mmc = $("doc-mmc").value.trim();
  const pw = $("doc-password").value;
  const err = $("doc-login-error"); err.textContent = "";
  if (!mmc || !pw) { err.textContent = "Enter your MMC ID and password."; return; }
  const d = findDoctor(mmc);
  if (!d || d.password !== pw) { err.textContent = "Incorrect MMC ID or password. Please try again."; return; }
  sessionStorage.setItem("medid_pending_doctor", d.mmcId);
  const masked = d.phone.slice(0, 4) + "***" + d.phone.slice(-4);
  $("doc-masked-phone").textContent = masked;
  $("doc-cred-step").classList.add("hidden");
  $("doc-2fa-step").classList.remove("hidden");
}

function doctorSend2FA() {
  const d = findDoctor(sessionStorage.getItem("medid_pending_doctor"));
  if (!d) return;
  $("doc-sms").classList.remove("hidden");
  $("doc-sms-code").textContent = d.code;
  $("doc-verify-block").classList.remove("hidden");
  showToast("Verification code sent to " + $("doc-masked-phone").textContent);
}

function doctorVerify2FA() {
  const d = findDoctor(sessionStorage.getItem("medid_pending_doctor"));
  const err = $("doc-login-error2");
  const code = $("doc-code").value.trim();
  if (!code) { err.textContent = "Enter the 6-digit verification code."; return; }
  if (!d || code !== d.code) { err.textContent = "The verification code is incorrect."; return; }
  sessionStorage.setItem("medid_doctor", d.mmcId);
  sessionStorage.removeItem("medid_pending_doctor");
  window.location.reload();
}

function logoutDoctor() {
  showConfirm("Log out", "End your session and return to the home page?", () => {
    sessionStorage.removeItem("medid_doctor");
    sessionStorage.removeItem("medid_selected");
    window.location.href = "index.html";
  }, "Log Out");
}

/* ---------------- Patient auth & session ---------------- */
function currentPatientIc() { return sessionStorage.getItem("medid_patient") || ""; }
function requirePatient() {
  if (!getPatient(currentPatientIc())) { window.location.href = "patient-login.html"; return false; }
  return true;
}
function patientRequestTac() {
  const ic = $("pat-ic").value.trim();
  const err = $("pat-login-error"); err.textContent = "";
  const p = findPatientBase(ic);
  if (!ic) { err.textContent = "Enter your Identification Number."; return; }
  if (!p) { err.textContent = "No account found for this Identification Number."; return; }
  sessionStorage.setItem("medid_pending_patient", p.ic);
  $("pat-sms-code").textContent = p.tac;
  $("pat-tac-step").classList.remove("hidden");
  $("pat-request-btn").classList.add("hidden");
}
function patientVerifyTac() {
  const p = findPatientBase(sessionStorage.getItem("medid_pending_patient"));
  const err = $("pat-login-error");
  if (!p || $("pat-tac").value.trim() !== p.tac) { err.textContent = "The verification code is incorrect."; return; }
  sessionStorage.setItem("medid_patient", p.ic);
  sessionStorage.removeItem("medid_pending_patient");
  sessionStorage.removeItem("medid_viewing");
  window.location.href = "patient.html";
}
function logoutPatient() {
  showConfirm("Log out", "End your session and return to the home page?", () => {
    sessionStorage.removeItem("medid_patient");
    sessionStorage.removeItem("medid_viewing");
    window.location.href = "index.html";
  }, "Log Out");
}

/* ---------------- Shared renderers ---------------- */
function infoItems(pairs) {
  return pairs.map(([k, v]) => `
    <div class="info-item"><div class="info-label">${esc(k)}</div><div class="info-value">${v}</div></div>`).join("");
}
function badgeList(alerts) {
  return alerts.map(a => `<span class="badge badge-${a.type}">${esc(a.label)}</span>`).join("");
}

/* ---------------- Patient selection (doctor side) ---------------- */
function getSelectedIc() { return sessionStorage.getItem("medid_selected") || ""; }
function selectPatient(ic) {
  sessionStorage.setItem("medid_selected", ic);
  if (document.body.dataset.page === "doctor") renderDoctorDashboard();
  else window.location.href = "doctor.html";
}
function doctorSearch() {
  const q = $("search-input").value.trim();
  if (!q) { showToast("Enter an IC number or Medical ID to search."); return; }
  const p = findPatientBase(q);
  if (!p) { showToast("No patient found with that IC or Medical ID."); return; }
  selectPatient(p.ic);
  showToast("Patient record opened: " + p.name);
}

/* ---------------- AI Clinical Overview ---------------- */
function buildOverview(p) {
  const s = getState();
  const ov = JSON.parse(JSON.stringify(p.overview));
  (s.addedVisits[p.ic] || []).forEach(v => {
    ov["Recent clinical changes"].push(`${v.date}: ${v.diagnosis}${v.assessment ? " — " + v.assessment : ""}`);
    if (v.medication && v.medication !== "No change") ov["Current medications & dosage changes"].push(`${v.date}: ${v.medication}`);
    if (v.tests && v.tests !== "—") ov["Key assessment findings & investigation trends"].push(`${v.date}: ${v.tests}`);
    if (v.nextAppointment && v.nextAppointment !== "—") ov["Next appointment / referral"].push(`Follow-up recorded for ${v.nextAppointment}.`);
  });
  s.referrals.filter(r => r.patientIc === p.ic).forEach(r => {
    ov["Next appointment / referral"].push(`Referral ${r.id}: ${r.department}, ${r.toCentre} — ${r.status}.`);
  });
  return ov;
}

function renderOverview(targetId, p, regenerated) {
  const s = getState();
  if (regenerated) { s.lastGenerated[p.ic] = nowStr(); setState(s); }
  const ts = s.lastGenerated[p.ic];
  const ov = buildOverview(p);
  $(targetId).innerHTML = `
    <div class="ov-meta">Last generated: ${ts ? esc(ts) : "not yet generated — select Generate AI Summary"}</div>
    ${ts ? Object.entries(ov).map(([h, items]) => `
      <div class="ov-section"><h4>${esc(h)}</h4>
        <ul>${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>
      </div>`).join("") : ""}
    <div class="safety-note">AI-generated content is drawn from recorded visit data and must be reviewed by a qualified healthcare professional before clinical use. It does not replace clinical judgement.</div>`;
}

function generateOverview() {
  const p = getPatient(getSelectedIc()); if (!p) return;
  $("ai-overview-body").innerHTML = `<div class="ov-meta">Analysing ${p.visits.length} recorded visits…</div>`;
  setTimeout(() => { renderOverview("ai-overview-body", p, true); showToast("Clinical overview updated."); }, 900);
}

/* ---------------- Preventive care ---------------- */
function buildPreventive(p) {
  const list = p.preventive.slice();
  const s = getState();
  (s.addedVisits[p.ic] || []).forEach(v => {
    const m = /(\d{2,3})\s*\/\s*(\d{2,3})/.exec(v.vitals && v.vitals.bp || "");
    if (m && parseInt(m[1], 10) >= 140) {
      list.push({ pattern: "Elevated blood pressure at the latest recorded assessment", action: "Continue home blood-pressure monitoring and reassess at the next visit", priority: "Medium", timeframe: "Before next appointment", why: "Checking your blood pressure at home helps your doctor see how your treatment is working day to day." });
    }
  });
  return list;
}

function renderPreventiveDoctor(targetId, p) {
  const s = getState();
  const list = buildPreventive(p);
  $(targetId).innerHTML = list.map((item, i) => {
    const key = p.ic + ":" + i;
    const val = s.prevActions[key] || "";
    return `
    <div class="prev-item">
      <div class="prev-pattern">Pattern: ${esc(item.pattern)}</div>
      <div class="prev-action">${esc(item.action)}</div>
      <div class="prev-meta">
        <span class="badge badge-${item.priority === "High" ? "danger" : item.priority === "Medium" ? "warn" : "info"}">${esc(item.priority)} priority</span>
        <span class="badge badge-neutral">${esc(item.timeframe)}</span>
        <select onchange="setPrevAction('${key}', this.value)">
          <option value="">Mark as…</option>
          ${["Reviewed", "Recommended to Patient", "Scheduled", "Not Applicable"].map(o => `<option ${val === o ? "selected" : ""}>${o}</option>`).join("")}
        </select>
        ${val ? `<span class="badge badge-ok">${esc(val)}</span>` : ""}
      </div>
    </div>`;
  }).join("");
}
function setPrevAction(key, val) {
  const s = getState(); s.prevActions[key] = val; setState(s);
  const p = getPatient(getSelectedIc());
  if (p && $("prev-doctor")) renderPreventiveDoctor("prev-doctor", p);
  showToast(val ? "Suggestion marked: " + val : "Marking cleared.");
}

function renderPreventivePatient(targetId, p) {
  $(targetId).innerHTML = buildPreventive(p).map(item => `
    <div class="prev-item">
      <div class="prev-action">${esc(item.action)}</div>
      <div class="prev-pattern" style="margin-top:4px">${esc(item.why)}</div>
      <div class="prev-meta"><span class="badge badge-neutral">${esc(item.timeframe)}</span></div>
    </div>`).join("") +
    `<div class="safety-note">These AI-generated suggestions are ideas to discuss with your doctor. They are not a diagnosis or a medical instruction.</div>`;
}

/* ---------------- Doctor dashboard ---------------- */
function renderDoctorDashboard() {
  fillDoctorNav();
  const ic = getSelectedIc();
  const p = getPatient(ic);
  const main = $("dash-main");
  if (!p) {
    main.classList.add("hidden"); $("dash-empty").classList.remove("hidden");
    renderCaregiverQueue("cg-queue-empty");
    return;
  }
  $("dash-empty").classList.add("hidden"); main.classList.remove("hidden");

  $("patient-info-grid").innerHTML = infoItems([
    ["Patient Name", esc(p.name)], ["Age", p.age + " years"],
    ["IC Number", esc(p.ic)], ["Medical ID", esc(p.medicalId)],
    ["Blood Type", esc(p.bloodType)],
    ["Allergies", esc(p.allergies.length ? p.allergies.join(", ") : "No known drug allergies")],
    ["Risk Level", esc(p.riskLevel)],
    ["Active Conditions", esc(p.conditions.join("; "))],
    ["Current Medications", esc(p.medications.map(m => m.name + " " + m.dosage).join("; "))],
    ["Current Clinic", esc(p.currentClinic)]
  ]);
  $("alert-badges").innerHTML = badgeList(p.alerts);
  $("appt-line").innerHTML = `<strong>${esc(p.nextAppointment.date)}, ${esc(p.nextAppointment.time)}</strong> — ${esc(p.nextAppointment.clinic)} (${esc(p.nextAppointment.doctor)})`;
  renderOverview("ai-overview-body", p, false);
  renderPreventiveDoctor("prev-doctor", p);
  renderCaregiverQueue("cg-queue");
}

/* ---------------- Caregiver verification (doctor) ---------------- */
function renderCaregiverQueue(targetId) {
  const el = $(targetId); if (!el) return;
  const s = getState();
  el.innerHTML = s.caregivers.map(c => `
    <div class="prev-item">
      <div class="prev-action">${esc(c.caregiverName)} → ${esc(c.dependantName)}</div>
      <div class="prev-pattern">${esc(c.relationship)} · ${esc(c.reason)}</div>
      <div class="prev-meta">
        <span class="badge st-${esc(c.status.split(" ")[0])}">${esc(c.status)}</span>
        ${c.expiryDate ? `<span class="badge badge-neutral">Expires ${esc(c.expiryDate)}</span>` : ""}
        ${c.status === "Pending" ? `<button class="btn btn-primary btn-sm" onclick="openVerification('${c.id}')">Review request</button>` : `<button class="btn btn-outline btn-sm" onclick="viewCaregiver('${c.id}')">Details</button>`}
      </div>
    </div>`).join("");
}

function openVerification(id) {
  const s = getState();
  const c = s.caregivers.find(x => x.id === id); if (!c) return;
  const allPerms = ["View upcoming appointments", "View current medications and instructions", "View allergies and emergency information", "Receive medication or appointment reminders", "View patient-friendly health summaries", "View referral status", "Assist with appointment management"];
  openModal(`
    <h3>Caregiver Verification — ${esc(c.id)}</h3>
    <p style="font-size:13.5px;color:var(--muted)">${esc(c.caregiverName)} (IC ${esc(c.caregiverIc.slice(0,6))}-**-****) requests access to ${esc(c.dependantName)} as ${esc(c.relationship)}.<br>Consent: ${esc(c.consent)}</p>
    <div class="check-list" style="margin:14px 0">
      <label><input type="checkbox" id="vc1"> Caregiver identity confirmed against MyKad</label>
      <label><input type="checkbox" id="vc2"> Relationship and support need confirmed during clinical interaction</label>
      <label><input type="checkbox" id="vc3"> Patient consent or legal authority recorded</label>
    </div>
    <h4 style="font-size:13px;margin-bottom:8px">Access scope</h4>
    <div class="check-list">
      ${allPerms.map((perm, i) => `<label><input type="checkbox" class="vc-perm" value="${esc(perm)}" ${c.permissions.includes(perm) ? "checked" : ""}> ${esc(perm)}</label>`).join("")}
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="decideCaregiver('${c.id}','Revoked')">Reject</button>
      <button class="btn btn-outline" onclick="decideCaregiver('${c.id}','Limited')">Approve (Limited)</button>
      <button class="btn btn-primary" onclick="decideCaregiver('${c.id}','Approved')">Approve</button>
    </div>`);
}

function decideCaregiver(id, status) {
  if (status !== "Revoked") {
    const checks = ["vc1", "vc2", "vc3"].every(x => $(x).checked);
    if (!checks) { showToast("Complete all verification checklist items first."); return; }
  }
  const perms = Array.from(document.querySelectorAll(".vc-perm:checked")).map(x => x.value);
  const s = getState();
  const c = s.caregivers.find(x => x.id === id); if (!c) return;
  const d = currentDoctor();
  c.status = status === "Revoked" ? "Revoked" : status;
  if (status !== "Revoked") {
    c.permissions = perms;
    c.verifiedBy = d.name; c.verifierMmc = d.mmcId; c.facility = d.clinic;
    c.approvedDate = todayStr();
    c.expiryDate = new Date(Date.now() + 365 * 864e5).toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
  }
  c.audit.unshift(`${nowStr()} — ${status === "Revoked" ? "Request rejected" : "Access " + status.toLowerCase()} by ${d.name} (${d.mmcId}) at ${d.clinic}`);
  setState(s);
  addNotification(c.dependantIc, `Caregiver access for ${c.caregiverName}: ${c.status}.`);
  addNotification(c.caregiverIc, `Your caregiver access request for ${c.dependantName} is now: ${c.status}.`);
  closeModal();
  renderCaregiverQueue("cg-queue"); renderCaregiverQueue("cg-queue-empty");
  showToast("Caregiver request updated: " + c.status);
}

function viewCaregiver(id) {
  const c = getState().caregivers.find(x => x.id === id); if (!c) return;
  openModal(`
    <h3>${esc(c.id)} — ${esc(c.status)}</h3>
    <p style="font-size:13.5px"><strong>${esc(c.caregiverName)}</strong> (${esc(c.relationship)}) → <strong>${esc(c.dependantName)}</strong></p>
    ${c.verifiedBy ? `<p style="font-size:13px;color:var(--muted)">Verified by ${esc(c.verifiedBy)} (${esc(c.verifierMmc)}), ${esc(c.facility)} on ${esc(c.approvedDate)} · Expires ${esc(c.expiryDate)}</p>` : ""}
    <h4 style="font-size:13px;margin:12px 0 6px">Granted permissions</h4>
    <ul class="perm-list">${c.permissions.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <h4 style="font-size:13px;margin:12px 0 6px">Audit log</h4>
    <div class="audit-log">${c.audit.map(a => `<div>${esc(a)}</div>`).join("")}</div>
    <div class="modal-actions">
      ${c.status !== "Revoked" ? `<button class="btn btn-logout" onclick="doctorRevoke('${c.id}')">Revoke access</button>` : ""}
      <button class="btn btn-outline" onclick="closeModal()">Close</button>
    </div>`);
}
function doctorRevoke(id) {
  closeModal();
  showConfirm("Revoke access", "Remove this caregiver's access immediately?", () => {
    const s = getState(); const c = s.caregivers.find(x => x.id === id);
    const d = currentDoctor();
    c.status = "Revoked";
    c.audit.unshift(`${nowStr()} — Access revoked by ${d.name} (${d.mmcId})`);
    setState(s);
    addNotification(c.dependantIc, `Caregiver access for ${c.caregiverName} was revoked.`);
    renderCaregiverQueue("cg-queue"); renderCaregiverQueue("cg-queue-empty");
    showToast("Access revoked.");
  }, "Revoke");
}

/* ---------------- Assessment form ---------------- */
function initAssessmentPage() {
  fillDoctorNav();
  const p = getPatient(getSelectedIc());
  if (!p) { $("as-wrap").innerHTML = `<div class="empty-state"><span class="es-icon">🔎</span><h3>No patient selected</h3><p>Search for a patient on the Dashboard first.</p><a class="btn btn-primary" href="doctor.html">Go to Dashboard</a></div>`; return; }
  const d = currentDoctor();
  $("as-patient").textContent = `${p.name} · IC ${p.ic} · ${p.medicalId}`;
  $("as-facility").value = d.clinic;
  $("as-doctor").value = d.name;
  const dt = new Date(); dt.setMinutes(dt.getMinutes() - dt.getTimezoneOffset());
  $("as-date").value = dt.toISOString().slice(0, 16);
  ["as-weight", "as-height"].forEach(id => $(id).addEventListener("input", calcBmi));
}
function calcBmi() {
  const w = parseFloat($("as-weight").value), h = parseFloat($("as-height").value) / 100;
  $("as-bmi").value = (w > 0 && h > 0) ? (w / (h * h)).toFixed(1) : "";
}
function assessmentReview() {
  const req = ["as-date", "as-facility", "as-doctor", "as-type", "as-complaint", "as-bp", "as-impression", "as-risk"];
  let ok = true;
  req.forEach(id => {
    const f = $(id); f.closest(".field").classList.toggle("invalid", !f.value.trim());
    if (!f.value.trim()) ok = false;
  });
  if (!ok) { showToast("Complete the highlighted required fields."); return; }
  const v = collectAssessment();
  openModal(`
    <h3>Review assessment before saving</h3>
    <div class="info-grid" style="margin:14px 0">
      ${infoItems([["Visit", esc(v.date) + " · " + esc(v.visitType)], ["Facility", esc(v.clinic)], ["Doctor", esc(v.doctor)],
        ["Chief complaint", esc(v.complaint)], ["Vitals", esc(v.assessment)], ["Tests", esc(v.tests)],
        ["Impression", esc(v.diagnosis)], ["Risk level", esc(v.risk)], ["Care plan", esc(v.medication)],
        ["Follow-up", esc(v.followUp || "—")], ["Next appointment", esc(v.nextAppointment)], ["Referral required", v.referralRequired ? "Yes" : "No"]])}
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Back to edit</button>
      <button class="btn btn-primary" onclick="assessmentSave()">Confirm &amp; Save</button>
    </div>`);
}
function collectAssessment() {
  const d = new Date($("as-date").value);
  const dateStr = isNaN(d) ? todayStr() : d.toLocaleDateString("en-MY", { day: "numeric", month: "short", year: "numeric" });
  const vit = [];
  if ($("as-bp").value) vit.push("BP " + $("as-bp").value + " mmHg");
  if ($("as-hr").value) vit.push("HR " + $("as-hr").value + " bpm");
  if ($("as-temp").value) vit.push("Temp " + $("as-temp").value + " °C");
  if ($("as-rr").value) vit.push("RR " + $("as-rr").value + "/min");
  if ($("as-spo2").value) vit.push("SpO2 " + $("as-spo2").value + "%");
  if ($("as-bmi").value) vit.push("BMI " + $("as-bmi").value);
  const exam = [$("as-symptoms").value, $("as-exam").value].filter(Boolean).join("; ");
  const tests = [$("as-testname").value, $("as-testresult").value].filter(Boolean).join(": ");
  const medParts = [$("as-med").value, $("as-dose").value, $("as-freq").value].filter(Boolean).join(" ");
  const medStatus = $("as-medstatus").value;
  return {
    date: dateStr, clinic: $("as-facility").value, doctor: $("as-doctor").value,
    visitType: $("as-type").value, complaint: $("as-complaint").value,
    diagnosis: $("as-impression").value, risk: $("as-risk").value,
    assessment: [vit.join("; "), exam].filter(Boolean).join(". "),
    vitals: { bp: $("as-bp").value },
    tests: tests || "—",
    medication: medParts ? `${medParts} (${medStatus || "continued"})` : "No change",
    medRecord: medParts ? { name: $("as-med").value, dosage: $("as-dose").value, instructions: $("as-freq").value, status: medStatus } : null,
    notes: $("as-notes").value,
    followUp: $("as-followup").value,
    nextAppointment: $("as-next").value || "—",
    referralRequired: $("as-referral").value === "Yes",
    referral: $("as-referral").value === "Yes" ? "Referral required" : "—"
  };
}
function assessmentSave() {
  const ic = getSelectedIc();
  const v = collectAssessment();
  const s = getState();
  (s.addedVisits[ic] = s.addedVisits[ic] || []).push(v);
  if (v.medRecord && v.medRecord.name) {
    const base = getPatient(ic);
    let meds = (s.medOverrides[ic] || base.medications).slice();
    const idx = meds.findIndex(m => m.name.toLowerCase() === v.medRecord.name.toLowerCase());
    if (v.medRecord.status === "Stopped") { if (idx > -1) meds.splice(idx, 1); }
    else {
      const rec = { name: v.medRecord.name, purpose: "As directed by your doctor", dosage: v.medRecord.dosage, instructions: v.medRecord.instructions || "As directed" };
      if (idx > -1) meds[idx] = Object.assign(meds[idx], rec); else meds.push(rec);
    }
    s.medOverrides[ic] = meds;
  }
  setState(s);
  addNotification(ic, `New check-up recorded by ${v.doctor} (${v.date}). Your health summary has been updated.`);
  closeModal();
  showToast("Assessment saved to medical history.");
  const q = new URLSearchParams({ saved: "1" });
  setTimeout(() => window.location.href = "summary.html?" + q, 800);
}

/* ---------------- Medical history page ---------------- */
function initHistoryPage() {
  fillDoctorNav();
  const p = getPatient(getSelectedIc());
  if (!p) { $("hist-wrap").innerHTML = `<div class="empty-state"><span class="es-icon">🔎</span><h3>No patient selected</h3><p>Search for a patient on the Dashboard first.</p><a class="btn btn-primary" href="doctor.html">Go to Dashboard</a></div>`; return; }
  $("hist-title").textContent = "Medical History — " + p.name;
  $("sum-info-grid").innerHTML = infoItems([
    ["Patient Name", esc(p.name)], ["IC Number", esc(p.ic)], ["Medical ID", esc(p.medicalId)],
    ["Blood Type", esc(p.bloodType)], ["Allergies", esc(p.allergies.length ? p.allergies.join(", ") : "No known drug allergies")], ["Risk Level", esc(p.riskLevel)]
  ]);
  renderOverview("sum-ai-body", p, false);
  const s = getState();
  const addedCount = (s.addedVisits[p.ic] || []).length;
  $("sum-history-body").innerHTML = p.visits.map((v, i) => {
    const isAdded = i >= p.visits.length - addedCount;
    return `<tr>
      <td><strong>${esc(v.date)}</strong>${isAdded ? ' <span class="badge badge-ok" style="font-size:10.5px">New</span>' : ""}</td>
      <td>${esc(v.clinic)}</td><td>${esc(v.doctor)}</td><td>${esc(v.diagnosis)}</td>
      <td>${esc(v.medication)}</td><td>${esc(v.assessment)}</td><td>${esc(v.tests || "—")}</td>
      <td>${esc(v.nextAppointment)}</td><td>${esc(v.referral || "—")}</td>
    </tr>`;
  }).join("");
  if (new URLSearchParams(location.search).get("saved") === "1") showToast("Medical history updated with the new assessment.");
}

/* ---------------- Referrals ---------------- */
function initReferralsPage() {
  fillDoctorNav();
  const d = currentDoctor();
  const p = getPatient(getSelectedIc());
  renderReferralList();
  const centreSel = $("rf-centre");
  centreSel.innerHTML = Object.keys(SPECIALIST_CENTRES).map(c => `<option>${esc(c)}</option>`).join("");
  fillDepartments();
  $("rf-facilitytype").value = d.facilityType === "Government Clinic" ? "Government Clinic" : "Government Hospital";
  $("rf-from").value = d.clinic; $("rf-doctor").value = d.name; $("rf-mmc").value = d.mmcId;
  $("rf-date").value = todayStr();
  if (p) {
    $("rf-pname").value = p.name; $("rf-pic").value = p.ic; $("rf-pmedid").value = p.medicalId;
    $("rf-diagnosis").value = p.conditions.join("; ");
    $("rf-history").value = p.overview["Active conditions"].join(" ");
    $("rf-medication").value = p.medications.map(m => `${m.name} ${m.dosage}`).join("; ");
    $("rf-allergies").value = p.allergies.length ? p.allergies.join(", ") : "No known drug allergies";
    const last = p.visits[p.visits.length - 1];
    $("rf-results").value = last ? `${last.assessment}${last.tests && last.tests !== "—" ? ". " + last.tests : ""}` : "";
  } else {
    $("rf-form-card").innerHTML = `<div class="empty-state"><span class="es-icon">🔎</span><h3>No patient selected</h3><p>Select a patient on the Dashboard to create a referral.</p><a class="btn btn-primary" href="doctor.html">Go to Dashboard</a></div>`;
  }
}
function fillDepartments() {
  $("rf-dept").innerHTML = (SPECIALIST_CENTRES[$("rf-centre").value] || []).map(x => `<option>${esc(x)}</option>`).join("");
}
function referralPreview() {
  const req = ["rf-reason", "rf-diagnosis", "rf-apptdate", "rf-appttime"];
  let ok = true;
  req.forEach(id => { const f = $(id); f.closest(".field").classList.toggle("invalid", !f.value.trim()); if (!f.value.trim()) ok = false; });
  if (!ok) { showToast("Complete the highlighted required fields."); return; }
  const r = collectReferral();
  openModal(`
    <h3>Review referral before sending</h3>
    <div class="info-grid" style="margin:14px 0">
      ${infoItems([["Referral ID", esc(r.id)], ["Priority", esc(r.priority)],
        ["From", esc(r.fromFacility) + " (" + esc(r.facilityType) + ")"], ["To", esc(r.toCentre) + " — " + esc(r.department)],
        ["Patient", esc(r.patientName) + " · " + esc(r.patientIcDisplay)], ["Appointment", esc(r.apptDate) + ", " + esc(r.apptTime)],
        ["Reason", esc(r.reason)]])}
    </div>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Back to edit</button>
      <button class="btn btn-primary" onclick="referralSend()">Confirm &amp; Send</button>
    </div>`);
}
function collectReferral() {
  const p = getPatient(getSelectedIc());
  const s = getState();
  return {
    id: "REF-2026-" + String(150 + s.referrals.length).padStart(4, "0"),
    patientIc: p.ic, patientName: p.name, patientIcDisplay: p.ic, medicalId: p.medicalId,
    facilityType: $("rf-facilitytype").value, fromFacility: $("rf-from").value,
    doctor: $("rf-doctor").value, mmcId: $("rf-mmc").value,
    toCentre: $("rf-centre").value, department: $("rf-dept").value,
    date: $("rf-date").value, apptDate: $("rf-apptdate").value, apptTime: $("rf-appttime").value,
    priority: $("rf-priority").value, reason: $("rf-reason").value,
    diagnosis: $("rf-diagnosis").value, history: $("rf-history").value,
    medication: $("rf-medication").value, allergies: $("rf-allergies").value,
    results: $("rf-results").value, notes: $("rf-notes").value, status: "Sent"
  };
}
function referralSend() {
  const r = collectReferral();
  const s = getState();
  s.referrals.push(r);
  setState(s);
  addNotification(r.patientIc, `You have been referred to ${r.department}, ${r.toCentre} — appointment ${r.apptDate}, ${r.apptTime}.`);
  closeModal();
  renderReferralList();
  showToast("Referral " + r.id + " sent.");
  document.querySelector("#referral-list-card").scrollIntoView({ behavior: "smooth" });
}
function renderReferralList() {
  const s = getState();
  const rows = s.referrals.map((r, i) => `
    <tr>
      <td><strong>${esc(r.id)}</strong></td><td>${esc(r.patientName || getPatient(r.patientIc)?.name || "")}</td>
      <td>${esc(r.toCentre)}<br><span style="color:var(--muted)">${esc(r.department)}</span></td>
      <td>${esc(r.apptDate)}, ${esc(r.apptTime)}</td>
      <td><span class="badge st-${esc(r.status.split(" ")[0])}">${esc(r.status)}</span></td>
      <td>
        <select onchange="setReferralStatus(${i}, this.value)" style="border:1.5px solid var(--border);border-radius:999px;padding:5px 10px;font-size:12px">
          ${["Draft", "Sent", "Accepted", "Appointment Scheduled", "Completed"].map(o => `<option ${r.status === o ? "selected" : ""}>${o}</option>`).join("")}
        </select>
        <button class="btn btn-outline btn-sm" onclick="printReferral(${i})">Print letter</button>
      </td>
    </tr>`).join("");
  $("referral-rows").innerHTML = rows || `<tr><td colspan="6"><div class="empty-state" style="padding:24px"><h3>No referrals yet</h3><p>Create the first referral using the form above.</p></div></td></tr>`;
}
function setReferralStatus(i, status) {
  const s = getState();
  s.referrals[i].status = status;
  setState(s);
  addNotification(s.referrals[i].patientIc, `Referral ${s.referrals[i].id} status updated: ${status}.`);
  renderReferralList();
  showToast("Referral status updated.");
}
function printReferral(i) {
  const s = getState(); const r = s.referrals[i];
  const p = getPatient(r.patientIc);
  $("letter").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid var(--blue);padding-bottom:12px;margin-bottom:18px">
      <div><h1 style="font-size:24px">✚ Med ID</h1><div style="font-size:12px;color:#555">Clinical Continuity Assistant</div></div>
      <div style="text-align:right;font-size:12px"><strong>${esc(r.id)}</strong><br>${esc(r.date)} · Printed ${esc(nowStr())}</div>
    </div>
    <h2 style="font-size:16px;margin-bottom:12px">Specialist Referral Letter — ${esc(r.priority)}</h2>
    <table>
      <tr><td><strong>From</strong></td><td>${esc(r.fromFacility)} (${esc(r.facilityType)})<br>${esc(r.doctor)} · ${esc(r.mmcId)}</td></tr>
      <tr><td><strong>To</strong></td><td>${esc(r.toCentre)} — ${esc(r.department)}</td></tr>
      <tr><td><strong>Patient</strong></td><td>${esc(r.patientName)} · IC ${esc(r.patientIc)} · ${esc(r.medicalId || p.medicalId)}</td></tr>
      <tr><td><strong>Appointment</strong></td><td>${esc(r.apptDate)}, ${esc(r.apptTime)}</td></tr>
      <tr><td><strong>Reason for referral</strong></td><td>${esc(r.reason)}</td></tr>
      <tr><td><strong>Relevant diagnosis</strong></td><td>${esc(r.diagnosis)}</td></tr>
      <tr><td><strong>Important history</strong></td><td>${esc(r.history)}</td></tr>
      <tr><td><strong>Current medication</strong></td><td>${esc(r.medication)}</td></tr>
      <tr><td><strong>Allergies</strong></td><td>${esc(r.allergies)}</td></tr>
      <tr><td><strong>Assessment &amp; results</strong></td><td>${esc(r.results)}</td></tr>
      ${r.notes ? `<tr><td><strong>Additional notes</strong></td><td>${esc(r.notes)}</td></tr>` : ""}
    </table>
    <div class="sig">${esc(r.doctor)} · ${esc(r.mmcId)}<br>Referring Doctor</div>`;
  document.body.classList.add("print-letter");
  window.print();
  setTimeout(() => document.body.classList.remove("print-letter"), 500);
}

/* ---------------- Patient dashboard ---------------- */
function initPatientPage() {
  const p = getPatient(currentPatientIc()); if (!p) return;
  document.querySelectorAll(".js-pat-name").forEach(el => el.textContent = p.name);
  $("welcome-name").textContent = p.name.split(" ")[0];
  $("top-info").innerHTML = infoItems([
    ["Patient Name", esc(p.name)], ["Medical ID", esc(p.medicalId)],
    ["IC Number", esc(p.ic)], ["Blood Type", esc(p.bloodType)],
    ["Emergency Contact", esc(p.emergencyContact)],
    ["Insurance Card Status", `<span class="badge badge-ok">${esc(p.insurance.coverageStatus)}</span>`]
  ]);
  $("pat-summary-body").innerHTML = p.patientSummary.map(x => `<p>${esc(x)}</p>`).join("") +
    ((getState().addedVisits[p.ic] || []).slice(-1).map(v => `<p><strong>Update from your latest check-up (${esc(v.date)}):</strong> ${esc(v.diagnosis)}. ${v.medication !== "No change" ? "Medication update: " + esc(v.medication) + "." : ""} ${v.nextAppointment !== "—" ? "Next appointment: " + esc(v.nextAppointment) + "." : ""}</p>`).join(""));
  $("med-table-body").innerHTML = p.medications.map(m => `
    <tr><td><strong>${esc(m.name)}</strong></td><td>${esc(m.purpose)}</td><td>${esc(m.dosage)}</td><td>${esc(m.instructions)}</td></tr>`).join("");
  $("timeline").innerHTML = p.timeline.map(t => `
    <div class="timeline-item"><h4>${esc(t.period)}</h4><ul>${t.events.map(e => `<li>${esc(e)}</li>`).join("")}</ul></div>`).join("");
  renderPreventivePatient("prev-patient", p);

  // Cards
  fillCard(p);
  // Appointment
  const [dd, mm] = [p.nextAppointment.date.split(" ")[0], p.nextAppointment.date.split(" ")[1].slice(0, 3)];
  $("appt-d").textContent = dd; $("appt-m").textContent = mm;
  $("appt-details").innerHTML = `<strong>${esc(p.nextAppointment.clinic)}</strong><br>${esc(p.nextAppointment.doctor)}<br><span style="color:var(--muted)">${esc(p.nextAppointment.date)} · ${esc(p.nextAppointment.time)}</span>`;
  // Referrals
  const refs = getState().referrals.filter(r => r.patientIc === p.ic);
  $("pat-referrals").innerHTML = refs.length ? refs.map(r => `
    <div class="prev-item">
      <div class="prev-action">${esc(r.department)} — ${esc(r.toCentre)}</div>
      <div class="prev-pattern">${esc(r.reason)}</div>
      <div class="prev-meta"><span class="badge badge-neutral">${esc(r.apptDate)}, ${esc(r.apptTime)}</span><span class="badge st-${esc(r.status.split(" ")[0])}">${esc(r.status)}</span></div>
    </div>`).join("") : `<p style="color:var(--muted);font-size:13.5px">No specialist referrals at the moment.</p>`;
  // Notifications
  const notifs = getState().notifications[p.ic] || [];
  $("pat-notifs").innerHTML = notifs.length ? notifs.map(n => `
    <div class="notif-item"><div>🔔</div><div>${esc(n.text)}<div class="notif-time">${esc(n.time)}</div></div></div>`).join("")
    : `<p style="color:var(--muted);font-size:13.5px">You're all caught up.</p>`;
}
function fillCard(p) {
  const set = (id, v) => { const el = $(id); if (el) el.textContent = v; };
  set("card-name", p.name); set("card-medid", p.medicalId); set("card-ic", p.ic);
  set("card-blood", p.bloodType); set("card-emergency", p.emergencyContact);
  set("card-insurance-status", p.insurance.coverageStatus); set("card-network", p.network);
  set("ins-provider", p.insurance.provider); set("ins-plan", p.insurance.plan);
  set("ins-policy", p.insurance.policyNumber); set("ins-member", p.insurance.memberId);
  set("ins-status", p.insurance.coverageStatus); set("ins-expiry", p.insurance.expiryDate);
  set("ins-name", p.name);
}

/* ---------------- Family Care (patient side) ---------------- */
function initFamilyPage() {
  const p = getPatient(currentPatientIc()); if (!p) return;
  document.querySelectorAll(".js-pat-name").forEach(el => el.textContent = p.name);
  renderFamily();
}
function renderFamily() {
  const p = getPatient(currentPatientIc());
  const s = getState();
  const mine = s.caregivers.filter(c => c.caregiverIc === p.ic);
  const aboutMe = s.caregivers.filter(c => c.dependantIc === p.ic);

  $("fc-dependants").innerHTML = mine.length ? mine.map(c => `
    <div class="prev-item">
      <div class="prev-action">${esc(c.dependantName)} <span class="badge st-${esc(c.status.split(" ")[0])}">${esc(c.status)}</span></div>
      <div class="prev-pattern">${esc(c.relationship)} relationship${c.expiryDate ? " · access expires " + esc(c.expiryDate) : ""}</div>
      ${c.status === "Approved" || c.status === "Limited" ? `
        <h4 style="font-size:12.5px;margin:10px 0 4px">You can view</h4>
        <ul class="perm-list">${c.permissions.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <div class="prev-meta">
          <button class="btn btn-primary btn-sm" onclick="switchDependant('${c.id}')">View ${esc(c.dependantName.split(" ")[0])}'s care info</button>
          <button class="btn btn-outline btn-sm" onclick="showAudit('${c.id}')">Access log</button>
        </div>` : `<div class="prev-meta"><span style="font-size:12.5px;color:var(--muted)">A doctor will verify this request during a clinic visit.</span></div>`}
    </div>`).join("") : `<p style="color:var(--muted);font-size:13.5px">You are not currently a caregiver for anyone.</p>`;

  $("fc-caring-for-me").innerHTML = aboutMe.length ? aboutMe.map(c => `
    <div class="prev-item">
      <div class="prev-action">${esc(c.caregiverName)} <span class="badge st-${esc(c.status.split(" ")[0])}">${esc(c.status)}</span></div>
      <div class="prev-pattern">${esc(c.relationship)}${c.expiryDate ? " · expires " + esc(c.expiryDate) : ""}</div>
      ${(c.status === "Approved" || c.status === "Limited") ? `<ul class="perm-list">${c.permissions.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      <div class="prev-meta">
        <button class="btn btn-outline btn-sm" onclick="showAudit('${c.id}')">Access log</button>
        ${c.status !== "Revoked" ? `<button class="btn btn-logout btn-sm" onclick="patientRevoke('${c.id}')">Revoke</button>` : ""}
      </div>
    </div>`).join("") : `<p style="color:var(--muted);font-size:13.5px">No one currently has caregiver access to your records.</p>`;
}
function showAudit(id) {
  const c = getState().caregivers.find(x => x.id === id);
  openModal(`<h3>Access log — ${esc(c.id)}</h3>
    <div class="audit-log" style="margin-top:10px">${c.audit.map(a => `<div>${esc(a)}</div>`).join("")}</div>
    <div class="modal-actions"><button class="btn btn-outline" onclick="closeModal()">Close</button></div>`);
}
function patientRevoke(id) {
  showConfirm("Revoke access", "Remove this caregiver's access to your information?", () => {
    const s = getState(); const c = s.caregivers.find(x => x.id === id);
    c.status = "Revoked";
    c.audit.unshift(`${nowStr()} — Access revoked by the patient`);
    setState(s);
    addNotification(c.caregiverIc, `Your caregiver access for ${c.dependantName} was revoked.`);
    renderFamily();
    showToast("Access revoked.");
  }, "Revoke");
}
function switchDependant(id) {
  const c = getState().caregivers.find(x => x.id === id);
  openModal(`
    <h3>Verify it's you</h3>
    <p style="font-size:13.5px;color:var(--muted)">For your dependant's privacy, re-enter your verification code before viewing ${esc(c.dependantName)}'s information.</p>
    <div class="field" style="margin-top:12px"><label>Verification code</label><input id="fc-code" type="text" inputmode="numeric" maxlength="6" placeholder="6-digit code"></div>
    <p id="fc-code-err" class="login-error"></p>
    <div class="modal-actions">
      <button class="btn btn-outline" onclick="closeModal()">Cancel</button>
      <button class="btn btn-primary" onclick="confirmSwitch('${c.id}')">Verify &amp; View</button>
    </div>`);
}
function confirmSwitch(id) {
  const me = getPatient(currentPatientIc());
  if ($("fc-code").value.trim() !== me.tac) { $("fc-code-err").textContent = "The verification code is incorrect."; return; }
  const s = getState(); const c = s.caregivers.find(x => x.id === id);
  c.audit.unshift(`${nowStr()} — ${me.name} viewed permitted care information`);
  setState(s);
  addNotification(c.dependantIc, `${me.name} viewed your permitted care information.`);
  closeModal();
  renderScopedView(c);
}
function renderScopedView(c) {
  const dep = getPatient(c.dependantIc);
  const perms = c.permissions;
  let html = `<div class="scoped-banner">Caregiver view — you can only see the sections ${esc(dep.name)} and her care team have approved. Expires ${esc(c.expiryDate)}.</div>`;
  if (perms.includes("View upcoming appointments"))
    html += `<div class="prev-item"><div class="prev-pattern">Upcoming appointment</div><div class="prev-action">${esc(dep.nextAppointment.date)}, ${esc(dep.nextAppointment.time)} — ${esc(dep.nextAppointment.clinic)} (${esc(dep.nextAppointment.doctor)})</div></div>`;
  if (perms.includes("View current medications and instructions"))
    html += `<div class="prev-item"><div class="prev-pattern">Current medications</div>${dep.medications.map(m => `<div class="prev-action" style="font-weight:500">${esc(m.name)} ${esc(m.dosage)} — ${esc(m.instructions)}</div>`).join("")}</div>`;
  if (perms.includes("View allergies and emergency information"))
    html += `<div class="prev-item"><div class="prev-pattern">Allergies &amp; emergency info</div><div class="prev-action" style="font-weight:500">Allergies: ${esc(dep.allergies.join(", ") || "None recorded")} · Blood type ${esc(dep.bloodType)}<br>Emergency contact: ${esc(dep.emergencyContact)}</div></div>`;
  if (perms.includes("View patient-friendly health summaries"))
    html += `<div class="prev-item"><div class="prev-pattern">Health summary</div>${dep.patientSummary.map(x => `<p style="font-size:13.5px;margin-bottom:6px">${esc(x)}</p>`).join("")}</div>`;
  if (perms.includes("View referral status")) {
    const refs = getState().referrals.filter(r => r.patientIc === dep.ic);
    html += `<div class="prev-item"><div class="prev-pattern">Referrals</div>${refs.length ? refs.map(r => `<div class="prev-action" style="font-weight:500">${esc(r.department)}, ${esc(r.toCentre)} — ${esc(r.apptDate)} <span class="badge st-${esc(r.status.split(" ")[0])}">${esc(r.status)}</span></div>`).join("") : "<p style='font-size:13.5px'>No referrals.</p>"}</div>`;
  }
  html += `<p class="safety-note">Full medical history, doctor notes, sensitive records, and insurance details are not shared with caregivers.</p>`;
  $("fc-scoped").innerHTML = html;
  $("fc-scoped-card").classList.remove("hidden");
  $("fc-scoped-title").textContent = "Caring for " + dep.name;
  $("fc-scoped-card").scrollIntoView({ behavior: "smooth" });
}
function requestFamilyAccess() {
  const req = ["fr-name", "fr-ic", "fr-rel", "fr-contact", "fr-dep", "fr-reason"];
  let ok = true;
  req.forEach(id => { const f = $(id); f.closest(".field").classList.toggle("invalid", !f.value.trim()); if (!f.value.trim()) ok = false; });
  if (!ok) { showToast("Complete the highlighted fields."); return; }
  const perms = Array.from(document.querySelectorAll(".fr-perm:checked")).map(x => x.value);
  if (!perms.length) { showToast("Select at least one permission to request."); return; }
  const s = getState();
  const me = getPatient(currentPatientIc());
  s.caregivers.push({
    id: "CG-2026-" + String(60 + s.caregivers.length).padStart(4, "0"),
    caregiverName: $("fr-name").value, caregiverIc: $("fr-ic").value,
    relationship: $("fr-rel").value, contact: $("fr-contact").value,
    dependantIc: me.ic, dependantName: me.name,
    reason: $("fr-reason").value, permissions: perms,
    consent: "Consent to be confirmed at the next clinic visit",
    status: "Pending",
    audit: [`${nowStr()} — Access requested via ${me.name}'s account`]
  });
  setState(s);
  addNotification(me.ic, `Caregiver access request submitted for ${$("fr-name").value}. A doctor will verify it at your next visit.`);
  showToast("Request submitted for doctor verification.");
  renderFamily();
  req.forEach(id => $(id).value = "");
}

/* ---------------- Small realistic actions ---------------- */
function actionToast(label) { showToast(label); }

/* ---------------- Insurance page ---------------- */
function initInsurancePage() {
  const p = getPatient(currentPatientIc()) || getPatient(getSelectedIc()) || PATIENTS[0];
  fillCard(p);
  $("ins-ic-line").textContent = "Verified against Malaysian IC " + p.ic.slice(0, 6) + "-**-****.";
}

/* ---------------- Page init ---------------- */
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "doctor") {
    if (currentDoctor()) {
      $("doctor-login-view").classList.add("hidden");
      $("doctor-dashboard-view").classList.remove("hidden");
      renderDoctorDashboard();
    }
  }
  if (page === "assessment") { if (requireDoctor()) initAssessmentPage(); }
  if (page === "history") { if (requireDoctor()) initHistoryPage(); }
  if (page === "referrals") { if (requireDoctor()) initReferralsPage(); }
  if (page === "patient") { if (requirePatient()) initPatientPage(); }
  if (page === "family") { if (requirePatient()) initFamilyPage(); }
  if (page === "insurance") { initInsurancePage(); }
});

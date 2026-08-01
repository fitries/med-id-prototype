/* ============================================================
   Med ID — Data Layer
   ============================================================ */

const DOCTORS = [
  {
    name: "Dr Sarah Lim", mmcId: "MMC123456", password: "MedID@2026",
    phone: "012-3456789", code: "654321",
    clinic: "Klinik Kesihatan Petra Jaya", facilityType: "Government Clinic"
  },
  {
    name: "Dr Jonathan Wong", mmcId: "MMC654321", password: "MedID@2026",
    phone: "019-8877665", code: "654321",
    clinic: "Normah Medical Specialist Centre", facilityType: "Specialist Centre"
  }
];

const SPECIALIST_CENTRES = {
  "Normah Medical Specialist Centre": ["Cardiology", "Orthopaedics", "Endocrinology", "Respiratory Medicine", "Ophthalmology"],
  "Sarawak General Hospital": ["Cardiology", "Nephrology", "Orthopaedics", "Medicine"],
  "Sarawak Heart Centre": ["Cardiology", "Cardiothoracic Surgery"]
};

const PATIENTS = [
  {
    ic: "010365110330", medicalId: "MEDID-2026-004512",
    name: "Ahmad bin Abdullah", age: 61, gender: "Male", bloodType: "O+",
    tac: "123456",
    allergies: ["Penicillin"], riskLevel: "Moderate",
    conditions: ["Hypertension", "Type 2 Diabetes Mellitus"],
    medications: [
      { name: "Amlodipine", purpose: "Controls blood pressure", dosage: "10 mg", instructions: "Once every morning after breakfast" },
      { name: "Metformin", purpose: "Controls blood sugar", dosage: "1000 mg", instructions: "Twice daily with meals" },
      { name: "Atorvastatin", purpose: "Lowers cholesterol", dosage: "20 mg", instructions: "Once at night" }
    ],
    currentClinic: "Klinik Kesihatan Petra Jaya",
    emergencyContact: "Aminah binti Hassan (Wife) — 013-8765432",
    network: "KKM Primary Care Network — Sarawak",
    alerts: [
      { label: "Moderate Risk", type: "warn" },
      { label: "Penicillin Allergy", type: "danger" },
      { label: "Blood Test Required", type: "info" }
    ],
    insurance: { provider: "MediSecure Takaful Berhad", plan: "Essential Care Plan", policyNumber: "MST-88231975", memberId: "MS-0198-2233", coverageStatus: "Active", expiryDate: "31 December 2027" },
    nextAppointment: { clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim", date: "15 August 2026", time: "9:30 AM" },
    visits: [
      { date: "12 Jan 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Newly diagnosed: Hypertension; Type 2 Diabetes Mellitus",
        medication: "Amlodipine 5 mg OD; Metformin 500 mg BD",
        assessment: "BP 162/98 mmHg; BMI 29.4; WC 102 cm; monofilament intact; fundoscopy normal",
        tests: "FPG 9.8 mmol/L; HbA1c 8.6%; renal profile normal; LDL 3.8 mmol/L",
        nextAppointment: "9 Feb 2026", referral: "—" },
      { date: "9 Feb 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Follow-up: Hypertension; T2DM",
        medication: "Amlodipine 5 mg OD; Metformin 500 mg BD",
        assessment: "BP 158/95 mmHg; weight down 1 kg; feet — no lesions",
        tests: "FPG 8.9 mmol/L", nextAppointment: "9 Mar 2026", referral: "—" },
      { date: "9 Mar 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Faizal Rahman",
        diagnosis: "Follow-up: persistently elevated BP",
        medication: "Amlodipine increased to 10 mg OD; Metformin 500 mg BD",
        assessment: "BP 156/94 mmHg; BMI 29.0; foot exam normal",
        tests: "FPG 8.4 mmol/L", nextAppointment: "13 Apr 2026", referral: "—" },
      { date: "13 Apr 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Follow-up: BP improving; suboptimal glycaemic control; dyslipidaemia",
        medication: "Amlodipine 10 mg OD; Metformin increased to 1000 mg BD; Atorvastatin 20 mg ON started",
        assessment: "BP 148/90 mmHg; WC 100 cm",
        tests: "HbA1c 7.9%; LDL 3.4 mmol/L; renal profile normal",
        nextAppointment: "13 Jul 2026", referral: "—" },
      { date: "13 Jul 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Follow-up: Hypertension and T2DM — improving",
        medication: "Amlodipine 10 mg OD; Metformin 1000 mg BD; Atorvastatin 20 mg ON",
        assessment: "BP 142/88 mmHg; BMI 28.6; monofilament intact; fundoscopy normal",
        tests: "FPG 7.2 mmol/L; HbA1c 7.4%; LDL 2.9 mmol/L",
        nextAppointment: "15 Aug 2026", referral: "—" }
    ],
    overview: {
      "Active conditions": [
        "Hypertension and Type 2 Diabetes Mellitus, both diagnosed January 2026, co-managed in primary care."
      ],
      "Recent clinical changes": [
        "BP trended down from 162/98 to 142/88 mmHg over five visits.",
        "HbA1c improved from 8.6% to 7.4%; FPG from 9.8 to 7.2 mmol/L.",
        "BMI reduced from 29.4 to 28.6."
      ],
      "Current medications & dosage changes": [
        "Amlodipine increased 5 mg → 10 mg (Mar 2026) after persistently elevated readings.",
        "Metformin up-titrated 500 mg → 1000 mg BD (Apr 2026).",
        "Atorvastatin 20 mg ON started (Apr 2026) for dyslipidaemia."
      ],
      "Key assessment findings & investigation trends": [
        "Monofilament and fundoscopy normal — no neuropathy or retinopathy to date.",
        "Renal profile normal throughout; LDL 3.8 → 2.9 mmol/L after statin."
      ],
      "Allergies & safety alerts": ["Penicillin allergy — documented.", "Risk level: Moderate."],
      "Adherence & missed appointments": ["All five scheduled visits attended; reports good medication adherence."],
      "Pending tests & follow-up actions": ["Repeat renal and lipid profiles due at next visit.", "Blood test flagged as pending."],
      "Preventive-care considerations": ["Annual diabetic foot and eye screening due January 2027."],
      "Next appointment / referral": ["Next review: 15 August 2026, Klinik Kesihatan Petra Jaya (Dr Sarah Lim)."]
    },
    patientSummary: [
      "You are being treated for high blood pressure and diabetes, diagnosed in January this year.",
      "Your blood pressure medicine (Amlodipine) was increased from 5 mg to 10 mg, your diabetes medicine (Metformin) was increased, and a cholesterol medicine (Atorvastatin) was added.",
      "The good news: your blood pressure, blood sugar, and cholesterol have all improved at your recent check-ups. Your foot and eye examinations were normal.",
      "Please keep taking your medicines as prescribed and attend your next appointment on 15 August 2026."
    ],
    timeline: [
      { period: "January 2026", events: ["Diagnosed with Hypertension and Type 2 Diabetes", "Started Amlodipine 5 mg and Metformin 500 mg"] },
      { period: "March 2026", events: ["Blood pressure remained elevated", "Amlodipine increased to 10 mg"] },
      { period: "April 2026", events: ["Metformin increased to 1000 mg", "Atorvastatin started for cholesterol"] },
      { period: "July 2026", events: ["Blood pressure and blood sugar improving", "Continue current treatment"] }
    ],
    preventive: [
      { pattern: "Repeated elevated blood-pressure readings across recent visits", action: "Continue home blood-pressure monitoring and review the log at the next visit", priority: "Medium", timeframe: "Before next appointment", why: "Checking your blood pressure at home helps your doctor see how well your treatment is working between visits." },
      { pattern: "Type 2 Diabetes — annual screening cycle", action: "Schedule annual diabetic foot and eye screening", priority: "Medium", timeframe: "By January 2027", why: "A yearly foot and eye check helps find small changes early, when they are easiest to manage." },
      { pattern: "Age 61 with chronic conditions", action: "Offer seasonal influenza vaccination", priority: "Low", timeframe: "Next visit", why: "A flu jab gives extra protection, which is helpful when managing long-term conditions." }
    ]
  },

  {
    ic: "440215135524", medicalId: "MEDID-2026-001108",
    name: "Halimah binti Osman", age: 82, gender: "Female", bloodType: "O+",
    tac: "123456",
    allergies: ["NSAIDs (Aspirin)"], riskLevel: "High",
    conditions: ["Hypertension", "Osteoarthritis (both knees)"],
    medications: [
      { name: "Perindopril", purpose: "Controls blood pressure", dosage: "4 mg", instructions: "Once every morning" },
      { name: "Paracetamol", purpose: "Relieves knee pain", dosage: "1 g", instructions: "Up to three times daily when needed" },
      { name: "Calcium + Vitamin D", purpose: "Supports bone health", dosage: "1 tablet", instructions: "Once daily with food" }
    ],
    currentClinic: "Klinik Kesihatan Petra Jaya",
    emergencyContact: "Ahmad bin Abdullah (Son) — 011-2345678",
    network: "KKM Primary Care Network — Sarawak",
    alerts: [
      { label: "High Risk", type: "danger" },
      { label: "NSAID Allergy", type: "danger" },
      { label: "Fall Risk", type: "warn" }
    ],
    insurance: { provider: "SeniorCare Takaful Scheme", plan: "Senior Protection Plan", policyNumber: "SCT-55120044", memberId: "SC-4402-1188", coverageStatus: "Active", expiryDate: "30 June 2027" },
    nextAppointment: { clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim", date: "22 August 2026", time: "10:15 AM" },
    visits: [
      { date: "10 Feb 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Bilateral knee pain — osteoarthritis; Hypertension review",
        medication: "Perindopril 4 mg OD continued; Paracetamol 1 g TDS PRN started",
        assessment: "BP 150/88 mmHg; crepitus both knees; gait slow but steady",
        tests: "Renal profile normal", nextAppointment: "14 Apr 2026", referral: "—" },
      { date: "14 Apr 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Osteoarthritis — worsening right knee",
        medication: "No change",
        assessment: "BP 138/84 mmHg; right knee swelling, reduced flexion",
        tests: "Knee X-ray: moderate degenerative changes", nextAppointment: "16 Jun 2026", referral: "—" },
      { date: "16 Jun 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Osteoarthritis affecting mobility; fall at home (no injury)",
        medication: "No change",
        assessment: "BP 140/86 mmHg; uses walking stick; fall-risk assessment started",
        tests: "—", nextAppointment: "18 Jul 2026", referral: "Orthopaedic referral initiated" },
      { date: "18 Jul 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Pre-referral review — stable",
        medication: "No change",
        assessment: "BP 136/82 mmHg; mobility unchanged; home safety discussed",
        tests: "—", nextAppointment: "22 Aug 2026", referral: "Orthopaedics — appointment scheduled" }
    ],
    overview: {
      "Active conditions": ["Hypertension — controlled on Perindopril 4 mg.", "Osteoarthritis of both knees, right worse than left, now limiting mobility."],
      "Recent clinical changes": ["Right knee symptoms progressed Feb → Jun 2026 despite analgesia.", "One fall at home in June 2026, no injury; fall-risk assessment started."],
      "Current medications & dosage changes": ["Perindopril 4 mg OD (unchanged).", "Paracetamol 1 g TDS PRN started Feb 2026 — NSAIDs avoided due to allergy.", "Calcium + Vitamin D daily."],
      "Key assessment findings & investigation trends": ["BP improved 150/88 → 136/82 mmHg.", "Knee X-ray (Apr 2026): moderate degenerative changes."],
      "Allergies & safety alerts": ["NSAID (Aspirin) allergy — avoid NSAID analgesia.", "Risk level: High — elderly, fall risk."],
      "Adherence & missed appointments": ["Attends with support from her son; no missed visits."],
      "Pending tests & follow-up actions": ["Complete fall-risk assessment and home-safety follow-up."],
      "Preventive-care considerations": ["Bone-density assessment and pneumococcal vaccination to be considered."],
      "Next appointment / referral": ["Orthopaedics, Normah Medical Specialist Centre — 5 September 2026.", "Primary-care review: 22 August 2026, Klinik Kesihatan Petra Jaya."]
    },
    patientSummary: [
      "You are receiving care for high blood pressure and knee arthritis.",
      "Your blood pressure has improved nicely with your current medicine.",
      "Because your right knee has been making walking harder, your doctor has arranged for you to see a bone-and-joint specialist at Normah Medical Specialist Centre on 5 September 2026.",
      "Please continue your medicines, use your walking stick, and take care to keep walkways at home clear."
    ],
    timeline: [
      { period: "February 2026", events: ["Knee arthritis assessed", "Started regular pain relief"] },
      { period: "April 2026", events: ["Right knee worsening", "X-ray showed moderate arthritis"] },
      { period: "June 2026", events: ["Fall at home — no injury", "Specialist referral started"] },
      { period: "July 2026", events: ["Specialist appointment scheduled", "Home safety reviewed"] }
    ],
    preventive: [
      { pattern: "Age 82 with a recent fall and mobility limitation", action: "Complete structured fall-risk assessment and home-safety review", priority: "High", timeframe: "Within 4 weeks", why: "Small changes at home and simple balance checks can greatly reduce the chance of another fall." },
      { pattern: "Elderly patient — bone health", action: "Consider bone-density (DEXA) assessment", priority: "Medium", timeframe: "Within 3 months", why: "Checking bone strength helps your doctor protect you against fractures." },
      { pattern: "Age above 65", action: "Offer pneumococcal and seasonal influenza vaccination", priority: "Medium", timeframe: "Next visit", why: "These vaccinations give valuable extra protection at your age." }
    ]
  },

  {
    ic: "020118135678", medicalId: "MEDID-2026-007733",
    name: "Nurul Aisyah binti Rahim", age: 24, gender: "Female", bloodType: "A+",
    tac: "123456",
    allergies: [], riskLevel: "Low",
    conditions: ["Asthma (mild persistent)"],
    medications: [
      { name: "Budesonide inhaler", purpose: "Prevents asthma symptoms", dosage: "200 mcg", instructions: "Two puffs, morning and night" },
      { name: "Salbutamol inhaler", purpose: "Quick relief of symptoms", dosage: "100 mcg", instructions: "Two puffs when needed" }
    ],
    currentClinic: "Klinik Kesihatan Petra Jaya",
    emergencyContact: "Rahim bin Yusof (Father) — 013-2211445",
    network: "KKM Primary Care Network — Sarawak",
    alerts: [
      { label: "Low Risk", type: "ok" },
      { label: "Inhaler Technique Review Due", type: "info" }
    ],
    insurance: { provider: "SecureLife Insurance Berhad", plan: "Young Adult Plan", policyNumber: "SLI-33447788", memberId: "SL-0201-7733", coverageStatus: "Active", expiryDate: "31 March 2027" },
    nextAppointment: { clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim", date: "3 October 2026", time: "11:00 AM" },
    visits: [
      { date: "5 Mar 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Asthma exacerbation triggered by upper respiratory infection",
        medication: "Budesonide 200 mcg BD started; Salbutamol PRN",
        assessment: "Mild wheeze; SpO2 97%; PEFR 380 L/min",
        tests: "—", nextAppointment: "7 May 2026", referral: "—" },
      { date: "7 May 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Asthma — improving control",
        medication: "No change",
        assessment: "No wheeze; inhaler technique corrected; PEFR 420 L/min",
        tests: "—", nextAppointment: "3 Jul 2026", referral: "—" },
      { date: "3 Jul 2026", clinic: "Klinik Kesihatan Petra Jaya", doctor: "Dr Sarah Lim",
        diagnosis: "Asthma — well controlled",
        medication: "No change",
        assessment: "Symptom-free; reliever used less than twice weekly; PEFR 450 L/min",
        tests: "—", nextAppointment: "3 Oct 2026", referral: "—" }
    ],
    overview: {
      "Active conditions": ["Mild persistent asthma, diagnosed March 2026 after infection-triggered exacerbation."],
      "Recent clinical changes": ["PEFR improved 380 → 450 L/min over three visits.", "Reliever use now under twice weekly — consistent with good control."],
      "Current medications & dosage changes": ["Budesonide 200 mcg BD started March 2026.", "Salbutamol PRN for relief."],
      "Key assessment findings & investigation trends": ["No wheeze at the last two reviews; SpO2 normal throughout."],
      "Allergies & safety alerts": ["No known drug allergies.", "Risk level: Low."],
      "Adherence & missed appointments": ["Good adherence; inhaler technique corrected May 2026."],
      "Pending tests & follow-up actions": ["Reassess inhaler technique at next review."],
      "Preventive-care considerations": ["Annual influenza vaccination recommended for asthma."],
      "Next appointment / referral": ["Next review: 3 October 2026, Klinik Kesihatan Petra Jaya."]
    },
    patientSummary: [
      "You are being treated for asthma, which was diagnosed in March this year.",
      "Your preventer inhaler (Budesonide) is working well — your breathing tests have improved steadily and you now rarely need your blue reliever inhaler.",
      "Keep using your preventer inhaler every morning and night, even when you feel well.",
      "Your next check-up is on 3 October 2026."
    ],
    timeline: [
      { period: "March 2026", events: ["Asthma diagnosed after a chest infection", "Started daily preventer inhaler"] },
      { period: "May 2026", events: ["Breathing improving", "Inhaler technique corrected"] },
      { period: "July 2026", events: ["Asthma well controlled", "Continue current inhalers"] }
    ],
    preventive: [
      { pattern: "Asthma on regular preventer therapy", action: "Offer annual influenza vaccination", priority: "Medium", timeframe: "Before year end", why: "A flu jab lowers the chance of chest infections that can trigger asthma." },
      { pattern: "New inhaler user (first year)", action: "Review inhaler technique at every visit this year", priority: "Low", timeframe: "Each visit", why: "Good technique makes sure the full dose of medicine reaches your lungs." }
    ]
  }
];

/* Seed records loaded into session state on first run */
const SEED_REFERRALS = [
  {
    id: "REF-2026-0142", patientIc: "440215135524",
    facilityType: "Government Clinic", fromFacility: "Klinik Kesihatan Petra Jaya",
    doctor: "Dr Sarah Lim", mmcId: "MMC123456",
    toCentre: "Normah Medical Specialist Centre", department: "Orthopaedics",
    date: "16 June 2026", apptDate: "5 September 2026", apptTime: "9:00 AM",
    priority: "Routine",
    reason: "Progressive right-knee osteoarthritis limiting mobility despite regular analgesia; for specialist assessment and management options.",
    diagnosis: "Osteoarthritis, right knee (moderate)",
    history: "Bilateral knee OA since Feb 2026; one fall at home Jun 2026 (no injury); hypertension controlled.",
    medication: "Perindopril 4 mg OD; Paracetamol 1 g TDS PRN; Calcium + Vitamin D",
    allergies: "NSAIDs (Aspirin)",
    results: "Knee X-ray Apr 2026: moderate degenerative changes. BP 136/82 mmHg.",
    notes: "Patient attends with her son (verified caregiver).",
    status: "Appointment Scheduled"
  }
];

const SEED_CAREGIVERS = [
  {
    id: "CG-2026-0031",
    caregiverName: "Ahmad bin Abdullah", caregiverIc: "010365110330",
    relationship: "Son", contact: "011-2345678",
    dependantIc: "440215135524", dependantName: "Halimah binti Osman",
    reason: "Elderly parent with limited mobility; assists with appointments and medicines",
    permissions: ["View upcoming appointments", "View current medications and instructions", "View allergies and emergency information", "View patient-friendly health summaries", "View referral status", "Receive medication or appointment reminders"],
    consent: "Patient consent recorded in clinic on 16 June 2026",
    status: "Approved",
    verifiedBy: "Dr Sarah Lim", verifierMmc: "MMC123456",
    facility: "Klinik Kesihatan Petra Jaya",
    approvedDate: "16 June 2026", expiryDate: "16 June 2027",
    audit: [
      "16 Jun 2026, 10:42 AM — Access approved by Dr Sarah Lim (MMC123456)",
      "20 Jun 2026, 8:15 PM — Ahmad viewed medications and instructions",
      "18 Jul 2026, 9:03 PM — Ahmad viewed upcoming appointments"
    ]
  },
  {
    id: "CG-2026-0057",
    caregiverName: "Farid bin Abdullah", caregiverIc: "030770131122",
    relationship: "Son", contact: "017-6655443",
    dependantIc: "440215135524", dependantName: "Halimah binti Osman",
    reason: "Second son requesting access to help coordinate specialist appointment",
    permissions: ["View upcoming appointments", "View referral status"],
    consent: "Patient consent pending confirmation at next visit",
    status: "Pending",
    audit: ["28 Jul 2026, 6:31 PM — Access requested by Farid bin Abdullah"]
  }
];

function findPatientBase(q) {
  q = (q || "").trim().toUpperCase();
  return PATIENTS.find(p => p.ic === q || p.medicalId.toUpperCase() === q) || null;
}
function findDoctor(mmc) {
  return DOCTORS.find(d => d.mmcId.toUpperCase() === (mmc || "").trim().toUpperCase()) || null;
}

// Learning Quest — seed data from the Fresher tracker PDF (all freshers).
// Status, links, notes, comments and sign-offs live in the store (store.js), not here.
window.LQ_DATA = (function () {
  "use strict";

  // The 19 tasks every fresher does. Item IDs are <person prefix>-<number>, e.g. NI-03.
  const TEMPLATE = {
    "01": { track: "Onboarding", type: "Setup",
      task: "Udemy access, AWS free tier, Databricks Free Edition, Snowflake trial, GitHub account; intro call with lead",
      output: "Setup checklist signed off by lead", stretch: "" },
    "02": { track: "AI full stack", type: "Course",
      task: "Modern Product Engineering 0→1 + Generative AI for Software Engineers",
      output: "Udemy completion certificates", stretch: "" },
    "03": { track: "AI full stack", type: "Demo + deck",
      task: "Small web app built end to end with Claude Code or Cursor (e.g. a simple learning-progress dashboard)",
      output: "GitHub repo + live URL + prompt log + 3–5 slide deck", stretch: "Deploy on AWS (Amplify / Lambda) with login" },
    "04": { track: "AI full stack", type: "Cert",
      task: "AWS Certified Cloud Practitioner (CLF-C02) – course: AWS Certified Cloud Practitioner",
      output: "Exam passed – Credly badge link", stretch: "Score 850+" },
    "05": { track: "ML & MLOps", type: "Course",
      task: "Machine Learning A-Z + Complete MLOps Bootcamp",
      output: "Udemy completion certificates", stretch: "" },
    "06": { track: "ML & MLOps", type: "Demo + deck",
      task: "End-to-end ML model with MLflow tracking, model registry and a served endpoint (e.g. predictive maintenance on sensor data)",
      output: "Repo + 3–5 slide deck + 5-min recording", stretch: "Drift monitoring + scheduled retraining" },
    "07": { track: "Showcase", type: "Showcase",
      task: "Showcase #1: present items 03 + 06 to lead, Anuhya and Narender",
      output: "10-min live demo", stretch: "" },
    "08": { track: "AI & GenAI", type: "Course",
      task: "Artificial Intelligence A-Z + LangChain",
      output: "Udemy completion certificates", stretch: "" },
    "09": { track: "AI & GenAI", type: "Demo + deck",
      task: "RAG assistant (LangChain) over TAO accelerator docs; answers cite their sources",
      output: "Repo + 3–5 slide deck + 5-min recording", stretch: "Evaluation question set + guardrails; run on Amazon Bedrock" },
    "10": { track: "Agentic AI", type: "Course",
      task: "AI Agents",
      output: "Udemy completion certificate", stretch: "" },
    "11": { track: "Agentic AI", type: "Demo + deck",
      task: "Multi-tool agent for a data task (e.g. data-quality agent that checks a table, explains failures and proposes a fix)",
      output: "Repo + 3–5 slide deck + 5-min recording", stretch: "Human approval step + action log (ties to accelerator D1 / D3)" },
    "12": { track: "AI & GenAI", type: "Cert",
      task: "AWS Certified AI Practitioner (AIF-C01)",
      output: "Exam passed – Credly badge link", stretch: "" },
    "13": { track: "Showcase", type: "Showcase",
      task: "Showcase #2: present items 09 + 11",
      output: "10-min live demo", stretch: "" },
    "14": { track: "Data engineering", type: "Course",
      task: "Choose one platform: Databricks (Data Engineer Associate learning path) or Snowflake (Ultimate SnowPro Core). Record the choice",
      output: "Udemy completion certificate", stretch: "" },
    "15": { track: "Data engineering", type: "Demo + deck",
      task: "Incremental bronze → silver → gold pipeline on the chosen platform, following the Common DE Standards (incremental load, MERGE, bad-rows table, parameters, scheduled job)",
      output: "Repo + 3–5 slide deck + 5-min recording", stretch: "Source-to-target parity check with pass / fail result (ties to accelerator A5)" },
    "16": { track: "Data engineering", type: "Cert",
      task: "Databricks Certified Data Engineer Associate OR SnowPro Core (COF-C03) – same platform as the course",
      output: "Exam passed – badge link", stretch: "Rebuild the same pipeline on the other platform (Databricks ↔ Snowflake)" },
    "17": { track: "Computer vision & Spatial AI", type: "Course",
      task: "Modern Computer Vision + Spatial Data Science in Python + ML in GIS & Remote Sensing + Prediction Maps in GIS",
      output: "Udemy completion certificates", stretch: "" },
    "18": { track: "Computer vision & Spatial AI", type: "Demo + deck",
      task: "Object detection on images / video (YOLO) + a spatial prediction map (XGBoost / random forest on GIS data)",
      output: "Repo + 3–5 slide deck + 5-min recording", stretch: "Combine both: detect features from street / satellite imagery and plot them on a map" },
    "19": { track: "Showcase", type: "Final demo day",
      task: "Final demo day with Vamsi: best 3 builds + one consolidated deck of everything learned",
      output: "15-min live demo + consolidated deck", stretch: "" }
  };

  // [week, due date] per item number.
  const SCHEDULE_8_WEEKS = {
    "01": [0, "2026-11-27"], "02": [1, "2026-12-04"], "03": [1, "2026-12-04"], "04": [2, "2026-12-11"],
    "05": [3, "2026-12-18"], "06": [3, "2026-12-18"], "07": [3, "2026-12-18"],
    "08": [5, "2026-12-31"], "09": [5, "2026-12-31"],
    "10": [6, "2027-01-08"], "11": [6, "2027-01-08"], "12": [6, "2027-01-08"], "13": [6, "2027-01-08"],
    "14": [7, "2027-01-15"], "15": [7, "2027-01-15"],
    "16": [8, "2027-01-22"], "17": [8, "2027-01-22"], "18": [8, "2027-01-22"], "19": [8, "2027-01-22"]
  };

  // Abhinav's rows in the PDF use a 7-week schedule.
  const SCHEDULE_7_WEEKS = {
    "01": [0, "2026-11-27"], "02": [1, "2026-12-04"], "03": [1, "2026-12-04"], "04": [2, "2026-12-11"],
    "05": [3, "2026-12-18"], "06": [3, "2026-12-18"], "07": [3, "2026-12-18"],
    "08": [4, "2026-12-25"], "09": [4, "2026-12-25"],
    "10": [5, "2027-01-01"], "11": [5, "2027-01-01"], "12": [5, "2027-01-01"], "13": [5, "2027-01-01"],
    "14": [6, "2027-01-08"], "15": [6, "2027-01-08"],
    "16": [7, "2027-01-08"], "17": [7, "2027-01-15"], "18": [7, "2027-01-15"], "19": [7, "2027-01-15"]
  };

  const people = [
    { id: "NI", name: "Nithya", username: "nithya", lead: "rithvik", schedule: SCHEDULE_8_WEEKS },
    { id: "AK", name: "Akansha", username: "akansha", lead: "rithvik", schedule: SCHEDULE_8_WEEKS },
    { id: "RA", name: "Abhinav", username: "abhinav", lead: "ram", schedule: SCHEDULE_7_WEEKS }
  ];

  const leads = [
    { username: "rithvik", name: "Rithvik" },
    { username: "ram", name: "Ram" }
  ];

  // DEMO MODE ONLY. These passwords ship to the browser and are not secure.
  // Replace with a real identity provider (e.g. Amazon Cognito) before using real data.
  const DEMO_PASSWORDS = {
    nithya: "quest-nithya",
    akansha: "quest-akansha",
    abhinav: "quest-abhinav",
    rithvik: "lead-rithvik",
    ram: "lead-ram"
  };

  // Statuses already recorded in the PDF.
  const SEED = {
    "RA-02": { status: "In progress", notes: "From tracker: started Generative AI for Software Engineers." }
  };

  function person(id) { return people.find((p) => p.id === id) || null; }

  function itemsFor(personId) {
    const p = person(personId);
    if (!p) return [];
    return Object.keys(TEMPLATE).map((n) => ({
      id: `${p.id}-${n}`,
      num: n,
      week: p.schedule[n][0],
      due: p.schedule[n][1],
      ...TEMPLATE[n]
    }));
  }

  function findUser(username) {
    const u = String(username || "").trim().toLowerCase();
    const p = people.find((x) => x.username === u);
    if (p) {
      const lead = leads.find((l) => l.username === p.lead);
      return { username: p.username, name: p.name, role: "fresher", personId: p.id, leadName: lead ? lead.name : "" };
    }
    const l = leads.find((x) => x.username === u);
    if (l) return { username: l.username, name: l.name, role: "lead", team: people.filter((x) => x.lead === l.username).map((x) => x.id) };
    return null;
  }

  return { program: "Fresher training", people, leads, DEMO_PASSWORDS, SEED, person, itemsFor, findUser };
})();

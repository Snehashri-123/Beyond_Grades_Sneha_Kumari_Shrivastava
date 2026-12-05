let lang = "hi";
let kbData = [];
let selectedHobbies = new Set();
let surveyRows = [];
let chartInstance = null;

const UI = {
  hi: {
    title: "🎓 Beyond Grades",
    subtitle: "अपनी रुचियों को अपनी पढ़ाई और करियर से जोड़िए",
    tabs: ["🧭 मेरा रास्ता", "💬 AI साथी", "🎤 टैलेंट स्टूडियो", "📊 सर्वे इनसाइट्स", "🛡️ ज़िम्मेदार AI"],
    subject: "आपका विषय (जैसे: दर्शनशास्त्र, इतिहास, हिंदी)",
    hobbies: "आपकी रुचियाँ चुनिए",
    extra: "कोई और रुचि? (अपने शब्दों में लिखिए)",
    career: "आप भविष्य में क्या करना चाहते हैं? (पता न हो तो खाली छोड़ें)",
    go: "मेरा रास्ता दिखाइए",
    need_input: "कृपया कम से कम एक रुचि चुनें या लिखें।",
    matches: "आपकी रुचियाँ इन अवधारणाओं से जुड़ती हैं",
    relevance: "मेल (समानता का अनुमान)",
    careers: "संभावित करियर",
    skills: "सीखने योग्य कौशल",
    resource: "कहाँ से शुरू करें",
    ai_plan: "🤖 आपके लिए सुझाया गया 4 हफ़्ते का लर्निंग प्लान",
    week: "हफ़्ता",
    think: "सोचने के लिए एक सवाल",
    chat_hint: "किसी विषय के बारे में पूछिए, जैसे: 'कांट की नैतिकता आसान भाषा में समझाओ'",
    chat_intro: "मैं आपका द्विभाषी सीखने का साथी हूँ। कोई भी कठिन विषय पूछिए।",
    studio_desc: "अपनी रचनात्मकता (कविता, विचार, या भाषण) नीचे लिखें। यह टूल आपकी सोच और दर्शन से जुड़े पहलुओं को पहचानने में मदद करेगा।",
    survey_up: "सर्वे की CSV फ़ाइल अपलोड करें (Google Form से Download करें)",
    survey_col: "कौन-सा कॉलम देखना है?",
    survey_rows: "कुल जवाब",
    survey_empty: "अभी कोई फ़ाइल अपलोड नहीं हुई है। ऊपर से CSV फ़ाइल चुनने पर यहाँ चार्ट दिखेंगे।",
    disclaimer: "यह सुझाव मार्गदर्शन के लिए हैं, अंतिम सच नहीं। कृपया अपने शिक्षक या करियर सलाहकार से भी पूछें।"
  },
  en: {
    title: "🎓 Beyond Grades",
    subtitle: "Connect your interests with your studies and career",
    tabs: ["🧭 My Path", "💬 AI Companion", "🎤 Talent Studio", "📊 Survey Insights", "🛡️ Responsible AI"],
    subject: "Your subject (e.g. Philosophy, History, Hindi)",
    hobbies: "Choose your interests",
    extra: "Any other interest? (write in your own words)",
    career: "What would you like to do in future? (leave blank if unsure)",
    go: "Show my path",
    need_input: "Please choose or write at least one interest.",
    matches: "Your interests connect with these ideas",
    relevance: "Match (similarity estimate)",
    careers: "Possible careers",
    skills: "Skills to build",
    resource: "Where to start",
    ai_plan: "🤖 Suggested 4-week learning plan for you",
    week: "Week",
    think: "A question to think about",
    chat_hint: "Ask about any topic, e.g. 'Explain Kant's ethics in simple words'",
    chat_intro: "I am your bilingual learning companion. Ask me any difficult topic.",
    studio_desc: "Write your poem, reflection, or short speech below to discover philosophical and career connections.",
    survey_up: "Upload the survey CSV (download it from Google Forms)",
    survey_col: "Which column to view?",
    survey_rows: "Total responses",
    survey_empty: "No file uploaded yet. Charts will appear here once you select a CSV file.",
    disclaimer: "These suggestions are guidance, not final truth. Please also ask your teacher or a career counsellor."
  }
};

const RESPONSIBLE_HTML = {
  hi: `<h3>हम AI का उपयोग कैसे सुरक्षित और ज़िम्मेदार रखते हैं</h3>
  <ol>
    <li><strong>गोपनीयता:</strong> यह ऐप आपका नाम या निजी जानकारी नहीं माँगता और आपके जवाब सेव नहीं करता।</li>
    <li><strong>सहमति:</strong> सर्वे में सिर्फ़ ज़रूरी जानकारी, और वह भी सहमति से ली जाती है।</li>
    <li><strong>पक्षपात से बचाव:</strong> सुझाव सभी विषयों और पृष्ठभूमि के विद्यार्थियों के लिए समान रखे गए हैं।</li>
    <li><strong>जाँच ज़रूरी:</strong> AI गलत हो सकता है। कोई भी जानकारी इस्तेमाल करने से पहले जाँच लें।</li>
    <li><strong>पारदर्शिता:</strong> "मेल" का स्कोर सिर्फ़ शब्दों की समानता का अनुमान है, सही होने का प्रतिशत नहीं।</li>
    <li><strong>सीमाएँ:</strong> यह एक प्रोटोटाइप है, पेशेवर करियर काउंसलिंग का विकल्प नहीं।</li>
  </ol>`,
  en: `<h3>How we keep AI use safe and responsible</h3>
  <ol>
    <li><strong>Privacy:</strong> This app does not ask for your name or personal details and does not save your answers.</li>
    <li><strong>Consent:</strong> The survey collects only necessary information, with consent.</li>
    <li><strong>Avoiding bias:</strong> Suggestions are designed to be fair across subjects and backgrounds.</li>
    <li><strong>Verify:</strong> AI can be wrong. Check any information before relying on it.</li>
    <li><strong>Transparency:</strong> The "match" score is only a text-similarity estimate, not a percentage of correctness.</li>
    <li><strong>Limits:</strong> This is a prototype, not a replacement for professional career counselling.</li>
  </ol>`
};

// Load knowledge_base.csv automatically
window.addEventListener("DOMContentLoaded", () => {
  Papa.parse("knowledge_base.csv", {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: function(results) {
      kbData = results.data;
      renderUI();
    }
  });

  document.getElementById("lang-toggle").addEventListener("click", () => {
    lang = lang === "hi" ? "en" : "hi";
    renderUI();
  });
});

function saveApiKey() {
  const key = document.getElementById("gemini-key").value.trim();
  if (key) {
    localStorage.setItem("GEMINI_API_KEY", key);
    alert(lang === "hi" ? "API Key सेव हो गई है!" : "API Key saved!");
  }
}

function renderUI() {
  const t = UI[lang];
  document.getElementById("app-title").textContent = t.title;
  document.getElementById("app-subtitle").textContent = t.subtitle;
  document.getElementById("lbl-subject").textContent = t.subject;
  document.getElementById("lbl-career").textContent = t.career;
  document.getElementById("lbl-hobbies").textContent = t.hobbies;
  document.getElementById("lbl-extra").textContent = t.extra;
  document.getElementById("btn-go").textContent = t.go;
  document.getElementById("chat-input").placeholder = t.chat_hint;
  document.getElementById("studio-desc").textContent = t.studio_desc;
  document.getElementById("lbl-survey-up").textContent = t.survey_up;
  document.getElementById("lbl-survey-col").textContent = t.survey_col;
  document.getElementById("lbl-survey-rows").textContent = t.survey_rows;
  document.getElementById("survey-empty").textContent = t.survey_empty;
  document.getElementById("disclaimer-box").textContent = t.disclaimer;
  document.getElementById("responsible-content").innerHTML = RESPONSIBLE_HTML[lang];

  // Render Tabs
  const tabsBar = document.getElementById("tabs-bar");
  const activeIdx = Array.from(document.querySelectorAll(".tab-panel")).findIndex(p => p.classList.contains("active"));
  tabsBar.innerHTML = "";
  t.tabs.forEach((tabName, idx) => {
    const btn = document.createElement("button");
    btn.className = "tab-btn" + (idx === (activeIdx >= 0 ? activeIdx : 0) ? " active" : "");
    btn.textContent = tabName;
    btn.onclick = () => switchTab(idx);
    tabsBar.appendChild(btn);
  });

  // Render Hobby Chips
  const chipsContainer = document.getElementById("hobby-chips");
  chipsContainer.innerHTML = "";
  kbData.forEach((row, idx) => {
    const label = lang === "hi" ? (row.hobby_hi || row.hobby_en) : row.hobby_en;
    if (!label) return;
    const chip = document.createElement("div");
    chip.className = "chip" + (selectedHobbies.has(idx) ? " selected" : "");
    chip.textContent = label;
    chip.onclick = () => {
      if (selectedHobbies.has(idx)) selectedHobbies.delete(idx);
      else selectedHobbies.add(idx);
      renderUI();
    };
    chipsContainer.appendChild(chip);
  });

  // Chat intro
  const chatBox = document.getElementById("chat-box");
  if (chatBox.children.length === 0) {
    chatBox.innerHTML = `<div class="msg bot">${t.chat_intro}</div>`;
  }
}

function switchTab(idx) {
  document.querySelectorAll(".tab-btn").forEach((b, i) => b.classList.toggle("active", i === idx));
  document.querySelectorAll(".tab-panel").forEach((p, i) => p.classList.toggle("active", i === idx));
}

async function generatePath() {
  const t = UI[lang];
  const subject = document.getElementById("inp-subject").value.trim();
  const extra = document.getElementById("inp-extra").value.trim();
  const career = document.getElementById("inp-career").value.trim();
  const resultsArea = document.getElementById("results-area");

  if (selectedHobbies.size === 0 && !extra) {
    alert(t.need_input);
    return;
  }

  // Match rows using selected chips + keyword matching on extra text
  let scored = kbData.map((row, idx) => {
    let score = selectedHobbies.has(idx) ? 0.85 : 0.1;
    if (extra) {
      const qWords = extra.toLowerCase().split(/\s+/);
      const docText = `${row.keywords} ${row.hobby_en} ${row.hobby_hi} ${row.concept_en}`.toLowerCase();
      qWords.forEach(w => { if (w.length > 2 && docText.includes(w)) score += 0.25; });
    }
    return { row, score: Math.min(score, 0.98) };
  });

  scored.sort((a, b) => b.score - a.score);
  const topMatches = scored.slice(0, 3);

  let html = `<h2>${t.matches}</h2>`;
  topMatches.forEach(({ row, score }) => {
    const concept = lang === "hi" ? row.concept_hi : row.concept_en;
    const link = lang === "hi" ? row.link_hi : row.link_en;
    const careers = lang === "hi" ? row.careers_hi : row.careers_en;
    const skills = lang === "hi" ? row.skills_hi : row.skills_en;
    const resource = lang === "hi" ? row.resource_hi : row.resource_en;

    html += `
      <div class="card">
        <span class="badge">${t.relevance}: ${Math.round(score * 100)}%</span>
        <h3>${concept}</h3>
        <p>${link}</p>
        <p><strong>💼 ${t.careers}:</strong> ${careers}</p>
        <p><strong>🛠️ ${t.skills}:</strong> ${skills}</p>
        <p><strong>📚 ${t.resource}:</strong> ${resource}</p>
      </div>
    `;
  });

  // 4-Week Plan (Uses Gemini if API key is present, otherwise smart structured plan)
  const topConcept = lang === "hi" ? topMatches[0].row.concept_hi : topMatches[0].row.concept_en;

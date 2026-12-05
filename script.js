const WORKER_URL = "https://workers.dev";

async function askGeminiAI(promptText) {
  try {
    const res = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: promptText }),
    });
    const data = await res.json();
    return data.reply || "AI se jawaab nahi mil paya. Dobara koshish karein.";
  } catch (err) {
    return "Network error: AI server se sampark nahi ho paya.";
  }
}

const knowledgeBase = [
  {
    id: "music", en: "Music / Singing", hi: "संगीत / गायन",
    cluster: "Aesthetician (सौंदर्य-खोजी)",
    conceptEn: "Aesthetics: Beauty, Emotion & Indian Rasa Theory (Natyashastra)",
    conceptHi: "सौंदर्यशास्त्र: सुंदरता, भाव और भारतीय रस-सिद्धांत (नाट्यशास्त्र)",
    thinkers: "Bharata Muni (भरत मुनि), Abhinavagupta (अभिनवगुप्त), Immanuel Kant",
    descEn: "Aesthetics and Indian Rasa theory explain how musical notes (Swara) evoke deep human emotions.",
    descHi: "सौंदर्यशास्त्र और भारतीय रस-सिद्धांत समझाते हैं कि संगीत के सुर हमारे भीतर गहरे भाव कैसे जगाते हैं।",
    careers: "Music Journalist, Arts Critic, Cultural Policy Researcher, Sound/Media Creator"
  },
  {
    id: "dancing", en: "Dancing / Performing Arts", hi: "नृत्य / अभिनय",
    cluster: "Aesthetician & Embodied Thinker (रस-साधक)",
    conceptEn: "Natyashastra: Bhava, Mudra & Embodied Expression",
    conceptHi: "नाट्यशास्त्र: भाव, मुद्रा और शारीरिक अभिव्यक्ति का दर्शन",
    thinkers: "Bharata Muni, Nandikeshvara (अभिनय दर्पण), Maurice Merleau-Ponty",
    descEn: "Dance unites mind and body to communicate stories and spiritual joy without words.",
    descHi: "नृत्य मन और शरीर को जोड़कर बिना शब्दों के गहरी कथा और आनंद व्यक्त करता है।",
    careers: "Choreographer, Movement/Art Therapist, Cultural Educator, Performing Arts Curator"
  },
  {
    id: "gaming", en: "Gaming / Video Games", hi: "गेमिंग / वीडियो गेम",
    cluster: "Logician & Tech-Ethicist (तर्कशील चिंतक)",
    conceptEn: "Philosophy of Mind, Virtual Reality Metaphysics & AI Ethics",
    conceptHi: "मन का दर्शन, आभासी दुनिया का तत्वमीमांसा और AI नैतिकता",
    thinkers: "René Descartes, Nick Bostrom, Samkhya & Maya (माया दर्शन)",
    descEn: "Is a virtual world 'real'? Gaming connects directly to metaphysics, simulation theory, and AI ethics.",
    descHi: "क्या आभासी दुनिया 'असली' है? गेमिंग मन के दर्शन, माया की अवधारणा और AI नीतिशास्त्र से जुड़ती है।",
    careers: "Game Narrative Designer, AI Ethics Researcher, UX Researcher, Game Journalist"
  },
  {
    id: "writing", en: "Writing / Poetry", hi: "लेखन / कविता",
    cluster: "Aesthetician & Hermeneutic Thinker (भाषा-चिंतक)",
    conceptEn: "Philosophy of Language: Meaning, Dhvani Theory & Expression",
    conceptHi: "भाषा का दर्शन: अर्थ, ध्वनि-सिद्धांत और अभिव्यक्ति",
    thinkers: "Bhartrhari (भर्तृहरि), Anandavardhana, Ludwig Wittgenstein",
    descEn: "Indian Sphota/Dhvani theory and Wittgenstein explore how words carry deeper poetic meaning.",
    descHi: "भारतीय स्फोट/ध्वनि सिद्धांत और भाषा-दर्शन समझाते हैं कि शब्दों में छिपा गहरा अर्थ कैसे प्रकट होता है।",
    careers: "Content Strategist, Editor, Copywriter, Journalist, Screenwriter"
  },
  {
    id: "reading", en: "Reading / Books", hi: "पढ़ना / किताबें",
    cluster: "Existentialist & Hermeneutic Thinker (व्याख्याकार)",
    conceptEn: "Hermeneutics: The Art of Interpreting Texts & Bhashya Tradition",
    conceptHi: "व्याख्या-शास्त्र: ग्रंथों को समझने की कला और भारतीय भाष्य-परंपरा",
    thinkers: "Adi Shankaracharya (आदि शंकराचार्य), Hans-Georg Gadamer, Paul Ricoeur",
    descEn: "Hermeneutics and Indian Bhashya traditions teach deep, critical interpretation of texts.",
    descHi: "व्याख्या-शास्त्र और भारतीय भाष्य-परंपरा ग्रंथों का गहन और आलोचनात्मक अध्ययन सिखाती है।",
    careers: "Academic Researcher, Editor, Archivist/Librarian, Educator, Policy Analyst"
  },
  {
    id: "movies", en: "Movies / Web Series", hi: "फ़िल्में / वेब सीरीज़",
    cluster: "Existentialist (अस्तित्ववादी)",
    conceptEn: "Existentialism, Narrative Ethics & Human Freedom",
    conceptHi: "अस्तित्ववाद, कथा-नैतिकता और मानव स्वतंत्रता",
    thinkers: "Jean-Paul Sartre, Albert Camus, Bhagavad Gita (कर्तव्य और चयन)",
    descEn: "Films constantly ask: What makes life meaningful? What is the right choice in a crisis?",
    descHi: "फ़िल्में बार-बार पूछती हैं: जीवन का अर्थ क्या है और संकट में सही चुनाव क्या है? यही अस्तित्ववाद है।",
    careers: "Film Critic, Screenwriter, OTT Content Analyst, Media Researcher"
  },
  {
    id: "social", en: "Social Media / Reels", hi: "सोशल मीडिया / रील्स",
    cluster: "Logician & Epistemologist (ज्ञानमीमांसक)",
    conceptEn: "Epistemology: Truth, Belief & Nyaya Theory of Pramana (प्रमाण)",
    conceptHi: "ज्ञानमीमांसा: सत्य, विश्वास और न्याय दर्शन का प्रमाण-सिद्धांत",
    thinkers: "Gautama Rishi (न्याय सूत्र), Bertrand Russell, Karl Popper",
    descEn: "Epistemology and Nyaya's 4 Pramanas give tools to separate truth from online misinformation.",
    descHi: "ज्ञानमीमांसा और न्याय दर्शन के 'प्रमाण' (प्रत्यक्ष, अनुमान, शब्द) ऑनलाइन सत्य परखने के औज़ार देते हैं।",
    careers: "Fact-Checker, Digital Policy Analyst, Media Literacy Trainer, Social Media Strategist"
  },
  {
    id: "debate", en: "Debate / Public Speaking", hi: "वाद-विवाद / भाषण",
    cluster: "Political Thinker & Logician (तर्क व समाज चिंतक)",
    conceptEn: "Logic, Rhetoric & Indian Vada (वाद-विवाद) Tradition",
    conceptHi: "तर्कशास्त्र, संवाद कला और भारतीय 'वाद' परंपरा",
    thinkers: "Socrates, Aristotle, Nyaya Thinkers, Dr. B.R. Ambedkar",
    descEn: "Classical Indian Vada tradition and Socratic dialogue build democratic, ethical reasoning.",
    descHi: "भारतीय 'वाद' परंपरा और सुकराती संवाद तार्किक और लोकतांत्रिक सोच को निखारते हैं।",
    careers: "Law & Litigation, Public Policy Analyst, Civil Services (UPSC), Journalism"
  },
  {
    id: "coding", en: "Coding / AI / Tech", hi: "कोडिंग / AI / तकनीक",
    cluster: "Logician & AI Ethicist (तर्क व AI चिंतक)",
    conceptEn: "Symbolic Logic, Philosophy of AI & Algorithmic Justice",
    conceptHi: "प्रतीकात्मक तर्कशास्त्र, AI का दर्शन और एल्गोरिदमिक न्याय",
    thinkers: "Alan Turing, Panini (अष्टाध्यायी), John Searle",
    descEn: "Connecting Panini's rule-based grammar and Turing's logic shapes fair, responsible AI.",
    descHi: "पाणिनि के व्याकरण-नियम और ट्यूरिंग का तर्कशास्त्र मिलकर जिम्मेदार AI बनाते हैं।",
    careers: "AI Ethics Specialist, Responsible AI Researcher, Digital Humanities Developer"
  }
];

let selectedHobbies = ["music", "debate"];
let currentLang = "both";
let mediaRecorder;
let recordedChunks = [];

function initChips() {
  const container = document.getElementById("hobbyChips");
  if (!container) return;
  container.innerHTML = "";
  knowledgeBase.forEach(item => {
    const div = document.createElement("div");
    div.className = "chip" + (selectedHobbies.includes(item.id) ? " selected" : "");
    div.textContent = currentLang === "en" ? item.en : currentLang === "hi" ? item.hi : `${item.en} | ${item.hi}`;
    div.onclick = () => {
      if (selectedHobbies.includes(item.id)) {
        if (selectedHobbies.length > 1) selectedHobbies = selectedHobbies.filter(h => h !== item.id);
      } else {
        if (selectedHobbies.length >= 3) selectedHobbies.shift();
        selectedHobbies.push(item.id);
      }
      initChips();
    };
    container.appendChild(div);
  });
}

function setLang(lang, btn) {
  currentLang = lang;
  document.querySelectorAll(".lang-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  initChips();
  if (document.getElementById("compassResult")?.style.display === "block") generateProfile();
}

function showTab(tabId, btn) {
  document.querySelectorAll(".section").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));
  document.getElementById(tabId).classList.add("active");
  btn.classList.add("active");
}

async function generateProfile() {
  const subj = document.getElementById("subjectInput").value.trim() || "Humanities & Interdisciplinary Studies";
  const valSelect = document.getElementById("valueSelect");
  const val = valSelect ? valSelect.options[valSelect.selectedIndex].text : "Wisdom & Inquiry";
  const matched = knowledgeBase.filter(m => selectedHobbies.includes(m.id));
  const hobbyNames = matched.map(m => m.en).join(", ");

  let cardsHtml = matched.map(m => `
    <div class="pathway-card" style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 1rem; margin-bottom: 1rem;">
      <span class="badge">${m.en} / ${m.hi}</span>
      <h4 style="margin: 0.5rem 0;">${currentLang === 'hi' ? m.conceptHi : currentLang === 'en' ? m.conceptEn : m.conceptEn + ' • ' + m.conceptHi}</h4>
      <p style="font-size: 0.9rem; margin: 0.4rem 0;">${currentLang === 'hi' ? m.descHi : currentLang === 'en' ? m.descEn : m.descEn + '<br>' + m.descHi}</p>
      <p style="font-size: 0.85rem;"><strong>Thinkers:</strong> ${m.thinkers || 'Bharata Muni, Aristotle, Nyaya Philosophers'}</p>
      <p style="font-size: 0.85rem; margin-top: 0.4rem;"><strong>Careers:</strong> ${m.careers}</p>
    </div>
  `).join("");

  const resultBox = document.getElementById("compassResult");
  if (resultBox) {
    resultBox.innerHTML = `
      <div class="card" style="margin-top: 1.5rem; border-left: 4px solid #4f46e5;">
        <h3>🎯 Your Personalized AI Talent & Philosophy Profile</h3>
        <p><strong>Academic Stream:</strong> ${subj} | <strong>Core Value:</strong> ${val}</p>
        <div style="margin-top: 1rem;">${cardsHtml}</div>
        <div id="aiCompassInsight" style="background: #eef2ff; padding: 1rem; border-radius: 10px; margin-top: 1rem;">
          <em>⏳ AI aapke liye personalized career & philosophical advice likh raha hai...</em>
        </div>
      </div>
    `;
    resultBox.style.display = "block";

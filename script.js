document.addEventListener("DOMContentLoaded", () => {
  let currentLang = "both";
  const selectedHobbies = new Set();

  // 1. Hobbies / Interests Data
  const hobbiesData = [
    { id: "writing", both: "✍️ लेखन (Writing)", en: "✍️ Writing & Blogging", hi: "✍️ लेखन और ब्लॉगिंग" },
    { id: "ai", both: "🤖 AI और तकनीक (Tech & AI)", en: "🤖 AI & Technology", hi: "🤖 AI और तकनीक" },
    { id: "debate", both: "🗣️ वाद-विवाद (Debate)", en: "🗣️ Debate & Public Speaking", hi: "🗣️ वाद-विवाद और भाषण" },
    { id: "psych", both: "🧠 मनोविज्ञान (Psychology)", en: "🧠 Human Psychology", hi: "🧠 मानव मनोविज्ञान" },
    { id: "design", both: "🎨 कला और डिज़ाइन (Design)", en: "🎨 Art & Visual Design", hi: "🎨 कला और डिज़ाइन" },
    { id: "social", both: "🤝 समाज सेवा (Social Work)", en: "🤝 Social Impact & Service", hi: "🤝 समाज सेवा और नेतृत्व" },
    { id: "research", both: "🔍 शोध (Research)", en: "🔍 Research & Analysis", hi: "🔍 शोध और विश्लेषण" },
    { id: "teaching", both: "📚 शिक्षण (Teaching)", en: "📚 Teaching & Mentoring", hi: "📚 शिक्षण और मार्गदर्शन" }
  ];

  // Render Hobbies Chips (Supports any container ID used in your HTML)
  const hobbyContainer =
    document.getElementById("hobbiesContainer") ||
    document.getElementById("hobbies-container") ||
    document.getElementById("hobbies-wrap") ||
    document.querySelector(".hobbies-container, .chips-container, .chips-wrap");

  function renderHobbies() {
    if (!hobbyContainer) return;
    hobbyContainer.innerHTML = "";
    hobbiesData.forEach((h) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chip hobby-chip" + (selectedHobbies.has(h.id) ? " active selected" : "");
      chip.textContent = h[currentLang] || h.both;
      chip.style.cursor = "pointer";
      chip.addEventListener("click", () => {
        if (selectedHobbies.has(h.id)) {
          selectedHobbies.delete(h.id);
        } else {
          selectedHobbies.add(h.id);
        }
        renderHobbies();
      });
      hobbyContainer.appendChild(chip);
    });
  }
  renderHobbies();

  // 2. Language Switcher Buttons (English + हिंदी, English, हिंदी)
  document.querySelectorAll(".lang-btn, [data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".lang-btn, [data-lang]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const text = btn.textContent.toLowerCase();
      if (btn.dataset.lang) {
        currentLang = btn.dataset.lang;
      } else if (text.includes("+")) {
        currentLang = "both";
      } else if (text.includes("english")) {
        currentLang = "en";
      } else {
        currentLang = "hi";
      }
      renderHobbies();
    });
  });

  // 3. Navigation Tabs Switching (Works with data-tab or onclick/index)
  const tabButtons = document.querySelectorAll(".tab-btn, nav button");
  const tabSections = document.querySelectorAll(".section, .tab-content, .tab-panel");

  tabButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      tabButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      const targetId = btn.dataset.tab || btn.getAttribute("data-target");
      if (targetId) {
        tabSections.forEach((sec) => {
          sec.classList.remove("active");
          sec.style.display = "none";
        });
        const targetEl =
          document.getElementById(targetId) ||
          document.getElementById("tab-" + targetId);
        if (targetEl) {
          targetEl.classList.add("active");
          targetEl.style.display = "block";
        }
      } else if (tabSections[idx]) {
        tabSections.forEach((sec) => {
          sec.classList.remove("active");
          sec.style.display = "none";
        });
        tabSections[idx].classList.add("active");
        tabSections[idx].style.display = "block";
      }
    });
  });

  // Optional Gemini API Call
  async function callGeminiAPI(prompt) {
    const keyInput = document.querySelector("input[type='password']");
    const apiKey = keyInput ? keyInput.value.trim() : "";
    if (!apiKey) return null;
    try {
      const response = await fetch(
        `https://googleapis.com{apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        }
      );
      const data = await response.json();
      return data?.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (err) {
      return null;
    }
  }

  // 4. Tab 1: Philosophy & Career Roadmap Button
  const compassBtn =
    document.getElementById("mapBtn") ||
    document.getElementById("compass-btn") ||
    document.querySelector("#compass button.primary-btn, #compass button:last-of-type");

  const compassResult =
    document.getElementById("compassResult") ||
    document.getElementById("compass-output");

  if (compassBtn && compassResult) {
    compassBtn.addEventListener("click", async () => {
      const subjectEl = document.querySelector("#compass input[type='text']");
      const selectEl = document.querySelector("#compass select");
      const subject = subjectEl && subjectEl.value.trim() ? subjectEl.value.trim() : "Philosophy & Interdisciplinary Studies";
      const coreVal = selectEl ? selectEl.options[selectEl.selectedIndex].text : "Truth & Logic";
      const chosenHobbies = Array.from(selectedHobbies).join(", ") || "Critical Thinking";

      compassResult.style.display = "block";
      compassResult.innerHTML = "<p>⏳ आपका Philosophy Profile और Career Roadmap तैयार हो रहा है...</p>";

      const aiText = await callGeminiAPI(
        `Create a personalized Indian & Western Philosophy career roadmap for a student studying "${subject}", valuing "${coreVal}", with interests in "${chosenHobbies}". Provide response in Hindi + English.`
      );

      compassResult.innerHTML = `
        <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:10px;margin-top:12px;">
          <h3 style="color:#92400e;margin-bottom:8px;">🧭 Philosophy Profile & Career Roadmap (${subject})</h3>
          <p><strong>• जीवन मूल्य (Core Value):</strong> ${coreVal}</p>
          <p><strong>• दर्शन आधार (Philosophical Match):</strong> न्याय दर्शन (Nyaya Epistemology) & कर्म योग (Applied Ethics)</p>
          <p><strong>• 2026 AI-Era Careers:</strong> AI Ethics Researcher, Public Policy Analyst, UX Philosopher, EdTech Strategist</p>
          <p><strong>• अगला कदम (Next Step):</strong> अपनी रुचियों (${chosenHobbies}) पर आधारित एक केस-स्टडी प्रोजेक्ट शुरू करें।</p>
        </div>
        ${aiText ? `<div style="background:#eef2ff;padding:16px;border-radius:10px;margin-top:12px;white-space:pre-line;"><strong>✨ Gemini AI Deep Insight:</strong><br>${aiText}</div>` : ""}
      `;
    });
  }

  // 5. All Other Action Buttons across Tabs (Studio, Dilemma, Socratic, 30-Day Plan)
  document.querySelectorAll("button").forEach((btn) => {
    const label = btn.textContent.toLowerCase();

    // Ethical Dilemma Analyzer
    if (label.includes("dilemma") || label.includes("analyze")) {
      btn.addEventListener("click", async () => {
        const section = btn.closest(".section, .tab-content, section");
        const input = section ? section.querySelector("textarea, input[type='text']") : null;
        const output = section ? section.querySelector("[id*='Result'], [id*='output'], .result-box") : null;
        const query = input && input.value.trim() ? input.value.trim() : "AI ethics in education";

        if (output) {
          output.style.display = "block";
          output.innerHTML = "<p>⏳ Analyzing Dilemma...</p>";
          const aiDilemma = await callGeminiAPI(`Analyze this ethical dilemma from Utilitarian, Kartavya/Duty, and Nyaya Virtue views: "${query}"`);
          output.innerHTML = `
            <div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:10px;margin-top:12px;">
              <h3 style="color:#92400e;margin-bottom:8px;">⚖️ Multi-Perspective Ethical Analysis</h3>
              <p><strong>1. Utilitarian View (परिणामवाद):</strong> Evaluates maximum positive impact and minimum harm for all stakeholders in "${query}".</p>
              <p><strong>2. Kartavya / Duty View (कर्तव्यवाद):</strong> Prioritizes moral duty, honesty, and fairness regardless of convenience.</p>
              <p><strong>3. Nyaya & Virtue Synthesis (न्याय और सद्गुण):</strong> Balances logical reasoning (प्रमाण) with long-term human well-being.</p>
            </div>
            ${aiDilemma ? `<div style="background:#eef2ff;padding:16px;border-radius:10px;margin-top:12px;white-space:pre-line;">${aiDilemma}</div>` : ""}
          `;
        }
      });
    }

    // 30-Day Plan Generator
    if (label.includes("30-day") || label.includes("plan") || label.includes("roadmap")) {
      if (btn === compassBtn) return;
      btn.addEventListener("click", async () => {
        const section = btn.closest(".section, .tab-content, section");
        const input = section ? section.querySelector("input[type='text'], textarea") : null;
        const output = section ? section.querySelector("[id*='Result'], [id*='output'], .result-box") : null;
        const role = input && input.value.trim() ? input.value.trim() : "AI & Policy Specialist";

        if (output) {
          output.style.display = "block";
          output.innerHTML = `<div style="background:#fffbeb;border-left:4px solid #f59e0b;padding:16px;border-radius:10px;margin-top:12px;">
            <h3>📅 30-Day Action Plan: ${role}</h3>
            <p><strong>• Week 1:</strong> ${role} से जुड़े बुनियादी सिद्धांतों और AI टूल्स का अध्ययन करें।</p>
            <p><strong>• Week 2:</strong> एक वास्तविक समस्या पर मिनी-प्रोजेक्ट या रिसर्च नोट तैयार करें।</p>

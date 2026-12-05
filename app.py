"""
Beyond Grades - AI-powered personalised learning and career exploration (prototype)

How it works (simple):
1. The student enters subject, hobbies and career interest.
2. A small machine-learning step (TF-IDF + cosine similarity, scikit-learn) matches the
   profile with a bilingual knowledge base (knowledge_base.csv).
3. Gemini (optional) turns those matches into a personal 4-week learning plan.
4. A bilingual AI companion explains topics in simple Hindi or English.
5. An Insights tab shows charts from the survey CSV.
"""

import json
import os
import re

import pandas as pd
import streamlit as st
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

# ---------------------------------------------------------------- settings
MODEL_NAME = os.environ.get("GEMINI_MODEL", "gemini-3.8-flash")  # change if Google renames it
KB_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "knowledge_base.csv")

st.set_page_config(page_title="Beyond Grades", page_icon="🎓", layout="wide")

# ---------------------------------------------------------------- UI text
UI = {
    "hi": {
        "title": "🎓 Beyond Grades",
        "subtitle": "अपनी रुचियों को अपनी पढ़ाई और करियर से जोड़िए",
        "tabs": ["🧭 मेरा रास्ता", "💬 AI साथी", "🎤 टैलेंट स्टूडियो", "📊 सर्वे इनसाइट्स", "🛡️ ज़िम्मेदार AI"],
        "subject": "आपका विषय (जैसे: दर्शनशास्त्र, इतिहास, हिंदी)",
        "hobbies": "आपकी रुचियाँ चुनिए",
        "extra": "कोई और रुचि? (अपने शब्दों में लिखिए)",
        "career": "आप भविष्य में क्या करना चाहते हैं? (पता न हो तो खाली छोड़ें)",
        "go": "मेरा रास्ता दिखाइए",
        "need_input": "कृपया कम से कम एक रुचि चुनें या लिखें।",
        "matches": "आपकी रुचियाँ इन अवधारणाओं से जुड़ती हैं",
        "relevance": "मेल (समानता का अनुमान, सटीकता नहीं)",
        "careers": "संभावित करियर",
        "skills": "सीखने योग्य कौशल",
        "resource": "कहाँ से शुरू करें",
        "ai_plan": "🤖 आपके लिए AI का सुझाया 4 हफ़्ते का प्लान",
        "no_key": "Gemini API key नहीं मिली, इसलिए सिर्फ़ ज्ञान-आधार (knowledge base) वाले सुझाव दिखाए जा रहे हैं।",
        "ai_error": "AI से जवाब नहीं मिल सका। ज्ञान-आधार वाले सुझाव ऊपर उपलब्ध हैं।",
        "week": "हफ़्ता",
        "think": "सोचने के लिए एक सवाल",
        "chat_hint": "किसी विषय के बारे में पूछिए, जैसे: 'कांट की नैतिकता आसान भाषा में समझाओ'",
        "chat_intro": "मैं आपका द्विभाषी सीखने का साथी हूँ। कोई भी कठिन विषय पूछिए।",
        "survey_up": "सर्वे की CSV फ़ाइल अपलोड करें (Google Form से Download करें)",
        "survey_col": "कौन-सा कॉलम देखना है?",
        "survey_rows": "कुल जवाब",
        "survey_empty": "अभी कोई फ़ाइल अपलोड नहीं हुई है। सर्वे के जवाब आने पर यहाँ चार्ट दिखेंगे।",
        "disclaimer": "यह सुझाव मार्गदर्शन के लिए हैं, अंतिम सच नहीं। कृपया अपने शिक्षक या करियर सलाहकार से भी पूछें।",
        "lang_name": "Hindi (simple, clear Hindi in Devanagari)",
    },
    "en": {
        "title": "🎓 Beyond Grades",
        "subtitle": "Connect your interests with your studies and career",
        "tabs": ["🧭 My Path", "💬 AI Companion", "🎤 Talent Studio", "📊 Survey Insights", "🛡️ Responsible AI"],
        "subject": "Your subject (e.g. Philosophy, History, Hindi)",
        "hobbies": "Choose your interests",
        "extra": "Any other interest? (write in your own words)",
        "career": "What would you like to do in future? (leave blank if unsure)",
        "go": "Show my path",
        "need_input": "Please choose or write at least one interest.",
        "matches": "Your interests connect with these ideas",
        "relevance": "Match (similarity estimate, not accuracy)",
        "careers": "Possible careers",
        "skills": "Skills to build",
        "resource": "Where to start",
        "ai_plan": "🤖 AI-suggested 4-week plan for you",
        "no_key": "No Gemini API key found, so only knowledge-base suggestions are shown.",
        "ai_error": "Could not get a reply from the AI. Knowledge-base suggestions are shown above.",
        "week": "Week",
        "think": "A question to think about",
        "chat_hint": "Ask about any topic, e.g. 'Explain Kant's ethics in simple words'",
        "chat_intro": "I am your bilingual learning companion. Ask me any difficult topic.",
        "survey_up": "Upload the survey CSV (download it from Google Forms)",
        "survey_col": "Which column to view?",
        "survey_rows": "Total responses",
        "survey_empty": "No file uploaded yet. Charts will appear here once survey responses arrive.",
        "disclaimer": "These suggestions are guidance, not final truth. Please also ask your teacher or a career counsellor.",
        "lang_name": "English (simple, clear English)",
    },
}

RESPONSIBLE_AI = {
    "hi": """
**हम AI का उपयोग कैसे सुरक्षित और ज़िम्मेदार रखते हैं**

1. **गोपनीयता:** यह ऐप आपका नाम या निजी जानकारी नहीं माँगता और आपके जवाब या रिकॉर्डिंग सेव नहीं करता। टैलेंट स्टूडियो में रिकॉर्डिंग सिर्फ़ आपकी सहमति से विश्लेषण के लिए Google के Gemini API को भेजी जाती है।
2. **सहमति:** सर्वे में सिर्फ़ ज़रूरी जानकारी, और वह भी सहमति से ली जाती है।
3. **पक्षपात से बचाव:** सुझाव सभी विषयों और पृष्ठभूमि के विद्यार्थियों के लिए समान रखे गए हैं। कुछ करियर के लिए अतिरिक्त प्रशिक्षण ज़रूरी है, यह साफ़ लिखा है।
4. **जाँच ज़रूरी:** AI गलत हो सकता है। कोई भी जानकारी इस्तेमाल करने से पहले जाँच लें।
5. **पारदर्शिता:** "मेल" का स्कोर सिर्फ़ शब्दों की समानता का अनुमान है, सही होने का प्रतिशत नहीं।
6. **सीमाएँ:** यह एक प्रोटोटाइप है, पेशेवर करियर काउंसलिंग का विकल्प नहीं।
""",
    "en": """
**How we keep AI use safe and responsible**

1. **Privacy:** This app does not ask for your name or personal details and does not save your answers or recordings. In Talent Studio, a recording is sent to Google's Gemini API for analysis only with your consent.
2. **Consent:** The survey collects only necessary information, with consent.
3. **Avoiding bias:** Suggestions are designed to be fair across subjects and backgrounds. Some careers need extra training, and this is stated clearly.
4. **Verify:** AI can be wrong. Check any information before relying on it.
5. **Transparency:** The "match" score is only a text-similarity estimate, not a percentage of correctness.
6. **Limits:** This is a prototype, not a replacement for professional career counselling.
""",
}


# ---------------------------------------------------------------- helpers
@st.cache_data
def load_kb() -> pd.DataFrame:
    return pd.read_csv(KB_PATH).fillna("")


def get_api_key():
    try:
        return st.secrets["GEMINI_API_KEY"]
    except Exception:
        return os.environ.get("GEMINI_API_KEY")


def ask_gemini(prompt: str, system: str, json_mode: bool = False) -> str:
    """Send a prompt to Gemini and return the text reply."""
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=get_api_key())
    config = types.GenerateContentConfig(
        system_instruction=system,
        response_mime_type="application/json" if json_mode else None,
    )
    response = client.models.generate_content(model=MODEL_NAME, contents=prompt, config=config)
    return response.text


def recommend(query: str, kb: pd.DataFrame, k: int = 3) -> pd.DataFrame:
    """Rank knowledge-base rows by TF-IDF cosine similarity to the student's profile."""
    docs = (kb["keywords"] + " " + kb["hobby_en"] + " " + kb["concept_en"]).tolist()
    vectorizer = TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 4), lowercase=True)
    matrix = vectorizer.fit_transform(docs + [query])
    sims = cosine_similarity(matrix[-1], matrix[:-1]).flatten()
    top = sims.argsort()[::-1][:k]
    result = kb.iloc[top].copy()
    result["score"] = sims[top]
    return result


def parse_json(text: str) -> dict:
    cleaned = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.MULTILINE).strip()
    return json.loads(cleaned)


def build_plan_prompt(lang: str, subject: str, hobbies: str, career: str, matches: pd.DataFrame) -> str:
    concepts = "; ".join(matches["concept_en"].tolist())
    return f"""
Student profile:
- Subject: {subject or 'not given'}
- Interests: {hobbies}
- Career interest: {career or 'not sure'}
- Related ideas already found: {concepts}

Task: create a personal learning and career-exploration plan.
Write every text value in {UI[lang]['lang_name']}.
Rules: be honest and realistic; do not promise jobs or salaries; do not invent statistics, books,
or web links (suggest search terms instead); mention if a career needs extra qualifications.

Return ONLY JSON in this exact shape:
{{
  "summary": "2 sentences connecting the student's interests with their subject",
  "four_week_plan": [
    {{"week": 1, "focus": "short title", "tasks": ["task 1", "task 2"]}},
    {{"week": 2, "focus": "", "tasks": ["", ""]}},
    {{"week": 3, "focus": "", "tasks": ["", ""]}},
    {{"week": 4, "focus": "", "tasks": ["", ""]}}
  ],
  "reflection_question": "one thoughtful question for the student"
}}
"""


# ---------------------------------------------------------------- Talent Discovery & AI Feedback Studio
TALENT = {
    "hi": {
        "intro": "अपनी प्रस्तुति रिकॉर्ड या अपलोड कीजिए और AI से सुझाव पाइए। यह परीक्षा या अंक देने का टूल नहीं है, सिर्फ़ सुधार के लिए मार्गदर्शन है।",
        "pick": "आप क्या दिखाना चाहते हैं?",
        "skills": {"singing": "🎤 गायन", "dancing": "💃 नृत्य", "reading": "📖 पढ़ना (ज़ोर से पढ़ना)",
                   "speaking": "🗣️ भाषण देना", "creative": "🎨 अन्य रचनात्मक कौशल"},
        "note": "इस प्रस्तुति के बारे में बताइए (वैकल्पिक): जैसे गीत, विषय या कला का नाम",
        "record": "रिकॉर्ड कीजिए (सिर्फ़ आवाज़)",
        "record_btn": "यहाँ से आवाज़ रिकॉर्ड करें",
        "video_note": "वीडियो सीधे ऐप में रिकॉर्ड नहीं होता। अपने फ़ोन से बनाकर नीचे अपलोड करें।",
        "upload": "या फ़ाइल अपलोड कीजिए (अधिकतम 15 MB, बेहतर होगा 2 मिनट तक)",
        "consent": "मैं समझता/समझती हूँ कि मेरी रिकॉर्डिंग विश्लेषण के लिए Google के Gemini API को भेजी जाएगी, और मैं इसके लिए सहमत हूँ।",
        "analyze": "AI से सुझाव पाइए",
        "no_input": "पहले आवाज़ रिकॉर्ड कीजिए या फ़ाइल अपलोड कीजिए।",
        "need_consent": "आगे बढ़ने के लिए सहमति पर टिक लगाइए।",
        "too_big": "फ़ाइल 15 MB से बड़ी है। कृपया छोटी करके अपलोड करें।",
        "analyzing": "AI आपकी प्रस्तुति को देख/सुन रहा है...",
        "error": "विश्लेषण नहीं हो सका। फ़ाइल का प्रकार और आकार जाँचकर दोबारा कोशिश करें।",
        "overall": "समग्र प्रभाव",
        "strengths": "✅ आपकी खूबियाँ",
        "improve": "🔧 सुधार के सुझाव",
        "criteria": "कसौटी-वार फ़ीडबैक",
        "plan": "🗓️ अभ्यास की योजना",
        "limits": "सीमाएँ",
        "disclaimer": "यह AI का अनुमान है। यह सुर, ताल या तकनीक की पक्की माप नहीं है और शिक्षक की राय का विकल्प नहीं। अंक या प्रतिशत जानबूझकर नहीं दिए गए हैं।",
        "levels": {"Beginner": "🌱 शुरुआती", "Developing": "🌿 विकसित हो रहा", "Proficient": "🌳 प्रवीण"},
    },
    "en": {
        "intro": "Record or upload your performance and get AI suggestions. This is not an exam or a marking tool, only guidance for improvement.",
        "pick": "What would you like to share?",
        "skills": {"singing": "🎤 Singing", "dancing": "💃 Dancing", "reading": "📖 Reading aloud",
                   "speaking": "🗣️ Public speaking", "creative": "🎨 Other creative skills"},
        "note": "Tell us about this performance (optional): song, topic or artwork name",
        "record": "Record (voice only)",
        "record_btn": "Record your voice here",
        "video_note": "Video cannot be recorded inside the app. Record it on your phone and upload it below.",
        "upload": "Or upload a file (max 15 MB, ideally up to 2 minutes)",
        "consent": "I understand my recording will be sent to Google's Gemini API for analysis, and I agree.",
        "analyze": "Get AI feedback",
        "no_input": "Please record your voice or upload a file first.",
        "need_consent": "Please tick the consent box to continue.",
        "too_big": "The file is larger than 15 MB. Please shorten it and upload again.",
        "analyzing": "The AI is watching/listening to your performance...",
        "error": "Could not analyse this. Please check the file type and size and try again.",
        "overall": "Overall impression",
        "strengths": "✅ Your strengths",
        "improve": "🔧 Suggestions to improve",
        "criteria": "Feedback by criteria",
        "plan": "🗓️ Practice plan",
        "limits": "Limitations",
        "disclaimer": "This is an AI estimate. It is not an exact measure of pitch, rhythm or technique and does not replace a teacher. Scores or percentages are deliberately not given.",
        "levels": {"Beginner": "🌱 Beginner", "Developing": "🌿 Developing", "Proficient": "🌳 Proficient"},
    },
}

AUDIO_EXT = ["mp3", "wav", "ogg", "aac", "flac"]
VIDEO_EXT = ["mp4", "mov", "webm", "mpeg", "avi"]
IMAGE_EXT = ["png", "jpg", "jpeg"]
SKILL_EXT = {
    "singing": AUDIO_EXT + VIDEO_EXT,
    "dancing": VIDEO_EXT,
    "reading": AUDIO_EXT + VIDEO_EXT,
    "speaking": AUDIO_EXT + VIDEO_EXT,
    "creative": AUDIO_EXT + VIDEO_EXT + IMAGE_EXT,
}
EXT_MIME = {
    "mp3": "audio/mp3", "wav": "audio/wav", "ogg": "audio/ogg", "aac": "audio/aac", "flac": "audio/flac",
    "mp4": "video/mp4", "mov": "video/quicktime", "webm": "video/webm", "mpeg": "video/mpeg", "avi": "video/avi",
    "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg",
}
CRITERIA = {
    "singing": ["Pitch and tune accuracy", "Rhythm and timing", "Voice clarity and breath control", "Expression and emotion"],
    "dancing": ["Rhythm and beat matching", "Movement flow and coordination", "Use of space and stage presence", "Expression"],
    "reading": ["Pronunciation and clarity", "Pace and pauses", "Expression and tone", "Fluency"],
    "speaking": ["Clarity of message", "Structure (opening, body, closing)", "Voice, pace and pauses", "Confidence and engagement"],
    "creative": ["Originality", "Technique or craft", "Expression of the idea", "Presentation"],
}
MAX_MB = 15  # inline upload limit used by this prototype


def analyze_talent(skill: str, data: bytes, mime: str, lang: str, note: str) -> dict:
    """Send the student's recording/image to Gemini and return structured feedback."""
    from google import genai
    from google.genai import types

    client = genai.Client(api_key=get_api_key())
    criteria = "; ".join(CRITERIA[skill])
    system = (
        "You are a kind, honest performing-arts and communication coach for undergraduate students. "
        "Give constructive, specific, encouraging feedback."
    )
    prompt = f"""
The student shared a {skill} performance. Extra note from the student: {note or 'none'}.
Write every text value in {UI[lang]['lang_name']}.

Rules:
- Judge only what you can actually see or hear. If the media is silent, unclear, too short or does not
  match the chosen skill, say so in "limitations" and keep other feedback minimal.
- Never give numeric scores or percentages.
- Never comment on the person's body, looks, skin, gender, or accent as a flaw. Do not identify anyone.
- Be specific (mention moments or habits you noticed), kind and practical.
- For each criterion choose "level" as exactly one of: "Beginner", "Developing", "Proficient".
- Criteria to use: {criteria}

Return ONLY JSON in this exact shape:
{{
  "overall_impression": "2-3 sentences",
  "strengths": ["...", "..."],
  "areas_to_improve": ["...", "..."],
  "criteria": [{{"name": "criterion name", "level": "Developing", "comment": "one sentence"}}],
  "practice_plan": ["small task 1", "small task 2", "small task 3"],
  "limitations": "what you could not judge from this media"
}}
"""
    config = types.GenerateContentConfig(system_instruction=system, response_mime_type="application/json")
    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=[types.Part.from_bytes(data=data, mime_type=mime), prompt],
        config=config,
    )
    return parse_json(response.text)


def render_talent_result(result: dict, tt: dict) -> None:
    st.subheader(tt["overall"])
    st.write(result.get("overall_impression", ""))
    left, right = st.columns(2)
    with left:
        st.markdown(f"**{tt['strengths']}**")
        for item in result.get("strengths", []):
            st.markdown(f"- {item}")
    with right:
        st.markdown(f"**{tt['improve']}**")
        for item in result.get("areas_to_improve", []):
            st.markdown(f"- {item}")
    st.markdown(f"**{tt['criteria']}**")
    for c in result.get("criteria", []):
        level = tt["levels"].get(c.get("level", ""), c.get("level", ""))
        with st.container(border=True):
            st.markdown(f"**{c.get('name', '')}** · {level}")
            st.write(c.get("comment", ""))
    st.markdown(f"**{tt['plan']}**")
    for i, step in enumerate(result.get("practice_plan", []), 1):
        st.markdown(f"{i}. {step}")
    if result.get("limitations"):
        st.caption(f"{tt['limits']}: {result['limitations']}")
    st.caption(tt["disclaimer"])


# ---------------------------------------------------------------- page
kb = load_kb()

with st.sidebar:
    choice = st.radio("भाषा / Language", ["हिंदी", "English"], index=0)
    st.caption("Beyond Grades · Prototype")
lang = "hi" if choice == "हिंदी" else "en"
t = UI[lang]

st.title(t["title"])
st.caption(t["subtitle"])

tab_path, tab_chat, tab_talent, tab_insights, tab_resp = st.tabs(t["tabs"])

# ---------------------------------------------------------------- tab 1: my path
with tab_path:
    hobby_col = "hobby_hi" if lang == "hi" else "hobby_en"
    options = kb[hobby_col].tolist()

    subject = st.text_input(t["subject"])
    chosen = st.multiselect(t["hobbies"], options)
    extra = st.text_input(t["extra"])
    career = st.text_input(t["career"])

    if st.button(t["go"], type="primary"):
        chosen_keywords = kb[kb[hobby_col].isin(chosen)]["keywords"].tolist()
        hobby_text = ", ".join(chosen + ([extra] if extra else []))

        if not hobby_text.strip():
            st.warning(t["need_input"])
        else:
            query = " ".join(chosen_keywords + [extra, career, subject])
            matches = recommend(query, kb, k=3)

            st.subheader(t["matches"])
            for _, row in matches.iterrows():
                with st.container(border=True):
                    concept = row["concept_hi"] if lang == "hi" else row["concept_en"]
                    st.markdown(f"### {concept}")
                    st.write(row["link_hi"] if lang == "hi" else row["link_en"])
                    st.progress(float(min(max(row["score"], 0.0), 1.0)), text=t["relevance"])
                    c1, c2 = st.columns(2)
                    c1.markdown(f"**{t['careers']}**")
                    c1.write(row["careers_hi"] if lang == "hi" else row["careers_en"])
                    c2.markdown(f"**{t['skills']}**")
                    c2.write(row["skills_hi"] if lang == "hi" else row["skills_en"])
                    st.markdown(f"**{t['resource']}:** " + (row["resource_hi"] if lang == "hi" else row["resource_en"]))

            st.subheader(t["ai_plan"])
            if not get_api_key():
                st.info(t["no_key"])
            else:
                try:
                    with st.spinner("..."):
                        system = "You are a careful, encouraging learning guide for undergraduate students in India."
                        raw = ask_gemini(build_plan_prompt(lang, subject, hobby_text, career, matches), system, json_mode=True)
                        plan = parse_json(raw)
                    st.write(plan.get("summary", ""))
                    for week in plan.get("four_week_plan", []):
                        with st.expander(f"{t['week']} {week.get('week', '')}: {week.get('focus', '')}", expanded=True):
                            for task in week.get("tasks", []):
                                st.markdown(f"- {task}")
                    if plan.get("reflection_question"):
                        st.success(f"**{t['think']}:** {plan['reflection_question']}")
                except Exception:
                    st.warning(t["ai_error"])

            st.caption(t["disclaimer"])

# ---------------------------------------------------------------- tab 2: AI companion
with tab_chat:
    if "chat" not in st.session_state:
        st.session_state.chat = []

    st.write(t["chat_intro"])
    for message in st.session_state.chat:
        with st.chat_message(message["role"]):
            st.markdown(message["content"])

    question = st.chat_input(t["chat_hint"])
    if question:
        st.session_state.chat.append({"role": "user", "content": question})
        with st.chat_message("user"):
            st.markdown(question)

        with st.chat_message("assistant"):
            if not get_api_key():
                reply = t["no_key"]
            else:
                system = (
                    "You are a friendly bilingual (Hindi and English) learning companion for undergraduate students. "
                    f"Reply in {t['lang_name']}. Explain simply with one everyday example. "
                    "If you are not sure of a fact, say so. Do not invent quotes, book titles or links. "
                    "End with one short question that makes the student think."
                )
                history = "\n".join(f"{m['role']}: {m['content']}" for m in st.session_state.chat[-6:])
                try:
                    with st.spinner("..."):
                        reply = ask_gemini(history, system)
                except Exception as e:
                   st.error(e)
                   reply = t["ai_error"]
            st.markdown(reply)
        st.session_state.chat.append({"role": "assistant", "content": reply})

# ---------------------------------------------------------------- tab 3: Talent Discovery & AI Feedback Studio
with tab_talent:
    tt = TALENT[lang]
    st.write(tt["intro"])

    skill = st.selectbox(tt["pick"], list(SKILL_EXT.keys()), format_func=lambda k: tt["skills"][k])
    note = st.text_input(tt["note"], key=f"note_{skill}")

    recorded = None
    if skill != "dancing" and hasattr(st, "audio_input"):
        st.markdown(f"**{tt['record']}**")
        recorded = st.audio_input(tt["record_btn"], key=f"rec_{skill}")
    st.caption(tt["video_note"])
    uploaded = st.file_uploader(tt["upload"], type=SKILL_EXT[skill], key=f"up_{skill}")

    consent = st.checkbox(tt["consent"], key=f"consent_{skill}")

    if st.button(tt["analyze"], type="primary", key=f"go_{skill}"):
        if uploaded is not None:
            data = uploaded.getvalue()
            ext = uploaded.name.rsplit(".", 1)[-1].lower()
            mime = EXT_MIME.get(ext, uploaded.type)
        elif recorded is not None:
            data = recorded.getvalue()
            mime = "audio/wav"
        else:
            data = None

        if data is None:
            st.warning(tt["no_input"])
        elif not consent:
            st.warning(tt["need_consent"])
        elif len(data) > MAX_MB * 1024 * 1024:
            st.error(tt["too_big"])
        elif not get_api_key():
            st.info(t["no_key"])
        else:
            try:
                with st.spinner(tt["analyzing"]):
                    result = analyze_talent(skill, data, mime, lang, note)
                render_talent_result(result, tt)
            except Exception:
                st.error(tt["error"])

# ---------------------------------------------------------------- tab 4: survey insights
with tab_insights:
    uploaded = st.file_uploader(t["survey_up"], type=["csv"])
    if uploaded is None:
        st.info(t["survey_empty"])
    else:
        df = pd.read_csv(uploaded)
        st.metric(t["survey_rows"], len(df))
        column = st.selectbox(t["survey_col"], df.columns)
        counts = df[column].astype(str).str.split(",").explode().str.strip().value_counts()
        st.bar_chart(counts)
        st.dataframe(counts.rename("count"))

# ---------------------------------------------------------------- tab 5: responsible AI
with tab_resp:
    st.markdown(RESPONSIBLE_AI[lang])

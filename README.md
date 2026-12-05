# 🎓 Beyond Grades
**An AI-powered personalised learning and career exploration platform (prototype)**

Students connect their hobbies and interests with their academic subject, discover related ideas, possible careers and skills, get a 4-week learning plan, and ask a bilingual (Hindi/English) AI companion for help.

Aligned with SDG 4 (Quality Education), SDG 5, SDG 8 and SDG 10.

## Problem
Many undergraduate students cannot see how their subject connects with their interests and future. Few tools support this in Hindi.

## What the prototype does
| Part | What it does | Tool |
|---|---|---|
| My Path | Matches interests with a bilingual knowledge base (similarity ranking) | Python, scikit-learn (TF-IDF + cosine similarity) |
| AI plan | Creates a personal 4-week plan | Google Gemini API |
| AI Companion | Explains topics in simple Hindi/English | Google Gemini API |
| Talent Studio | Student records audio or uploads audio/video/image (singing, dancing, reading, public speaking, creative skills) and gets kind, criteria-based feedback and a practice plan | Google Gemini API (multimodal), Streamlit |
| Survey Insights | Charts from the survey CSV | pandas, Streamlit |
| Interface | Web app | Streamlit |

## Run it on your computer
```bash
pip install -r requirements.txt
# put your Gemini API key in .streamlit/secrets.toml (see secrets.toml.example)
streamlit run app.py
```
The app also works without a key (knowledge-base suggestions only).

## Responsible use and limitations
- No names or personal data are stored by the app. In Talent Studio, recordings are sent to the Gemini API for analysis only after the student consents; the app does not save them.
- Talent Studio feedback is an AI estimate with levels (Beginner / Developing / Proficient), not exact scores, and does not replace a teacher.
- The "match" bar is a text-similarity estimate, not a percentage of correctness.
- AI output can be wrong; verify before relying on it.
- The knowledge base is currently philosophy-centred and small (15 interest areas). It is a starting point to be extended.
- This is a prototype, not a substitute for professional career counselling.

## Future scope
Voice input, argument-practice and critical-thinking modules, more subjects and Indian languages, validation with student feedback.

---
*Student: Sneha Kumari Shrivastava · Guide: Hrishikesh Mahure · R.P.M College · 2026*

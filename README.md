# Gen-AI

A concise, well-organized playground for learning and experimenting with Generative AI (Gemini / Google Gen AI) and related projects. This repository collects tutorials, example code, and utilities to help you learn, prototype, and share safe Gen AI experiments.

---

**Why this repo?**
- **Learn Fast**: Curated, runnable examples to get you from zero to producing outputs quickly.
- **Organized**: Each lecture / demo lives in its own folder (e.g., `Lec2`).
- **Safe-by-default**: Guidance for secrets, usage limits and recommended practices.

---

**Contents**
- `Lec2/` : Example/demo code for Lecture 2 (Gemini client sample).
- `.env.example` : Example environment variables (no secrets).
- `README.md` : This file — usage and contribution guide.

---

**Quick Features**
- Example Node.js usage of Google Gen AI client.
- `.env.example` to show required environment variables.
- Guidance on authenticating with Google (API key / ADC / service account).

---

**Prerequisites**
- Node.js (v18+ recommended). Install from https://nodejs.org/
- An API key or Google Application Default Credentials (ADC) if using Google Gemini.

---

**Getting Started**
1. Clone the repo:

```
git clone <your-repo-url> Gen-AI
cd Gen-AI/Lec2
```

2. Install dependencies:

```powershell
npm install
```

3. Create a local `.env` from the example and add your key (do NOT commit this):

```powershell
copy .env.example .env
notepad .env
# then paste your key into GEMINI_API_KEY or set GOOGLE_APPLICATION_CREDENTIALS
```

4. Run the demo:

```powershell
node index.js
```

If you see an error about default credentials, either set `GEMINI_API_KEY` in `.env` or configure ADC with a service account and set `GOOGLE_APPLICATION_CREDENTIALS`.

---

**Authentication Options**
- **API Key**: Add `GEMINI_API_KEY` in `.env` and load it in code (recommended for quick demos).
- **Application Default Credentials (ADC)**: Use `gcloud auth application-default login` for local dev.
- **Service account**: Create a JSON key and set `GOOGLE_APPLICATION_CREDENTIALS` to its path.

Security notes: Never commit API keys or service-account JSON into Git. `.gitignore` already contains `.env` and other common ignores.

---

**Example: Add local `.env` (PowerShell)**

```powershell
cd Lec2
copy .env.example .env
# edit .env and put your GEMINI_API_KEY or other credentials
```

**Troubleshooting**
- "Could not load the default credentials": you need ADC or service-account JSON, or use `GEMINI_API_KEY`.
- If `dotenv` shows "injecting env (0) from .env", it means `.env` exists but has no variables — open it and add the key.

---

**Contributing**
- Keep examples small, documented and runnable.
- Add an `example-<feature>` file and update this README with usage notes.
- If you add sensitive instructions, include `*.example` files and mention required env keys here.

---

**Next Steps / Good Ideas**
- Add a short `HOWTO.md` showing how to create ADC or service-account keys safely.
- Add more lecture folders with clear `README` per lecture.
- Add GitHub Actions workflow for linting and basic tests (without shipping secrets).

---

**License & Acknowledgements**
- Use this project freely for learning and demos. Add a license file if you want to open-source it.
- Based on Gen AI demos and official Google client docs.

---

Happy experimenting — open an issue or a PR if you want help adding examples or improving documentation!

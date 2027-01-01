# AI Summary setup (Gemini)

The AI Summary feature uses the existing Flask backend and the published-project records already stored by ML Lab. It does not require a new database table.

## 1. Configure the Gemini API key locally

Add these values to `backend/.env` (do not commit this file):

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash
```

Install the backend requirements from the `backend` directory using the Python 3.12 environment:

```bash
python -m pip install -r requirements.txt
```

Start the backend and frontend using the same commands you already use for ML Lab. The React page is available at `/ai-summary`.

## 2. Configure Vercel

In the Vercel project, open **Settings → Environment Variables** and add:

- `GEMINI_API_KEY` = your Gemini API key
- `GEMINI_MODEL` = `gemini-3.5-flash`

Add them to Production (and Preview/Development if you want AI summaries in those environments), then redeploy. Do not use a `VITE_` prefix: the key must remain server-side.

## 3. How it works

- The header's **AI Summary** link opens `/ai-summary`.
- The homepage's **FIG. 01 / NEURAL SYSTEM** visual now includes a **Get an AI project summary** link to the same page.
- The selector loads only projects returned by the existing public `/api/projects` endpoint (published projects only).
- The browser sends only the selected project slug to `POST /api/ai/summary`.
- Flask retrieves that published project from the existing project store and sends its saved metadata to Gemini. Draft projects cannot be summarized through this endpoint.

## 4. Notes

- The summary is generated on request; it is not saved to the database.
- The prompt tells Gemini not to invent missing dataset details or evaluation results.
- Gemini free-tier quotas and model availability depend on the Google AI Studio project and can change. If your project uses a different available model, change `GEMINI_MODEL` in the environment variables without editing the frontend.
- Never put the real API key in React code, GitHub, screenshots, or a committed `.env` file.

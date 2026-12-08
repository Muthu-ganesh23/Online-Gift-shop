# THE GIFTING ATELIER

## Run locally
1. Install Node.js 20 or later.
2. Open a terminal in this project folder and run: `npm install`
3. Copy `.env.example` to `.env`.
4. Add your OpenAI API key to `OPENAI_API_KEY` in `.env`. Never put the key in `public/index.html` or commit `.env`.
5. Run `npm start`.
6. Open http://localhost:3000

The chatbot sends the latest 20 messages from the current browser session to `/api/chat` and keeps that history in the browser. This is a bounded recent context, not unlimited memory. The API has a basic per-IP rate limit; configure stronger limits and authentication before a public production launch.

The displayed ATELIER30 offer is preserved from the supplied design; confirm its real commercial terms before publishing.

# EduKart (MERN, no bundler client)
- Client: static HTML/CSS/JS with React (UMD) + Babel in the browser.
- Server: Node.js + Express + MongoDB (Mongoose).

## Run
1) Start MongoDB locally (or use docker-compose).
2) Install deps: `npm i`
3) Seed products: `npm run seed`
4) Dev API: `npm run dev` (http://localhost:5000)
5) Open client: just open `client/index.html` with a live server (e.g., VS Code Live Server) and ensure `EDUKART_API_BASE` points to the API.

## Env
Copy `.env.example` to `.env` and fill values.

## Notes
- This is minimal but functional: auth (JWT), products, cart (localStorage), orders.
- For production, build a proper React app (Vite) and serve static assets from Express or a CDN.

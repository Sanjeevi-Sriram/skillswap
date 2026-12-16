# SkillSwap ⇄ — Trade skills, not money

A MERN stack (MongoDB, Express, React, Node.js) web app where users list skills they can **teach** and skills they want to **learn**. The app finds **perfect matches** (both people benefit), lets them send swap requests, accept / decline, mark swaps completed and rate each other.

## Run it
```bash
# 1. MongoDB must be running locally (Windows service "MongoDB") on 127.0.0.1:27017
# 2. Install everything
npm run install-all
# 3. (optional) load demo users  — password for all: password123
npm run seed
# 4. Start API (5000) + React (5173) together
npm run dev
```
Open http://localhost:5173 and log in as `arjun@demo.com` / `password123`.

## Structure
```
skillswap/
├── server/   Express REST API + Mongoose models (port 5000)
└── client/   React + Vite frontend (port 5173, proxies /api → 5000)
```
See `SkillSwap_Project_Guide.pdf` for the full explanation.

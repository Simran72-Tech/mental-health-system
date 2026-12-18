# Mental Health System

A full-stack mental wellness platform for students, counsellors, and administrators — featuring AI-powered activity recommendations, optimized daily schedules, a nearby care finder, and a support chatbot.

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=nextdotjs)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-009688?style=flat-square&logo=fastapi&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20DB-3ECF8E?style=flat-square&logo=supabase&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)

## What It Does

- **Student Dashboard** — Personalized wellness routines (K-Means clustering + OR-Tools scheduling), points/streaks/badges, nearby mental health clinics finder, AI chatbot, booking, forum, and resources.
- **Counsellor Dashboard** — Appointments, chat rooms, screening tools, resources, and profile settings.
- **Admin Dashboard** — Platform overview, analytics, counsellor management, resources, and settings.

## Tech Stack

- **Frontend:** Next.js 15, React 18, TypeScript, Tailwind CSS, Radix UI, Recharts, Chart.js
- **Backend:** FastAPI, scikit-learn, Google OR-Tools, pandas, geopy, OpenStreetMap (Overpass + Nominatim fallback)
- **Services:** Supabase (Auth & Database), Google Gemini API (Chatbot)

## Quick Start

### 1. Clone the Repo

```bash
git clone https://github.com/Simran72-Tech/mental-health-system.git
cd mental-health-system
```

### 2. Run the Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1   # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

> On Python 3.13, install compatible versions instead of the older pinned ones in `requirements.txt`:
> `pip install fastapi uvicorn pydantic numpy pandas scikit-learn ortools geopy requests python-multipart`

API docs: `http://127.0.0.1:8000/docs`

### 3. Run the Frontend

```bash
cd frontend
npm ci
cp .env.local.example .env.local
npm run dev
```

Add your keys to `frontend/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

App URL: `http://localhost:3000`

## Main Routes

- **Auth:** `/auth/sign-in`, `/auth/sign-up`, `/auth/profile`
- **Student:** `/dashboard`
- **Counsellor:** `/counsellor-dashboard`
- **Admin:** `/admin-dashboard`

## Project Structure

```text
mental-health-system/
├── backend/    # FastAPI server, ML clustering, scheduler & CSV data
└── frontend/   # Next.js app (student, counsellor & admin dashboards)
```

## Notes

- **Chatbot:** Add a valid key from [Google AI Studio](https://aistudio.google.com/app/apikey). If `gemini-1.5-flash` is deprecated for your key, switch it to `gemini-2.5-flash` in `frontend/components/Chatbot.tsx`.
- **Phone OTP (Twilio):** In Supabase Auth → Phone, use an E.164 phone number or a Messaging Service SID (`MG...`), not an API Key SID (`SK...`).
- **Counselor Profiles (RLS):** Add `INSERT`/`SELECT` policies for authenticated users on `public.counselors` in Supabase if you want new counselor profiles saved to the database.

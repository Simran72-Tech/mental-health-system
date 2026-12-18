# Mental Health System

A full-stack mental health support platform with role-based dashboards (Student, Counsellor, and Admin), AI-powered activity recommendations and scheduling, a nearby mental health places finder, and an AI support chatbot.

## Tech Stack

- **Frontend (`frontend/`):** Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS v4, Radix UI, Supabase (`@supabase/supabase-js`, `@supabase/ssr`), Google Generative AI (`@google/generative-ai`), Recharts, Chart.js
- **Backend (`backend/`):** FastAPI, Uvicorn, Pydantic, scikit-learn (K-Means clustering), Google OR-Tools (CP-SAT scheduling), pandas, NumPy, geopy, Requests (Overpass API with Nominatim fallback)

## Project Structure

```text
mental-health-system/
├── backend/
│   ├── data/
│   │   ├── clustered_users.csv
│   │   └── user_gamification.csv
│   ├── Dockerfile
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── admin-dashboard/       # Admin dashboard & sub-pages
│   │   ├── auth/                  # sign-in, sign-up, profile, callback
│   │   ├── counsellor-dashboard/  # Counsellor dashboard & sub-pages
│   │   └── dashboard/             # Student dashboard
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── .env.local.example
│   ├── Dockerfile
│   └── package.json
└── .gitignore
```

## App Routes

| Section | Routes |
| --- | --- |
| Public & Auth | `/`, `/auth/sign-in`, `/auth/sign-up`, `/auth/profile`, `/auth/callback` |
| Student | `/dashboard` |
| Counsellor | `/counsellor-dashboard`, `/counsellor-dashboard/appointments`, `/counsellor-dashboard/resources`, `/counsellor-dashboard/screening`, `/counsellor-dashboard/settings` |
| Admin | `/admin-dashboard`, `/admin-dashboard/analytics`, `/admin-dashboard/counsellors`, `/admin-dashboard/resources`, `/admin-dashboard/settings` |

## Backend API Endpoints

Interactive API docs are available at `/docs` when the backend is running.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | API status and feature list |
| `GET` | `/health` | Health check including `ai_system` status |
| `POST` | `/api/mental-health-places` | Find nearby mental health facilities (Overpass mirrors with Nominatim fallback) |
| `POST` | `/api/ai/recommend` | Predict user cluster, recommend activities, optimize daily schedule, and update gamification |
| `GET` | `/api/ai/profile/{user_id}` | Retrieve points, streak, badges, and last completion date |
| `POST` | `/api/ai/complete-activity/{user_id}?activity=<name>` | Mark an activity complete and award points/badges |

## Getting Started

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+ (tested on Python 3.13)
- A **Supabase** project (for authentication and database tables)
- A **Google AI Studio** API key (for the Gemini chatbot)

### 1. Clone the Repository

```bash
git clone https://github.com/Simran72-Tech/mental-health-system.git
cd mental-health-system
```

### 2. Backend Setup

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

- **Windows (PowerShell):** `.venv\Scripts\Activate.ps1`
- **macOS / Linux:** `source .venv/bin/activate`

Install dependencies:

```bash
pip install -r requirements.txt
```

> **Note (Python 3.13):** `requirements.txt` pins older versions (e.g., `numpy==1.24.3`, `ortools==9.7.2996`) targeted at Python 3.11. On Python 3.13, install current compatible versions (`fastapi`, `uvicorn`, `pydantic`, `numpy`, `pandas`, `scikit-learn`, `ortools`, `geopy`, `requests`).

Run the API server from inside `backend/` so `data/` CSV paths resolve correctly:

```bash
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

Verify it is running at `http://127.0.0.1:8000/health`.

### 3. Frontend Setup

```bash
cd frontend
npm ci
```

Create `frontend/.env.local` from `frontend/.env.local.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Start the development server:

```bash
npm run dev
```

Open `http://localhost:3000`.

> If port `8000` is already in use, start Uvicorn on another port (e.g., `--port 8001`) and update `NEXT_PUBLIC_API_URL` in `frontend/.env.local` to match.

### 4. Production Build

```bash
cd frontend
npm run build
npm start
```

Dockerfiles are also provided in `backend/Dockerfile` and `frontend/Dockerfile`.

## External Configuration Notes

- **Gemini Chatbot:** `frontend/components/Chatbot.tsx` reads `NEXT_PUBLIC_GEMINI_API_KEY` directly in the browser and currently targets `gemini-1.5-flash`. Supply a valid key from [Google AI Studio](https://aistudio.google.com/app/apikey), and update the model name if your key/project requires a newer Flash model (such as `gemini-2.5-flash`).
- **Supabase Phone OTP (Twilio):** In **Supabase Dashboard → Authentication → Sign In / Providers → Phone**, ensure the **From / Messaging Service SID** field is an E.164 phone number (e.g., `+14155551234`) or a Messaging Service SID (`MG...`), not a Twilio API Key SID (`SK...`).
- **Supabase RLS for `public.counselors`:** The counsellor dashboard falls back to a local profile if inserting into `public.counselors` is blocked by RLS (`42501`). To persist counselor profiles in Supabase, add policies in **Supabase Dashboard → SQL Editor**:

```sql
CREATE POLICY "Users can insert their own counselor profile"
ON public.counselors
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own counselor profile"
ON public.counselors
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
```

- **Role-based Redirects:** On sign-in, `profiles.role` determines redirect destination (`admin` → `/admin-dashboard`, `counsellor` → `/counsellor-dashboard`, default `student` → `/dashboard`).

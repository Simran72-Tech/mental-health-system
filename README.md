<div align="center">

# 🧠 Mental Health System

**An AI-powered full-stack mental wellness platform connecting students, counsellors, and administrators.**

Personalized wellness routines • Optimized daily scheduling • Nearby care finder • AI support companion

[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![OR-Tools](https://img.shields.io/badge/Google_OR--Tools-CP--SAT-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://developers.google.com/optimization)

[Features](#-features) • [Architecture](#-architecture) • [Quick Start](#-quick-start) • [API Reference](#-api-reference) • [Configuration](#-external-configuration)

</div>

---

## ✨ Overview

**Mental Health System** brings preventive wellness, guided self-care, and professional support together in one platform. It combines a **Next.js 15** multi-role frontend with a **FastAPI** intelligence backend powered by **scikit-learn K-Means clustering**, **Google OR-Tools constraint scheduling**, and **OpenStreetMap** place discovery with automatic mirror failover.

---

## 🎯 Features

| Role | What's Included |
| :--- | :--- |
| 🎓 **Student** | Interactive wellness dashboard • AI-personalized activity recommendations & optimized daily schedules • Gamification (points, streaks, badges) • Nearby mental health places finder • AI support chatbot (Gemini) • Appointment booking, forum, chat & curated resources |
| 🧑‍⚕️ **Counsellor** | Dedicated dashboard with session stats • Appointments & chat room management (with graceful RLS fallback) • Screening tools • Resource library • Profile & availability settings |
| 🛡️ **Admin** | System overview dashboard • Platform analytics (Recharts & Chart.js) • Counsellor management • Resource management • Global settings & contact messages |
| 🤖 **AI & Location Engine** | K-Means clustering over lifestyle & mood metrics • CP-SAT optimal daily scheduling (`OR-Tools`) • Persistent CSV-backed gamification profiles • Resilient nearby care search across Overpass API mirrors with automatic **Nominatim** fallback |

---

## 🏗️ Architecture

```mermaid
flowchart LR
    User([User Browser]) --> Next["Next.js 15 Frontend<br/>(Port 3000)"]
    Next -->|"Auth, Roles & DB"| Supa[("Supabase<br/>Auth + Postgres")]
    Next -->|"Chat Completion"| Gemini["Google Gemini API"]
    Next -->|"REST API"| FastAPI["FastAPI Backend<br/>(Port 8000 / 8001)"]
    FastAPI --> ML["scikit-learn K-Means<br/>& OR-Tools CP-SAT"]
    FastAPI --> CSV[("CSV Data Store<br/>backend/data/")]
    FastAPI -->|"Primary"| Overpass["Overpass API Mirrors"]
    FastAPI -.->|"Automatic Fallback"| Nominatim["Nominatim API"]
```

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | Next.js 15 (App Router), React 18, TypeScript, Tailwind CSS v4, Radix UI, Framer Motion, Lucide Icons |
| **Data Visualization** | Recharts, Chart.js, `react-chartjs-2` |
| **Forms & Validation** | React Hook Form, Zod |
| **Auth & Database** | Supabase (`@supabase/supabase-js`, `@supabase/ssr`) |
| **AI & Optimization** | Google Generative AI SDK, scikit-learn (K-Means), Google OR-Tools (CP-SAT), NumPy, pandas |
| **Backend & Geo** | FastAPI, Uvicorn, Pydantic, geopy, Requests, Overpass API, Nominatim |
| **Containers** | Dockerfiles included for both `frontend/` and `backend/` |

---

## 🗺️ App Routes

| Area | Routes |
| :--- | :--- |
| **Public & Auth** | `/` • `/auth/sign-in` • `/auth/sign-up` • `/auth/profile` • `/auth/callback` |
| **Student** | `/dashboard` |
| **Counsellor** | `/counsellor-dashboard` • `/appointments` • `/resources` • `/screening` • `/settings` |
| **Admin** | `/admin-dashboard` • `/analytics` • `/counsellors` • `/resources` • `/settings` |

> On sign-in, users are automatically redirected using `profiles.role` in Supabase (`admin` → `/admin-dashboard`, `counsellor` → `/counsellor-dashboard`, default `student` → `/dashboard`).

---

## 🔌 API Reference

Interactive OpenAPI documentation is served automatically at **`http://127.0.0.1:8000/docs`**.

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/` | API metadata, version, and feature list |
| `GET` | `/health` | Health check reporting `ai_system` status (`enabled` / `disabled`) |
| `POST` | `/api/mental-health-places` | Search nearby mental health clinics & therapists within a radius (meters) |
| `POST` | `/api/ai/recommend` | Predict user cluster, recommend activities, generate an optimized schedule & update streak |
| `GET` | `/api/ai/profile/{user_id}` | Fetch user points, streak, badges, and last completion date |
| `POST` | `/api/ai/complete-activity/{user_id}?activity=<name>` | Mark an activity complete and award points/badges |

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Python** 3.11+ *(tested on Python 3.13)*
- A **Supabase** project
- A **Google AI Studio** API key *(for the chatbot)*

### 1. Clone the Repository

```bash
git clone https://github.com/Simran72-Tech/mental-health-system.git
cd mental-health-system
```

### 2. Start the Backend (`FastAPI`)

```bash
cd backend
python -m venv .venv
```

Activate your virtual environment:

```powershell
# Windows (PowerShell)
.venv\Scripts\Activate.ps1
```

```bash
# macOS / Linux
source .venv/bin/activate
```

Install dependencies and launch (run from `backend/` so `data/` CSV paths resolve correctly):

```bash
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8000 --reload
```

> **Python 3.13 tip:** `requirements.txt` pins older versions (e.g., `numpy==1.24.3`, `ortools==9.7.2996`) targeted at Python 3.11. On Python 3.13, install current compatible versions instead:
> `pip install fastapi uvicorn pydantic numpy pandas scikit-learn ortools geopy requests python-multipart`

Health check: **`http://127.0.0.1:8000/health`**

### 3. Start the Frontend (`Next.js`)

In a second terminal:

```bash
cd frontend
npm ci
```

Copy the example environment file and fill in your keys:

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

Run the development server:

```bash
npm run dev
```

Open **`http://localhost:3000`** 🎉

> **Port already in use?** Start Uvicorn on another port (e.g. `--port 8001`) and update `NEXT_PUBLIC_API_URL=http://127.0.0.1:8001` in `frontend/.env.local`.

### 4. Production Build

```bash
cd frontend
npm run build
npm start
```

Dockerfiles are also available in [`backend/Dockerfile`](backend/Dockerfile) and [`frontend/Dockerfile`](frontend/Dockerfile).

---

## ⚙️ External Configuration

These live outside the repository and should be configured in your own accounts:

<details>
<summary><b>🤖 Google Gemini Chatbot</b></summary>

`frontend/components/Chatbot.tsx` uses `NEXT_PUBLIC_GEMINI_API_KEY` client-side and currently references `gemini-1.5-flash`.
1. Generate a key at [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Add it to `frontend/.env.local` and restart the dev server.
3. If your project returns `404` on `gemini-1.5-flash`, update the model string in `Chatbot.tsx` to a current Flash model (e.g., `gemini-2.5-flash`).

</details>

<details>
<summary><b>📱 Supabase Phone OTP (Twilio)</b></summary>

In **Supabase Dashboard → Authentication → Sign In / Providers → Phone**:
- Use an E.164 Twilio phone number (e.g., `+14155551234`) or a **Messaging Service SID** (`MG...`) in the **From / Messaging Service SID** field — **not** an API Key SID (`SK...`).
- For local testing without SMS fees, configure **Test Phone Numbers and OTPs** in Supabase.

</details>

<details>
<summary><b>🔒 Supabase RLS Policies for <code>public.counselors</code></b></summary>

If Row-Level Security blocks auto-creating counselor profiles (`42501`), the counsellor dashboard gracefully falls back to a local in-memory profile. To persist profiles in Supabase, run this in **Supabase Dashboard → SQL Editor**:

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

</details>

---

## 📁 Project Structure

```text
mental-health-system/
├── backend/
│   ├── data/
│   │   ├── clustered_users.csv      # Clustering dataset
│   │   └── user_gamification.csv    # Points, streaks & badges store
│   ├── Dockerfile
│   ├── main.py                      # FastAPI app, ML, OR-Tools & Geo API
│   └── requirements.txt
├── frontend/
│   ├── app/
│   │   ├── admin-dashboard/         # Admin console & analytics
│   │   ├── auth/                    # Sign-in, sign-up, profile & PKCE callback
│   │   ├── counsellor-dashboard/    # Appointments, screening, resources & settings
│   │   └── dashboard/               # Student wellness hub
│   ├── components/                  # UI & feature modules
│   ├── hooks/                       # Auth, chat & UI hooks
│   ├── lib/                         # Supabase client & utilities
│   ├── .env.local.example           # Environment variable template
│   ├── Dockerfile
│   └── package.json
├── .gitignore
└── README.md
```

---

<div align="center">

Made with care for student mental wellness 💚

</div>

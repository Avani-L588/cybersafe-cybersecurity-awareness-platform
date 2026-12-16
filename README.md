# CyberSafe

**Cybersecurity Awareness Platform for Phishing, Digital Arrest Scams, and Malicious Applications**

> *Think Before You Click. Stay Protected.*  
> VTU Computer Science & Engineering — Societal Project

---

## 1. Project Overview

CyberSafe is a full-stack interactive cybersecurity awareness web application built for students, elderly citizens, first-time internet users, and the general public. Rather than presenting passive text articles, CyberSafe combines realistic fictional scam simulations, a context-sensitive application permission analyzer, a 30-question graded quiz, a pre-test/post-test learning evaluation engine, and official Indian cybercrime reporting guidance into one cohesive platform.

---

## 2. Problem Statement

Everyday internet users increasingly face social engineering and mobile threats—including urgent bank KYC phishing links, fake "digital arrest" extortion video calls impersonating law enforcement, and malicious or over-privileged Android applications requesting sensitive permissions such as SMS, Contacts, and Accessibility Services. Many existing awareness resources are overly technical, static, or lack hands-on ways for non-technical users to practice spotting red flags before real financial loss occurs.

---

## 3. Objectives

- Educate everyday users in plain, non-technical language about phishing, digital arrest scams, and malicious application permission risks.
- Provide safe, fictional, interactive simulations where users practice inspecting senders, links, scam calls, and app permissions without exposing real credentials.
- Measure genuine awareness improvement using comparable 10-question Pre-Test and Post-Test assessments (`Improvement = Post-test % − Pre-test %`).
- Maintain an anonymous, privacy-first learning experience using SQLite persistence with zero collection of passwords, OTPs, or banking data.
- Connect learners directly to verified Indian cybercrime reporting resources (**1930** and **https://cybercrime.gov.in/**).

---

## 4. Key Features

- **Landing Page (`/`):** Clear threat overview, 3 core learning pillars, structured learning workflow, live database-backed societal impact summary, and emergency reporting callouts.
- **Anonymous Learning Dashboard (`/dashboard`):** Tracks overall progress, completed/pending modules, quiz performance, assessment status, recently completed database activities, recommended next steps, rotating safety tip of the day, and real-condition achievement badges (*First Step*, *Scam Spotter*, *Cyber Guardian*, *Quiz Champion*, *Awareness Advocate*).
- **Phishing Awareness & Identification Simulator (`/phishing`):** 12 fictional scenarios (Email, SMS, Banking Alert, Delivery Notice, Job Offer, Government Impersonation, Reward Alert, Login Alert) across Beginner, Intermediate, and Advanced levels with sender/URL inspection, highlighted clues, retry support, saved history, and a 9-topic Phishing Guide.
- **Digital Arrest Scam Awareness (`/digital-arrest`):** Legal facts (*"digital arrest" does not exist in Indian law*), impersonation & psychological isolation breakdown, emergency guidance, and an interactive branching response simulator with saved progress.
- **Educational App Safety Checker (`/app-safety`):** Context-sensitive rule engine across 7 app categories and 10 permissions, flagging risky combinations (such as *SMS + Notification Access* or *Accessibility + Background Activity*) with safer alternatives and an explicit disclosure that it does not scan installed device apps.
- **30-Question Cybersecurity Quiz (`/quiz`):** 10 Phishing + 10 Digital Arrest + 10 App Safety questions with category/difficulty filters, question navigator, submission confirmation, backend-only grading, detailed explanations, retry support, and saved quiz history.
- **Pre-Test & Post-Test Assessment Analytics (`/assessment`):** Comparable 10-question baseline and post-learning tests, individual and matched-cohort improvement calculations, and Recharts bar chart visualizations.
- **Cyber Safety Tips Library (`/safety-tips`):** Searchable, filterable actionable advice and Indian real-world examples across 10 everyday categories (*Password safety, Email safety, Mobile security, Social media safety, Online banking, UPI safety, Application permissions, Privacy protection, Public Wi-Fi, Digital arrest prevention*).
- **Cybercrime Reporting Centre (`/reporting`):** Verified National Financial Cyber Fraud Helpline (**1930**), official National Cyber Crime Reporting Portal (**https://cybercrime.gov.in/**), Sanchar Saathi/Chakshu, CERT-In, immediate post-fraud steps, and an evidence checklist.

---

## 5. Technology Stack

- **Frontend:** React 18, Vite, JavaScript (ES6+), Tailwind CSS, React Router DOM, Lucide React, Recharts
- **Backend:** Node.js, Express.js, Helmet, CORS, Express Rate Limit, Zod
- **Database:** SQLite via `better-sqlite3` (WAL mode, parameterized queries, relational foreign keys)
- **Testing:** Vitest, Supertest (backend), React Testing Library & jsdom (frontend)

---

## 6. Project Folder Structure

```text
CyberSafe/
├── backend/
│   ├── app.js                     # Express app, Helmet, CORS, rate limiting, static SPA serving
│   ├── server.js                  # HTTP server startup & database seeding
│   ├── database/
│   │   ├── schema.sql             # SQLite relational schema (7 tables + indexes)
│   │   ├── connection.js          # better-sqlite3 connection & DATA_DIR/DB_PATH resolution
│   │   ├── seedData.js            # 30 original quiz/assessment questions + 12 phishing scenarios
│   │   └── init.js                # Idempotent DB initializer (`npm run init-db`)
│   ├── middleware/
│   │   ├── validate.js            # Zod request validation
│   │   └── errorHandler.js        # Centralized sanitized error handling
│   ├── controllers/               # Route controllers & input schemas
│   ├── services/                  # Scoring, analytics, progress & rule engine logic
│   ├── routes/
│   │   └── apiRoutes.js           # REST API routes under /api
│   ├── tests/
│   │   └── api.test.js            # Backend API & SQLite integration tests
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── components/            # Reusable UI, navigation, quiz & status components
│   │   ├── context/               # CyberSafeContext (anonymous ID, progress sync, EN/KN toggle)
│   │   ├── data/                  # Educational guides, scenarios, safety tips & reporting links
│   │   ├── pages/                 # Home, Dashboard, Phishing, DigitalArrest, AppSafety, Quiz, Assessment, SafetyTips, Reporting
│   │   ├── services/              # API client (`api.js`)
│   │   ├── utils/                 # Timestamp formatting helpers
│   │   ├── test/                  # Frontend Vitest + RTL component tests
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   ├── vercel.json
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
├── package.json                   # Unified build/start script support
├── .gitignore
└── README.md
```

---

## 7. Installation Prerequisites

- **Node.js** (v20 or newer recommended) and **npm**
- **Git**

---

## 8. Local Setup Instructions (Windows PowerShell)

```powershell
git clone <your-github-repository-url>
cd CyberSafe

Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Install dependencies in both packages:

```powershell
cd D:\CyberSafe\backend
npm install

cd D:\CyberSafe\frontend
npm install
```

---

## 9. Frontend Execution Instructions

Start the Vite development server (proxies `/api` requests to `http://localhost:5000`):

```powershell
cd D:\CyberSafe\frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

To create a production build (`frontend/dist/`):

```powershell
cd D:\CyberSafe\frontend
npm run build
```

---

## 10. Backend Execution Instructions

Initialize/seed the SQLite database and start the Express API server:

```powershell
cd D:\CyberSafe\backend
npm run init-db
npm run dev
```

The API server runs on `http://localhost:5000`. Verify health at `http://localhost:5000/api/health`.

---

## 11. Environment Variable Configuration

### Backend (`backend/.env` — copy from `backend/.env.example`)
```env
PORT=5000
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:5173
DB_PATH=./data/cybersafe.db
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=300
```

### Frontend (`frontend/.env` — copy from `frontend/.env.example`)
```env
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env` files containing real environment secrets or credentials.

---

## 12. Database Setup & Persistence Information

CyberSafe uses SQLite via `better-sqlite3` (`PRAGMA foreign_keys = ON`, WAL journaling). Running `npm run init-db` (or starting `backend/server.js`) applies `backend/database/schema.sql` and seeds 30 questions and 12 phishing scenarios idempotently:

- `participants` — Anonymous learner IDs
- `questions` — 30 original questions (`pretest`, `posttest`, and `quiz_only` groups)
- `quiz_attempts` — Persisted quiz scores and selected answers
- `awareness_assessments` — Persisted Pre-Test and Post-Test scores with category breakdowns
- `learning_progress` — Module completion status and percentage
- `phishing_scenarios` — 12 fictional phishing and genuine communication scenarios
- `phishing_attempts` — Persisted phishing simulator responses

In local development, data persists in `backend/data/cybersafe.db` (ignored by Git). In single-process container hosts that provide `DATA_DIR`, the database automatically stores at `$DATA_DIR/cybersafe.db`.

---

## 13. API Overview

All endpoints are mounted under `/api` and return consistent `{ success, data }` or `{ success, error }` JSON responses:

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service status and seeded question count |
| `GET` | `/api/questions` | Fetch quiz questions (`?category=`, `?difficulty=`, `?limit=`) without answers |
| `POST` | `/api/quiz/submit` | Validate, grade, and store a quiz attempt |
| `GET` | `/api/quiz/history/:participantId` | Fetch saved quiz history for a participant |
| `GET` | `/api/assessment/questions/:type` | Fetch 10 `pretest` or `posttest` questions without answers |
| `POST` | `/api/assessment/pretest` | Submit and store Pre-Test assessment |
| `POST` | `/api/assessment/posttest` | Submit and store Post-Test assessment |
| `GET` | `/api/assessment/:participantId` | Get participant Pre/Post scores and individual improvement |
| `GET` | `/api/analytics/overview` | Aggregate matched-participant Pre vs. Post improvement analytics |
| `GET` | `/api/progress/:participantId` | Get module progress, recent activities, stats, and badges |
| `POST` | `/api/progress` | Upsert module learning progress |
| `GET` | `/api/phishing/scenarios` | Fetch fictional phishing scenarios without verdicts |
| `POST` | `/api/phishing/submit` | Evaluate and persist a phishing scenario judgment |
| `GET` | `/api/phishing/history/:participantId` | Restore saved phishing simulator attempts |
| `GET` | `/api/app-safety/metadata` | List supported app categories and permissions |
| `POST` | `/api/app-safety/analyze` | Evaluate contextual permission risk and combinations |

---

## 14. Security & Privacy Considerations

- **No Sensitive Data Collection:** Uses generated anonymous participant IDs (`localStorage`); never requests or stores passwords, OTPs, Aadhaar numbers, or banking credentials.
- **Hidden Answers Before Submission:** Quiz, Assessment, and Phishing GET endpoints exclude correct answers and explanations until evaluated on the backend.
- **SQL Injection & Input Safety:** Parameterized `better-sqlite3` statements inside transactions, paired with Zod validation on every request body, query, and parameter.
- **HTTP Hardening:** Configured with `helmet`, strict `cors` origin allowlisting, `100kb` JSON body limits, `express-rate-limit`, and sanitized error responses that never expose stack traces or database internals.
- **Safe Educational Scope:** Phishing links are fictional and non-clickable, and the App Safety Checker does not inspect installed apps or device storage.

---

## 15. Testing Instructions

Run backend API & SQLite integration tests (Vitest + Supertest):

```powershell
cd D:\CyberSafe\backend
npm test
```

Run frontend component tests (Vitest + React Testing Library):

```powershell
cd D:\CyberSafe\frontend
npm test
```

---

## 16. Future Enhancements

- Full Kannada and additional regional Indian language translations across all interactive simulator lessons and quiz questions.
- Automated Playwright end-to-end browser test suite covering desktop and Android mobile viewports.
- Downloadable completion summary report for college societal awareness workshops.

---

## 17. Project Status

Core full-stack modules, interactive simulators, 30-question quiz, Pre-Test/Post-Test analytics, SQLite persistence, automated backend and frontend test suites, and production Vite build are complete and verified.

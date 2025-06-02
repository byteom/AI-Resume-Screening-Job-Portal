<div align="center">

# AI Resume Screening Job Portal

Recruiters post jobs. Students apply with AI-powered resume analysis. Fast, clear, and beautiful.

</div>

---

## Highlights

- **AI Resume Analysis (Gemini)**: Compatibility score (0–100), actionable feedback, apply recommendation
- **Recruiter Dashboard**: Stats, jobs table with counts, detailed application modal, one-click accept/reject
- **Student Experience**: Browse jobs, instant AI feedback on resume, track application statuses
- **Modern UI**: Dark, glassy theme with gradients, smooth animations, responsive layouts

---

## Features

### For Recruiters
- Post job openings with detailed description and requirements
- See overview cards: Total Jobs, Total Applications, Pending, Accepted, Rejected, Avg AI Score
- Jobs management table with per-job counts and quick actions
- Application modal: applicant info, AI score with labels, full AI feedback, accept/reject
- Dedicated recruiter navbar and automatic redirect to recruiter dashboard

### For Students
- Browse jobs, apply with a PDF resume
- Get instant AI feedback and score before application is created
- Track application status and view analysis anytime

### AI Integration
- Google Gemini API for resume-to-job matching
- Compatibility score and labeled ranges: Excellent/Good/Fair/Poor
- Clear recommendation: Apply / Update Resume

---

## What’s New (Recent Changes)

- Threshold to apply reduced from 70 → **60**
  - Applications are only created if score ≥ 60
  - Clear messages and improvement tips when score < 60
- Enhanced prompts and analysis output for better guidance
- UI/UX refresh across the app (navigation, cards, forms, modals, tables)
- Job list info banner explaining the 60+ requirement
- Score bar gradient updated to reflect thresholds

---

## Tech Stack

- Frontend: React 19 + React Router + Vite
- Backend: Python Flask + PyMongo
- Database: MongoDB (Local or Atlas)
- AI: Google Gemini API
- PDF: PyPDF2

---

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.8+
- MongoDB (Local or Atlas)
- Gemini API Key

### One-command start (Windows)
Use the helper script to start both servers:

```bat
start.bat
```

The script checks MongoDB, installs backend deps, runs `setup.py`, starts the Flask API at `http://localhost:5000`, and starts the React dev server at `http://localhost:5173`.

### Manual setup

Backend
```bash
cd resume/backend
pip install -r requirements.txt
# Create .env with GEMINI_API_KEY, MONGODB_URI, SECRET_KEY
python setup.py
python app.py
```

Frontend
```bash
cd resume/frontend
npm install
npm run dev
```

---

## Environment Variables

Create `resume/backend/.env` with:

- `GEMINI_API_KEY` – Get from Google AI Studio
- `MONGODB_URI` – Local or Atlas connection string
- `SECRET_KEY` – Any secure random string

---

## Usage Flow

Recruiters
1. Login → Redirected to Recruiter Dashboard
2. Post jobs and monitor stats
3. Open a job → View Applications → Review AI score, feedback
4. Accept/Reject pending applications

Students
1. Login → Browse Jobs
2. Apply with PDF → See instant AI analysis
3. If score ≥ 60 → Application created and submitted
4. Track status in My Applications

---

## API Endpoints

Authentication
- POST `/api/register` – Register
- POST `/api/login` – Login

Jobs
- GET `/api/jobs` – List jobs
- POST `/api/jobs` – Create job (recruiters)

Applications
- POST `/api/apply` – Apply with resume
- GET `/api/applications` – List (filtered by user type)
- PUT `/api/applications/:id/status` – Update status

Recruiter Stats
- GET `/api/recruiter/stats` – Aggregated metrics + jobs with counts
- GET `/api/jobs/:job_id/applications` – Job details + applicant list

---

## UI/UX Details

- Sticky, glassy navbar with soft shadows
- Elevated cards and modals with smooth slide/fade animations
- Rounded inputs with accessible focus rings
- Color-coded badges and scores with labels (Excellent/Good/Fair/Poor)
- Responsive tables and grids for mobile

---

## Project Structure

```
resume/
├─ backend/
│  ├─ app.py
│  ├─ config.py
│  ├─ requirements.txt
│  ├─ setup.py
│  └─ uploads/
├─ frontend/
│  ├─ src/
│  │  ├─ components/
│  │  ├─ context/
│  │  ├─ App.jsx
│  │  ├─ App.css
│  │  └─ index.css
│  ├─ index.html
│  └─ package.json
└─ start.bat
```

---

## Troubleshooting

MongoDB connection issues
- Verify MongoDB service is running (Local) or Atlas allows your IP
- Check `MONGODB_URI` formatting and database name

Gemini API errors
- Ensure `GEMINI_API_KEY` exists and is valid

File upload issues
- Ensure `resume/backend/uploads` exists and is writable

CORS
- Keep both servers running at the documented ports

---

## Roadmap
- Email notifications for status updates
- Advanced job filtering and search
- Interview scheduling and reminders
- Company profiles and ratings
- Exportable reports for recruiters

---

## License
This project is provided as-is for educational/demo purposes. Add your preferred license if needed.

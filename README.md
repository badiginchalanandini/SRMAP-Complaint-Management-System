# SRMAP  Complaint Management System

A web-based College Complaint Management System designed to simplify communication between students, faculty, technicians, and administrators at SRM University–AP.

The platform provides a centralized space for submitting complaints, tracking their status, managing resolutions, and collecting feedback.

## Features

- **User Authentication:** Secure login with role-based access.
- **Complaint Management:** Submit complaints and track their progress.
- **Role-Based Access:** Different access and management capabilities for students, faculty, HODs, technicians, and administrators.
- **AI-Powered Complaint Rewriting:** Uses Google Gemini to improve complaint clarity and wording.
- **Complaint Tracking:** Monitor complaint statuses and updates.
- **Feedback System:** Collect feedback about complaint resolution.
- **Analytics Dashboard:** View complaint-related statistics.

## Tech Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript |
| Styling | Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | SQLite |
| ORM | Drizzle ORM |
| Authentication | JSON Web Tokens, bcrypt |
| AI Integration | Google Gemini API |
| Build Tool | Vite |

## Project Structure

```text
srmap-cms/
├── src/
│   ├── api/          # Backend API routes
│   ├── db/           # Database and schema
│   └── ...           # Frontend application
├── data/             # Local SQLite database
├── uploads/          # Uploaded complaint files
├── server.ts         # Express server
├── package.json
├── .env.example
└── README.md
```

## Getting Started

### Prerequisites

- Node.js
- npm
- Google Gemini API key (for AI complaint rewriting)

### Installation

1. Clone the repository:

```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
```

2. Navigate to the project directory:

```bash
cd srmap-cms
```

3. Install dependencies:

```bash
npm install
```

4. Create a `.env` file using `.env.example` and configure the required environment variables.

5. Start the development server:

```bash
npm run dev
```

6. Open the application:

```text
http://localhost:3000
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build the frontend for production |
| `npm run preview` | Preview the production frontend |
| `npm run lint` | Run TypeScript type checking |

## Database

The application uses SQLite with Drizzle ORM. The local database is initialized by the backend.

## Note

This project is intended as an academic software development project. API keys, authentication secrets, local databases, and uploaded user files should not be committed to the public repository.

---

Developed as a college software project at **SRM University–AP**.
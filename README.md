# Full Stack Student Management System — Codomax Internship (Week 4)

Complete full-stack Student Management System built with **React.js, Node.js, Express.js, and MySQL**.

## Architecture
- `frontend/` — Vite + React.js dashboard supporting registration, live search, department filtering, editing, and deletion.
- `backend/` — Express.js REST API (`/api/health`, `/api/students`) with `mysql2/promise` database integration (`backend/sql/schema.sql`) and automatic persistent fallback when deployed without external MySQL credentials.
- Unified production build serves the compiled React frontend directly from Express.

## Run Locally
```bash
npm run install:all
npm run build
npm start
```

## Run Tests
```bash
npm test
```

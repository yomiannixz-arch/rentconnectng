# RentConnect NG Deployment Pack

This pack is prepared for the recommended production setup:
- Frontend: Render Static Site or Vercel
- Backend API: Render Web Service
- Database: Neon Postgres

## Folder structure
- backend/    Express + PostgreSQL API
- frontend/   React single-page app
- render.yaml Multi-service Render blueprint
- .env.example Environment variable template
- schema.sql  PostgreSQL schema
- DEPLOY_CHECKLIST.md Go-live checklist

## Quick start locally

### Backend
cd backend
npm install
cp ../.env.example .env
# fill in DATABASE_URL and other values
npm run dev

### Frontend
cd frontend
npm install
npm run dev

## Recommended production topology
- Render Static Site builds the frontend
- Render Web Service runs the Node API
- Neon hosts PostgreSQL


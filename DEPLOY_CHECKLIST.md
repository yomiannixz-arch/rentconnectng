# Go-live checklist for RentConnect NG

## Accounts
- GitHub repo created
- Render account created
- Neon account created
- Paystack and/or Flutterwave live keys ready
- Domain purchased

## Database
- Create Neon project
- Copy pooled DATABASE_URL
- Run schema.sql
- Confirm SSL connection works

## Backend on Render
- New Web Service from GitHub repo
- Root directory: backend
- Build command: npm install
- Start command: npm start
- Add env vars: DATABASE_URL, FRONTEND_URL, JWT_SECRET, payment keys
- Health check path: /health

## Frontend on Render
- New Static Site from same repo
- Root directory: frontend
- Build command: npm install && npm run build
- Publish directory: dist
- Add VITE_API_BASE_URL
- Add SPA rewrite for /* to /index.html if needed

## Domain
- Connect frontend custom domain
- Connect api subdomain for backend
- Update DNS records as instructed by Render
- Wait for TLS issuance

## Security
- Restrict CORS to frontend domain only
- Use strong JWT secret
- Never expose secret keys in frontend
- Enable rate limiting before public launch
- Use HTTPS-only callback URLs in Paystack/Flutterwave dashboard

## Product readiness
- Seed at least 20 verified listings
- Upload authentic media only
- Test booking flow end-to-end
- Test payment flow end-to-end
- Verify mobile responsiveness on low-end Android device

## Operations
- Prepare WhatsApp support number
- Prepare scam-report workflow
- Prepare verification team SOP
- Prepare refund and complaints policy

# Free Fire Esports Platform

Backend + Frontend skeleton for a points-based Free Fire esports tournament platform.

Quick start (backend):
1. cd backend
2. cp .env.example .env and update secrets
3. docker-compose up -d db
4. npm ci
5. npx prisma generate
6. npx prisma migrate dev --name init
7. npm run prisma:seed
8. npm run dev

Seeded demo accounts:
- admin@esports.local / AdminPass123
- player@esports.local / PlayerPass123

See docs in README for full instructions.

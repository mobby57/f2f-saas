# F2F Manager

**La plateforme SaaS de pilotage Face-to-Face fundraising.**

Gestion terrain, scoring qualité, facturation automatique et multi-tenancy pour les agences de collecte et les ONG.

---

## 🚀 Quick Start

```bash
# Clone & install
git clone <repo-url>
cd f2f-saas
npm install

# Setup environment
cp .env.example .env

# Setup database
npx prisma generate
npx prisma db push
npx prisma db seed

# Run
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Login credentials (dev):** `admin@f2f-solutions.fr` / `admin`

---

## 📦 Stack

| Layer      | Technology                                    |
| ---------- | --------------------------------------------- |
| Framework  | Next.js 16 (App Router, Turbopack)            |
| Language   | TypeScript 5                                  |
| Database   | SQLite (dev) / PostgreSQL (prod) via Prisma 7 |
| Auth       | JWT (jose) + bcrypt                           |
| Validation | Zod                                           |
| Styling    | Tailwind CSS 4                                |
| Testing    | Vitest (64 tests)                             |
| CI/CD      | GitHub Actions                                |
| Deploy     | Docker / Vercel                               |

---

## 🏗️ Architecture

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # 36 API routes
│   ├── dashboard/         # 28 dashboard pages
│   ├── legal/             # RGPD pages
│   ├── login/             # Auth UI
│   └── page.tsx           # Landing page
├── components/            # Shared UI components
└── lib/                   # Business logic
    ├── auth.ts            # JWT auth
    ├── billing/           # Invoice + PDF + IBAN
    ├── email.ts           # Notification service
    ├── logger.ts          # Structured logging
    ├── margeSimulation.ts # P&L simulator
    ├── onboarding/        # Onboarding automation
    ├── pricing.ts         # SaaS pricing engine
    ├── prisma.ts          # DB client
    ├── qualityEngine.ts   # Attrition scoring
    ├── rateLimit.ts       # API rate limiting
    ├── tenant.ts          # Multi-tenant isolation
    └── validations.ts     # Zod schemas
```

---

## 🔑 Key Features

### Multi-tenant isolation

- Each organization sees only its own data
- ADMIN sees all, MANAGER/FIELD/CLIENT scoped by org
- API routes enforce ownership checks

### Quality Engine

- Scoring adhésions at 1, 3, 6, 12 months
- Risk classification (LOW / MEDIUM / HIGH)
- Attrition prediction (logistic model)
- Cost adjustment per survival rate

### Financial Model

- 260€/adhesion (configurable per org)
- 230€ org share / 30€ agency margin
- Break-even analysis
- 3 scenario simulation (optimist/conservative/stressed)

### SaaS Pricing

- 3 plans (Starter 199€ / Pro 499€ / Enterprise 1499€)
- Per-adhesion commission (5€/3€/2€)
- 5 addon modules
- LTV/CAC/MRR metrics

---

## 🧪 Testing

```bash
npm test           # Run all tests (64)
npm run test:watch # Watch mode
```

Test suites:

- `qualityEngine` — scoring logic
- `pricing` — SaaS model calculations
- `margeSimulation` — P&L scenarios
- `validations` — Zod schemas
- `iban-validation` — IBAN checksum
- `automation` — onboarding engine
- `quality-engine` — extended scoring

---

## 🔒 Security

- JWT with HS256 + 8h expiration
- bcrypt password hashing (cost 12)
- Rate limiting (10 auth/min, 100 api/min)
- httpOnly secure cookies
- Zod validation on all inputs
- Tenant isolation on all queries
- No secrets in code (env-based)

---

## 📄 API Endpoints

| Category      | Endpoints                                                                          |
| ------------- | ---------------------------------------------------------------------------------- |
| Auth          | POST `/api/auth/login`, `/register`, GET `/me`, POST `/logout`                     |
| Organizations | GET/POST `/api/organizations`, GET/PATCH/DELETE `/:id`                             |
| Campaigns     | GET/POST `/api/campaigns`                                                          |
| Adhesions     | GET/POST `/api/adhesions`                                                          |
| Quality       | GET `/api/quality`                                                                 |
| Billing       | GET `/api/billing`                                                                 |
| Invoices      | GET/POST `/api/invoices`, GET `/:id`, GET `/:id/pdf`                               |
| Export        | GET `/api/export/adhesions`, `/campaigns`                                          |
| Pricing       | GET `/api/pricing`                                                                 |
| Simulation    | GET `/api/simulation`                                                              |
| Health        | GET `/api/health`                                                                  |
| Cron          | GET `/api/cron/attrition`, `/daily-emails`, `/weekly-report`, `/mission-reminders` |

---

## 🚢 Deployment

### Vercel

```bash
vercel --prod
```

### Docker

```bash
docker build -t f2f-manager .
docker run -p 3000:3000 --env-file .env f2f-manager
```

---

## 📋 Environment Variables

| Variable              | Required | Description                       |
| --------------------- | -------- | --------------------------------- |
| `DATABASE_URL`        | Yes      | Database connection string        |
| `AUTH_SECRET`         | Yes      | JWT signing secret (min 32 chars) |
| `NEXT_PUBLIC_APP_URL` | Yes      | Public app URL                    |
| `EMAIL_API_KEY`       | No       | Resend/SendGrid API key           |
| `EMAIL_FROM`          | No       | Sender email address              |

---

## 📊 Project Stats

- **64 routes** (36 API + 28 pages)
- **64 tests** (7 suites)
- **10 DB models**
- **0 build errors**
- **< 2s** build time (Turbopack)

---

## 📜 License

Private — All rights reserved.

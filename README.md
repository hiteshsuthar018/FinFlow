# 💰 FinFlow — Personal Finance Manager

A full-stack, production-ready personal finance app built with **Next.js 14**, **Prisma**, **PostgreSQL (Neon)**, **Tailwind CSS**, and **Google Gemini AI**.

---

## ✨ Features

- 📊 **Dashboard** — Income, expenses, balance cards + bar/pie charts
- 💸 **Expense Tracking** — Add/Edit/Delete with category, date, description
- 🔍 **Filtering** — Filter by month, category, search text with pagination
- 🧠 **AI Insights** — Gemini-powered spending analysis, budget plan, health score
- ⚙️ **Settings** — Edit salary, update API key, reset data
- 🔐 **Auth** — JWT cookie-based, bcrypt-hashed, seeded user
- 🌗 **Dark/Light Mode** — Persisted via next-themes
- 📱 **Responsive** — Mobile-first with collapsible sidebar

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Create a `.env` file (already included):

```env
DATABASE_URL="postgresql://neondb_owner:npg_ieXKS9E3Iafo@ep-fragrant-tooth-amfuoppl-pooler.c-5.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
JWT_SECRET="finance-app-super-secret-jwt-key-change-in-production-2024"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Setup Database

```bash
# Generate Prisma client
npm run db:generate

# Push schema to Neon DB
npm run db:push

# Seed the database (creates user + sample data)
npm run db:seed
```

### 4. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 🔑 Login Credentials

```
Username: hitesh
Password: kk21kk21
```

---

## 📁 Project Structure

```
finance-app/
├── app/
│   ├── api/
│   │   ├── auth/login/        # POST login
│   │   ├── auth/logout/       # POST logout
│   │   ├── dashboard/         # GET dashboard data
│   │   ├── expenses/          # GET/POST expenses
│   │   ├── expenses/[id]/     # PUT/DELETE expense
│   │   ├── income/            # GET/POST income
│   │   ├── settings/          # GET/PUT settings
│   │   ├── settings/reset/    # DELETE all data
│   │   └── ai/insights/       # POST AI analysis
│   ├── dashboard/page.tsx
│   ├── expenses/page.tsx
│   ├── ai/page.tsx
│   ├── settings/page.tsx
│   ├── login/page.tsx
│   ├── layout.tsx
│   ├── page.tsx               # Redirects to /dashboard
│   └── globals.css
├── components/
│   ├── ui/                    # shadcn/ui components
│   ├── dashboard/             # Dashboard client
│   ├── expenses/              # Expense list + add dialog
│   ├── ai/                    # AI insights
│   ├── settings/              # Settings form
│   ├── app-layout.tsx         # Sidebar + header
│   └── theme-provider.tsx
├── lib/
│   ├── prisma.ts              # Prisma client
│   ├── auth.ts                # JWT utilities
│   └── utils.ts               # cn, formatCurrency, CATEGORY_CONFIG
├── hooks/
│   └── use-toast.ts
├── types/
│   └── index.ts
├── prisma/
│   ├── schema.prisma
│   └── seed.ts
├── middleware.ts               # Route protection
└── .env
```

---

## 🗃️ Database Models

| Model    | Fields |
|----------|--------|
| User     | id, username, password, createdAt |
| Expense  | id, amount, category, description, date, userId |
| Income   | id, amount, description, date, userId |
| Settings | id, salary, geminiKey, currency, userId |

**Categories:** `FOOD` | `TRAVEL` | `BILLS` | `ENTERTAINMENT` | `OTHERS`

---

## 🧠 AI Integration

Uses **Google Gemini 1.5 Flash** via REST API.

**Features:**
- Spending pattern analysis
- Budget plan (Needs/Wants/Savings split)
- Financial health score (0–100)
- Personalized saving recommendations
- Overspending alerts

**Setup:**
1. Get a free key at [aistudio.google.com](https://aistudio.google.com)
2. Go to **Settings → Gemini AI API Key**
3. Paste and save your key
4. Visit **AI Insights** and click **Analyze**

---

## 🔐 Security

- Passwords hashed with **bcrypt** (12 rounds)
- Sessions via **HttpOnly JWT cookies** (7-day expiry)
- Route protection via **Next.js middleware**
- API key stored in DB (never in client bundle)
- All API routes validate session before responding

---

## 📦 Tech Stack

| Layer        | Technology |
|-------------|------------|
| Framework   | Next.js 14 (App Router) |
| Language    | TypeScript |
| Database    | PostgreSQL (Neon) |
| ORM         | Prisma 5 |
| Styling     | Tailwind CSS |
| Components  | shadcn/ui + Radix UI |
| Charts      | Recharts |
| Auth        | Jose (JWT) + bcryptjs |
| AI          | Google Gemini 1.5 Flash |
| Fonts       | Syne (display) + DM Sans (body) |
| Themes      | next-themes |

---

## 🛠 Available Scripts

```bash
npm run dev           # Start dev server
npm run build         # Build for production
npm run start         # Start production server
npm run db:generate   # Generate Prisma client
npm run db:push       # Push schema to DB
npm run db:seed       # Seed user + sample data
npm run db:studio     # Open Prisma Studio
```

---

## 🔮 Future Extensions

The codebase is structured to easily add:

- 👥 **Multiple Users** — userId foreign keys already on all models
- 🏦 **Bank Integration** — Add `BankAccount` model + Plaid/Razorpay
- 📱 **Push Notifications** — Add `Notification` model + Web Push API
- 📋 **Subscriptions Tracking** — Add `Subscription` model with billing cycles
- 📈 **Investment Tracking** — Add `Investment` model + portfolio analytics
- 🎯 **Budget Goals** — Add `Goal` model with progress tracking

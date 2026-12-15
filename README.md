# RAMANUJAN DAY 2026 — Official Event Website

> **"Beyond Numbers. Beyond Imagination."**  
> *Celebrating the Genius of Srinivasa Ramanujan*  
> **22 December 2026 (Tuesday)** · National Mathematics Day

Organized by the **Department of Mathematics, School of Basic Sciences, Chhatrapati Shahu Ji Maharaj University (CSJMU), Kanpur, Uttar Pradesh, India**.

---

## Technology Stack

- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion (with `prefers-reduced-motion` support)
- **Icons:** Lucide React
- **Database & ORM:** PostgreSQL (Neon) + Prisma ORM v6
- **Validation & Forms:** Zod + React Hook Form (`@hookform/resolvers`)
- **Admin Security & Exports:** `bcryptjs` + PostgreSQL-backed sessions + ExcelJS / CSV

---

## Scope

- **Public Event Website & Competition Registration:** Competition participants register via `/api/registrations` and receive a unique Registration ID (`RD2026-XXXXXXXX`) on the confirmation screen. General attendees (non-competing students, faculty, and guests) do not require online registration.
- **Secure Admin Dashboard (`/admin/login`, `/admin/dashboard`, `/admin/registrations`):** Authenticated administrators can view competition registration statistics, search/filter/paginate records, inspect participant details, and export filtered records as CSV or Excel (`.xlsx`).

---

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and set your PostgreSQL connection string:

```bash
cp .env.example .env
```

In `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public"
```

### 3. Database Setup & Migrations

```bash
npx prisma generate
npx prisma migrate deploy
```

### 4. Create Initial Admin Account

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (minimum 8 characters) in `.env`, then run:

```bash
npm run admin:create
```

---

## Development & Production Commands

```bash
npm run dev          # Development server (http://localhost:3000)
npx tsc --noEmit     # TypeScript check
npm run lint         # ESLint
npm run build        # Production build
npm start            # Production server
```

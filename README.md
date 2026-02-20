# 🎾 Padel Court Reservation System

Web application for managing padel court reservations in a residential community.

## Features

- 448 apartment units (8 buildings × 7 floors × 8 apartments)
- Weekly calendar view (Monday-Sunday, 10:00-22:00)
- One active reservation per apartment
- Admin panel for managing all reservations and passwords
- Auto-reset every Monday

## Tech Stack

- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend:** Supabase (PostgreSQL + Auth + Realtime)
- **Hosting:** Vercel (Free tier)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Create a new project (free tier)
3. Get your project URL and anon key from Settings → API

### 3. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your-supabase-project-url
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run Database Setup (Coming in TASK-002)

Execute the SQL scripts in `/database/setup.sql` in your Supabase SQL editor.

### 5. Start Development Server

```bash
npm run dev
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── pages/          # Page components
├── lib/            # Utilities (Supabase client)
├── hooks/          # Custom React hooks
├── context/        # React context providers
└── main.jsx        # Entry point
```

## Development Status

- ✅ TASK-001: Project initialization complete
- ⏳ TASK-002: Database schema & seeding (next)
- ⏳ TASK-003: Authentication system
- ⏳ TASK-004-013: Core features & deployment

## License

MIT

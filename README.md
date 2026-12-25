# Gradiant Admin Dashboard

Web console for managing Gradiant administrators, students, past papers, support issues, AI interaction logs, and push broadcasts.

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure environment variables in `.env` (see `.env.example`):
   ```env
   VITE_API_BASE_URL=http://localhost:4000
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Vite dev server
- `npm run build` — Type-check and build production bundle
- `npm run lint` — Run ESLint across the repository
- `npm run preview` — Preview the production build locally

## Modules

- **Dashboard** — Platform counts, AI interaction chart, and student performance analytics
- **Past Papers** — Upload PDF/image past papers (`POST /api/admin/papers`)
- **Issues** — View, filter, assign, update status, and resolve student issues
- **Admins** — List, create, and delete administrator accounts
- **Users** — Search and view registered students
- **AI History** — Browse and filter AI chat logs
- **Broadcast** — Send push notifications to students

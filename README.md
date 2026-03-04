# JobDashboard - Task Management System

A Kanban-style task management dashboard built with Next.js 14, TypeScript, and Tailwind CSS.

## Features

- **User Authentication** - Login/Register with role-based access (Developer/Field Staff)
- **Kanban Board** - Drag and drop task management with three columns (Todo/In Progress/Done)
- **Task Management** - Create, edit, delete tasks with priorities, assignees, and due dates
- **Requirements Management** - Submit and manage requirements with screenshots
- **My Tasks** - Personal task view with filtering and quick status updates
- **Statistics** - Visual analytics with charts
- **Internationalization** - Chinese and English language support
- **Dark Mode** - Light and dark theme support

## Tech Stack

- Next.js 14 (App Router)
- React + TypeScript
- Tailwind CSS
- Prisma ORM + SQLite
- NextAuth.js (Credentials)
- @dnd-kit (Drag & Drop)
- Recharts (Statistics)

## Getting Started

```bash
# Install dependencies
npm install

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Deployment

### Vercel (Recommended)

```bash
npm i -g vercel
vercel
```

### Traditional Server

```bash
npm run build
pm2 start npm --name "jobdashboard" -- run start
```

## License

MIT

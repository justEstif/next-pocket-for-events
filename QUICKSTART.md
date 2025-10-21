# Quick Start Guide

## 5-Minute Setup

### 1. Copy environment file

```bash
cp .env.example .env.local
```

### 2. Start services

```bash
# This will start PostgreSQL and MinIO in Podman containers
mise run services
```

Wait a moment for services to be ready.

### 3. Install and setup

```bash
pnpm install
pnpm drizzle-kit push:pg
```

### 4. Start development

```bash
pnpm dev
```

Open http://localhost:3000 in your browser!

---

## What's Built

✅ **Authentication** - Email/password signup and login
✅ **Event Management** - Create, read, update, delete events
✅ **Image Upload** - Upload event flyers to MinIO
✅ **Dashboard** - View upcoming and past events
✅ **Calendar** - Month view with event navigation
✅ **Reminders** - Email reminders for events tomorrow (via Gmail)
✅ **Database** - PostgreSQL with Drizzle ORM
✅ **UI Components** - Built with shadcn/ui and Tailwind CSS

---

## Key Routes

- `/` - Landing page (redirects to dashboard if logged in)
- `/signup` - Create account
- `/login` - Sign in
- `/` - Dashboard (protected)
- `/calendar` - Calendar view (protected)
- `/events/create` - Create new event
- `/events/[id]` - View/edit event

---

## API Endpoints

**Events:**

- `GET /api/events` - Get all user events
- `POST /api/events` - Create event
- `GET /api/events/:id` - Get event
- `PATCH /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event

**Upload:**

- `POST /api/upload` - Upload image

**Reminders:**

- `GET /api/cron/reminders` - Trigger reminders (needs CRON_SECRET header)

**Auth:**

- See Better Auth docs (auto-managed)

---

## Environment Variables

Key vars in `.env.local`:

```env
DATABASE_URL=postgresql://user:password@localhost:5432/pocket_events
BETTER_AUTH_SECRET=your-secret-key-here
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
CRON_SECRET=your-cron-secret-key

# Gmail SMTP (for email reminders)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
```

**Note**: See SETUP.md for how to create a Gmail App Password.

---

## Testing the App

### 1. Sign Up

- Go to /signup
- Create an account

### 2. Create Event

- Click "Create Event"
- Fill details (title + date required)
- Add optional image
- Submit

### 3. View Events

- See upcoming events on dashboard
- View calendar with events

### 4. Test Reminders

```bash
curl -H "Authorization: Bearer your-cron-secret-key" \
  http://localhost:3000/api/cron/reminders
```

Check your email inbox for the reminder email.

---

## Useful Commands

```bash
# Start services
mise run services

# Stop services
mise run services:stop

# Database migrations
pnpm drizzle-kit push:pg

# View database
psql postgresql://user:password@localhost:5432/pocket_events

# Start dev server
pnpm dev

# Build
pnpm build

# Start production
pnpm start
```

---

## Next Steps

- [ ] Deploy to Vercel/Railway
- [ ] Add more event fields (category, tags)
- [ ] Implement event sharing
- [ ] Add SMS reminders
- [ ] Build browser extension
- [ ] Add alternative email providers (Resend, SendGrid)

---

## Troubleshooting

**Can't connect to database?**

- Check PostgreSQL is running: `podman ps | grep postgres`
- Verify DATABASE_URL is correct

**Images won't upload?**

- Check MinIO is running: `podman ps | grep minio`
- Verify MINIO credentials in .env.local

**Auth not working?**

- Set BETTER_AUTH_SECRET to at least 32 characters
- Check session cookies are enabled

---

## File Structure

```
src/
  ├── app/                    # Next.js app directory
  │   ├── page.tsx           # Landing page
  │   ├── (app)/             # Protected routes
  │   │   ├── page.tsx       # Dashboard
  │   │   ├── calendar/      # Calendar view
  │   │   ├── events/        # Event pages
  │   │   └── layout.tsx     # App layout
  │   ├── (auth)/            # Auth pages
  │   │   ├── login/
  │   │   └── signup/
  │   ├── api/               # API routes
  │   │   ├── auth/          # Auth endpoints
  │   │   ├── events/        # Event endpoints
  │   │   ├── upload/        # Image upload
  │   │   └── cron/          # Cron jobs
  │   └── layout.tsx         # Root layout
  ├── components/            # React components
  │   ├── ui/               # shadcn components
  │   ├── calendar.tsx
  │   └── event-form.tsx
  ├── db/                   # Database
  │   ├── schema.ts         # Drizzle schema
  │   ├── client.ts         # DB client
  │   └── queries.ts        # Database queries
  ├── lib/                  # Utilities
  │   ├── auth.ts
  │   ├── auth-client.ts
  │   ├── email.ts
  │   ├── minio.ts
  │   └── utils.ts
  └── middleware.ts         # Next.js middleware
```

---

Good luck building! 🚀

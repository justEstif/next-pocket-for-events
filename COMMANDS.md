# Command Reference

## Quick Commands

### Setup & Installation

```bash
# Copy environment file
cp .env.example .env.local

# Install dependencies
pnpm install

# Start Podman services (PostgreSQL + MinIO)
mise run services

# Setup database
pnpm drizzle-kit push:pg

# Stop services
mise run services:stop
```

### Development

```bash
# Start dev server (localhost:3000)
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

### Database

```bash
# Generate migrations after schema changes
pnpm drizzle-kit generate:pg

# Push migrations to database
pnpm drizzle-kit push:pg

# Open Drizzle Studio GUI
pnpm drizzle-kit studio

# Connect to database directly
psql postgresql://user:password@localhost:5432/pocket_events
```

### Testing

```bash
# Test reminder endpoint (set CRON_SECRET first)
curl -H "Authorization: Bearer your-cron-secret-key" \
  http://localhost:3000/api/cron/reminders

# Check if services are running
podman ps

# View service logs
podman logs pocket-for-events-postgres-1
podman logs pocket-for-events-minio-1
```

### Docker/Podman Management

```bash
# Start containers
podman-compose up -d

# Stop containers
podman-compose down

# Remove containers and volumes (clean slate)
podman-compose down -v

# View container status
podman ps

# View logs
podman logs -f container-name

# Connect to PostgreSQL container
podman exec -it pocket-for-events-postgres-1 psql -U user -d pocket_events
```

### MinIO

```bash
# Access MinIO console
# Open: http://localhost:9001
# Username: minioadmin
# Password: minioadmin

# Upload file via API (requires event auth)
curl -X POST http://localhost:3000/api/upload \
  -F "file=@/path/to/image.jpg" \
  -b "cookies-from-auth"
```

## Development Workflow

### Adding a New Event Feature

1. **Update schema** (if needed)

```bash
# Edit src/db/schema.ts
# Then generate migration
pnpm drizzle-kit generate:pg
pnpm drizzle-kit push:pg
```

2. **Add API endpoint**

```bash
# Create new route in src/app/api/
# Then restart dev server
```

3. **Create UI components**

```bash
# Add components in src/components/
# Use existing UI components
```

4. **Test**

```bash
# Browser: http://localhost:3000
# Check console for errors
```

## Debugging

### Check if services are running

```bash
podman ps | grep -E "postgres|minio"
```

### Check database connection

```bash
# Should succeed if PostgreSQL is running
psql postgresql://user:password@localhost:5432/pocket_events -c "SELECT 1"
```

### Check MinIO connection

```bash
# Should return 200 if MinIO is running
curl http://localhost:9000/minio/health/live
```

### View application logs

```bash
# Terminal where you ran "pnpm dev"
# Look for errors in console
# Check browser DevTools Console
# Check Network tab for API errors
```

### Database debugging

```bash
# View all users
psql postgresql://user:password@localhost:5432/pocket_events -c "SELECT * FROM users;"

# View all events
psql postgresql://user:password@localhost:5432/pocket_events -c "SELECT * FROM events;"

# Count events
psql postgresql://user:password@localhost:5432/pocket_events -c "SELECT COUNT(*) FROM events;"
```

## Environment Variables

### Required

```
DATABASE_URL=postgresql://user:password@localhost:5432/pocket_events
BETTER_AUTH_SECRET=your-secret-key-here-at-least-32-characters
```

### Optional (defaults provided)

```
BETTER_AUTH_URL=http://localhost:3000
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:3000
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin
MINIO_ENDPOINT=localhost
MINIO_PORT=9000
MINIO_BUCKET=events
MINIO_USE_SSL=false
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
SMTP_FROM_NAME=Pocket for Events
SMTP_FROM_EMAIL=your-email@gmail.com
CRON_SECRET=your-cron-secret-key
```

## Deployment Commands

### Build for Production

```bash
# Build the project
pnpm build

# Start production server
pnpm start
```

### Push to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables
vercel env add DATABASE_URL
vercel env add BETTER_AUTH_SECRET
# ... etc
```

### Push to Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and init project
railway login
railway init

# Push code
git push railway main
```

## Performance

### Monitor Database

```bash
# Connect to database
psql postgresql://user:password@localhost:5432/pocket_events

# View slow queries
SELECT query, calls, total_time FROM pg_stat_statements
ORDER BY total_time DESC LIMIT 10;

# Check table sizes
SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
FROM pg_tables
WHERE schemaname NOT IN ('pg_catalog', 'information_schema')
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Bundle Analysis

```bash
# Analyze production bundle size
pnpm build

# Check Next.js output
# Look for .next/static files
```

## Useful Links

- **Next.js Docs**: https://nextjs.org/docs
- **Drizzle Docs**: https://orm.drizzle.team
- **Better Auth Docs**: https://better-auth.com
- **Tailwind CSS**: https://tailwindcss.com
- **shadcn/ui**: https://ui.shadcn.com
- **PostgreSQL Docs**: https://www.postgresql.org/docs
- **MinIO Docs**: https://min.io/docs
- **Nodemailer Docs**: https://nodemailer.com
- **Gmail App Passwords**: https://nodemailer.com/usage/using-gmail#apppassword-requires-2step-verification

## Emergency Cleanup

If everything breaks:

```bash
# Stop everything
mise run services:stop
podman-compose down -v

# Remove node modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install

# Start fresh
mise run services
pnpm drizzle-kit push:pg
pnpm dev
```

## Tips & Tricks

- **Hot reload** works automatically during `pnpm dev`
- **Database changes** require migrations: `pnpm drizzle-kit generate:pg && pnpm drizzle-kit push:pg`
- **Tailwind issues** sometimes fixed by restarting dev server
- **Auth issues** check `BETTER_AUTH_SECRET` is set and has 32+ characters
- **Image uploads** check MinIO health: `curl http://localhost:9000/minio/health/live`
- **TypeScript errors** run `pnpm tsc` to check all errors
- **API errors** check server console for detailed stack traces

---

For more info, see SETUP.md or QUICKSTART.md

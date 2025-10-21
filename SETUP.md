# Pocket for Events - Setup Guide

## Quick Start

This guide will help you set up the Pocket for Events MVP locally.

### Prerequisites

- **Node.js** (via mise - LTS version recommended)
- **pnpm** (via mise)
- **Podman** or Docker (for PostgreSQL and MinIO)
- **Git**

### 1. Environment Setup

Copy the example environment file and configure it:

```bash
cp .env.example .env.local
```

Edit `.env.local` and set your values:

```env
# Database (PostgreSQL)
DATABASE_URL="postgresql://user:password@localhost:5432/pocket_events"

# Better Auth
BETTER_AUTH_SECRET="your-secret-key-here-at-least-32-characters"
BETTER_AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_BETTER_AUTH_URL="http://localhost:3000"

# MinIO (S3-compatible storage)
MINIO_ROOT_USER="minioadmin"
MINIO_ROOT_PASSWORD="minioadmin"
MINIO_ENDPOINT="localhost"
MINIO_PORT="9000"
MINIO_BUCKET="events"
MINIO_USE_SSL="false"

# Email (Nodemailer with Gmail SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM_NAME="Pocket for Events"
SMTP_FROM_EMAIL="your-email@gmail.com"

# Cron (for reminders)
CRON_SECRET="your-cron-secret-key"
```

### Gmail App Password Setup (Required for Email)

To send emails via Gmail, you need to create an App Password. Follow these steps:

#### Step 1: Enable 2-Step Verification (if not already enabled)

1. Go to your [Google Account Security Settings](https://myaccount.google.com/security)
2. In the left navigation, select **Security**
3. Scroll to **How you sign in to Google** and enable **2-Step Verification** if not already enabled
4. Follow the prompts to verify your phone number

#### Step 2: Create App Password

1. After 2-Step Verification is enabled, go back to [Google Account Security Settings](https://myaccount.google.com/security)
2. Look for **App passwords** under **How you sign in to Google**
3. If you don't see "App passwords":
   - Try going to [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
   - Or ensure you're on a [supported browser](https://support.google.com/accounts/answer/6010255)
4. Select:
   - **App**: Mail
   - **Device**: Windows Computer (or your device type)
5. Google will generate a 16-character password
6. Copy this password and paste it into `SMTP_PASSWORD` in your `.env.local`

#### Step 3: Update Environment Variables

In your `.env.local`, set:
```env
SMTP_USER="your-gmail-address@gmail.com"
SMTP_PASSWORD="your-16-char-app-password"
SMTP_FROM_EMAIL="your-gmail-address@gmail.com"
```

**Reference**: [Nodemailer Gmail Guide](https://nodemailer.com/usage/using-gmail#apppassword-requires-2step-verification)

### 2. Start Services

Use the provided mise tasks to start Podman services:

```bash
# Start PostgreSQL and MinIO containers
mise run services

# The services will be available at:
# - PostgreSQL: localhost:5432
# - MinIO API: localhost:9000
# - MinIO Console: localhost:9001
```

### 3. Install Dependencies

```bash
pnpm install
```

### 4. Database Setup

Run Drizzle migrations to set up the database schema:

```bash
pnpm drizzle-kit push:pg
```

This will create:
- `users` table
- `sessions` table
- `events` table
- `event_images` table

### 5. Start Development Server

```bash
pnpm dev
```

The app will be available at: http://localhost:3000

## Usage

### User Authentication

1. **Sign Up**: Navigate to http://localhost:3000/signup and create an account
2. **Sign In**: Use your credentials to log in at http://localhost:3000/login

### Create an Event

1. Click "Create Event" on the dashboard
2. Fill in the event details:
   - **Title** (required)
   - **Date & Time** (required)
   - **Location** (optional)
   - **Description** (optional)
   - **Event URL** (optional)
   - **Image** (optional - will be uploaded to MinIO)
3. Click "Save Event"

### View Events

- **Dashboard**: Shows upcoming and past events
- **Calendar**: Month view with clickable dates to see events

### Edit Event

1. Click "View" on an event card from the dashboard
2. Click "Edit Event" to modify details
3. Save changes

### Delete Event

Click the "Delete" button on any event card or from the event detail page.

## Reminder System

The cron reminder system checks for events happening the next day and sends emails via Nodemailer.

### Testing Reminders

1. Create an event for tomorrow
2. Run the cron job manually:

```bash
curl -H "Authorization: Bearer your-cron-secret-key" \
  http://localhost:3000/api/cron/reminders
```

3. Check your email inbox for the reminder email

### Scheduling Reminders (Production)

For production deployment, you can use:

- **Vercel**: Use Vercel Cron functions (included in deployments)
- **Railway**: Use Railway cron jobs
- **Self-hosted**: Use a cron service like `node-cron` or system cron

Example cron schedule:
```bash
# Run daily at 9 AM
0 9 * * * curl -H "Authorization: Bearer $CRON_SECRET" https://your-domain.com/api/cron/reminders
```

## File Uploads

Images are uploaded to MinIO and stored in the `events` bucket.

### MinIO Console

Access the MinIO console at: http://localhost:9001

- Username: `minioadmin`
- Password: `minioadmin`

Here you can browse and manage uploaded event images.

## Database

### Viewing Data

Use any PostgreSQL client to connect to your database:

```bash
psql postgresql://user:password@localhost:5432/pocket_events
```

### Schema

The database includes:

```sql
-- Users
users (id, email, emailVerified, name, hashedPassword, createdAt, updatedAt)

-- Sessions (for auth)
sessions (id, userId, expiresAt, createdAt, updatedAt)

-- Events
events (
  id, userId, title, description, location, eventDate,
  eventUrl, imageUrl, reminderSent, metadata, createdAt, updatedAt
)

-- Event Images (for future multi-image support)
event_images (id, eventId, imageUrl, alt, createdAt)
```

## Stopping Services

Stop the services when you're done:

```bash
mise run services:stop
```

## Troubleshooting

### Services won't start

1. Check if Podman is running:
   ```bash
   podman --version
   ```

2. Check if ports are already in use:
   ```bash
   lsof -i :5432  # PostgreSQL
   lsof -i :9000  # MinIO API
   lsof -i :9001  # MinIO Console
   ```

3. Remove existing containers and volumes:
   ```bash
   podman-compose down -v
   ```

### Database connection errors

1. Verify PostgreSQL is running:
   ```bash
   podman ps | grep postgres
   ```

2. Check DATABASE_URL in `.env.local`

3. Try connecting directly:
   ```bash
   psql postgresql://user:password@localhost:5432/pocket_events
   ```

### Email not sending

1. Verify Gmail App Password is set correctly:
   ```bash
   echo $SMTP_PASSWORD
   ```

2. Check 2-Step Verification is enabled on your Google Account

3. Verify `SMTP_USER` matches your Gmail address

4. Check app logs for error messages:
   ```bash
   # Watch the development server output for [EMAIL ERROR] messages
   ```

5. Common issues:
   - **App Password is incorrect**: Re-create it and copy the full 16-character password
   - **2-Step Verification not enabled**: Enable it in Google Account Settings
   - **Gmail blocked sign-in**: Less secure apps may be blocked; use App Passwords instead

### Can't upload images

1. Check MinIO is running:
   ```bash
   podman ps | grep minio
   ```

2. Verify MinIO credentials in `.env.local`

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project on Vercel
3. Add environment variables (including SMTP credentials)
4. Set up PostgreSQL (Vercel Postgres or external)
5. Configure MinIO bucket or S3-compatible storage
6. Deploy

### Railway

1. Create Railway project
2. Add PostgreSQL and deploy
3. Configure environment variables
4. Deploy

### Self-hosted

1. Set up PostgreSQL database
2. Set up MinIO (or use S3)
3. Deploy Next.js app
4. Set up cron job for reminders

## Development

### API Endpoints

- `GET /api/events` - List user's events
- `POST /api/events` - Create event
- `GET /api/events/:id` - Get event details
- `PATCH /api/events/:id` - Update event
- `DELETE /api/events/:id` - Delete event
- `POST /api/upload` - Upload event image
- `GET /api/cron/reminders` - Trigger reminders

### Auth Routes

- `POST /api/auth/sign-up` - Create account
- `POST /api/auth/sign-in` - Sign in
- `POST /api/auth/sign-out` - Sign out
- `GET /api/auth/get-session` - Get current session

## Next Steps

After MVP is complete, consider adding:

- [ ] SMS reminders
- [ ] Event sharing between users
- [ ] Social features (likes, comments)
- [ ] OCR for event flyer screenshots
- [ ] Browser extension
- [ ] Mobile app
- [ ] Event categories and tags
- [ ] Recurring events
- [ ] RSVP functionality

## Support

For issues or questions, check the GitHub repository or create an issue.

Happy event tracking! 🎉

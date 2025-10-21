## MVP Core Features (Version 1.0)

**1. Event Creation/Input**

- Simple form: Title, Date/Time, Location, Description, URL (optional)
- Image upload for event flyer/screenshot
- That's it - keep it dead simple at first

**2. Event Display**

- List view: Upcoming events sorted by date
- Basic calendar view (month grid)
- Event detail page when you click

**3. User Management**

- Sign up / Login (email/username)
- Each user has their own private event collection

**4. Reminders**

- Email reminder 1 day before event
- Optional: SMS reminder (can add later)

## Tech Stack Recommendation

Use context7 to research
Use the shadcn mcp

- next.js
- betterauth(just email+password fow now)
- podman + postgresql + drizzle

## 3-Week Build Timeline

**Week 1:** Auth + Basic CRUD (Create, Read, Update, Delete events)
**Week 2:** Calendar views + styling
**Week 3:** Email reminders + polish + deploy

## Features to Skip for MVP (Add Later)

- ❌ Social features (wait to see if people use it first)
- ❌ OCR from screenshots (complex, add in v2)
- ❌ Browser extension (separate project)
- ❌ Mobile app (make responsive web first)
- ❌ Event sharing between users

## The Key Question

**What problem are you solving?** "I save events across Instagram, texts, and mental notes, then forget about them or lose track."

**Your pitch:** "Never miss an event again. Save everything in one place, get reminded, stay organized."

import { db } from "./client";
import { events, users } from "./schema";
import { eq, and, gte, lte, orderBy } from "drizzle-orm";

// User queries
export async function getUserById(userId: string) {
  return db.query.users.findFirst({
    where: eq(users.id, userId),
  });
}

// Event queries
export async function getUserEvents(userId: string) {
  return db.query.events.findMany({
    where: eq(events.userId, userId),
    orderBy: orderBy(events.eventDate),
  });
}

export async function getUpcomingEvents(userId: string, days: number = 30) {
  const now = new Date();
  const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  return db.query.events.findMany({
    where: and(
      eq(events.userId, userId),
      gte(events.eventDate, now),
      lte(events.eventDate, futureDate)
    ),
    orderBy: orderBy(events.eventDate),
  });
}

export async function getEventById(eventId: string, userId: string) {
  return db.query.events.findFirst({
    where: and(eq(events.id, eventId), eq(events.userId, userId)),
  });
}

export async function getEventsForReminder() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);

  const endOfTomorrow = new Date(tomorrow);
  endOfTomorrow.setHours(23, 59, 59, 999);

  return db.query.events.findMany({
    where: and(
      gte(events.eventDate, tomorrow),
      lte(events.eventDate, endOfTomorrow),
      eq(events.reminderSent, false)
    ),
    with: {
      user: true,
    },
  });
}

// Mutations
export async function createEvent(
  userId: string,
  data: {
    title: string;
    description?: string;
    location?: string;
    eventDate: Date;
    eventUrl?: string;
    imageUrl?: string;
  }
) {
  const result = await db
    .insert(events)
    .values({
      userId,
      ...data,
    })
    .returning();

  return result[0];
}

export async function updateEvent(
  eventId: string,
  userId: string,
  data: Partial<{
    title: string;
    description: string;
    location: string;
    eventDate: Date;
    eventUrl: string;
    imageUrl: string;
    reminderSent: boolean;
  }>
) {
  const result = await db
    .update(events)
    .set({
      ...data,
      updatedAt: new Date(),
    })
    .where(and(eq(events.id, eventId), eq(events.userId, userId)))
    .returning();

  return result[0];
}

export async function deleteEvent(eventId: string, userId: string) {
  return db
    .delete(events)
    .where(and(eq(events.id, eventId), eq(events.userId, userId)))
    .returning();
}

export async function markReminderSent(eventId: string) {
  return db
    .update(events)
    .set({
      reminderSent: true,
      updatedAt: new Date(),
    })
    .where(eq(events.id, eventId))
    .returning();
}

import { NextRequest, NextResponse } from "next/server";
import { getEventsForReminder, markReminderSent } from "@/db/queries";
import { sendEmail, generateReminderEmail } from "@/lib/email";

// Verify cron secret for security
const CRON_SECRET = process.env.CRON_SECRET || "test-secret";

export async function GET(request: NextRequest) {
  // Verify the request has the correct secret
  const authHeader = request.headers.get("authorization");
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    // Get events that need reminders
    const events = await getEventsForReminder();

    if (events.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No events need reminders",
        sent: 0,
      });
    }

    let sent = 0;
    let errors = 0;

    // Send reminders
    for (const event of events) {
      try {
        const emailBody = generateReminderEmail(
          event.title,
          event.eventDate,
          event.location || undefined,
          event.eventUrl || undefined
        );

        await sendEmail(
          event.user.email,
          `Reminder: ${event.title} is tomorrow!`,
          emailBody
        );

        // Mark as sent
        await markReminderSent(event.id);
        sent++;
      } catch (error) {
        console.error(`Error sending reminder for event ${event.id}:`, error);
        errors++;
      }
    }

    return NextResponse.json({
      success: true,
      message: `Reminders processed: ${sent} sent, ${errors} failed`,
      sent,
      errors,
    });
  } catch (error) {
    console.error("Cron job error:", error);
    return NextResponse.json(
      {
        error: "Cron job failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}

// Allow POST for flexibility with cron services
export async function POST(request: NextRequest) {
  return GET(request);
}

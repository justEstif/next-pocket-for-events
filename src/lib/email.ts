import nodemailer from "nodemailer";

// Validate environment variables at module load time
function validateEmailConfig() {
  const required = [
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASSWORD",
  ];

  const missing = required.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required email environment variables: ${missing.join(", ")}`
    );
  }
}

// Validate on module load
if (process.env.NODE_ENV !== "test") {
  validateEmailConfig();
}

// Create reusable transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || "587", 10),
  secure: process.env.SMTP_PORT === "465", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASSWORD,
  },
});

const FROM_NAME = process.env.SMTP_FROM_NAME || "Pocket for Events";
const FROM_EMAIL = process.env.SMTP_FROM_EMAIL || process.env.SMTP_USER;

export async function sendEmail(
  to: string,
  subject: string,
  body: string
): Promise<{ success: boolean; message: string }> {
  try {
    const info = await transporter.sendMail({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to,
      subject,
      html: body,
    });

    console.log(`[EMAIL SENT] Message ID: ${info.messageId}, To: ${to}`);

    return {
      success: true,
      message: `Email sent successfully (ID: ${info.messageId})`,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`[EMAIL ERROR] Failed to send email to ${to}:`, errorMessage);

    return {
      success: false,
      message: `Failed to send email: ${errorMessage}`,
    };
  }
}

export function generateReminderEmail(
  eventTitle: string,
  eventDate: string,
  eventLocation?: string,
  eventUrl?: string
): string {
  const date = new Date(eventDate);
  const formattedDate = date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #f5f5f5; padding: 20px; border-radius: 5px; }
    .content { margin: 20px 0; }
    .footer { color: #999; font-size: 12px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Event Reminder! 🎉</h1>
    </div>

    <div class="content">
      <p>Hi!</p>

      <p>This is a reminder that your event is coming up tomorrow:</p>

      <h2>${eventTitle}</h2>

      <p><strong>Date & Time:</strong> ${formattedDate}</p>
      ${eventLocation ? `<p><strong>Location:</strong> ${eventLocation}</p>` : ""}

      ${
        eventUrl
          ? `<p><a href="${eventUrl}" style="color: #007bff; text-decoration: none;">View Event Details →</a></p>`
          : ""
      }

      <p>Don't be late! Mark your calendar.</p>
    </div>

    <div class="footer">
      <p>This is an automated reminder from Pocket for Events.</p>
    </div>
  </div>
</body>
</html>
  `;
}

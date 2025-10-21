import { betterFetch } from "@better-fetch/fetch";
import type { Session } from "@/lib/auth";
import { getUserEvents, createEvent } from "@/db/queries";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { data: session } = await betterFetch<Session>(
    "/api/auth/get-session",
    {
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    }
  );

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const events = await getUserEvents(session.user.id);
    return NextResponse.json(events);
  } catch (error) {
    console.error("Error fetching events:", error);
    return NextResponse.json(
      { error: "Failed to fetch events" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const { data: session } = await betterFetch<Session>(
    "/api/auth/get-session",
    {
      headers: {
        cookie: request.headers.get("cookie") || "",
      },
    }
  );

  if (!session?.user) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const {
      title,
      description,
      location,
      eventDate,
      eventUrl,
      imageUrl,
    } = body;

    const event = await createEvent(session.user.id, {
      title,
      description,
      location,
      eventDate: new Date(eventDate),
      eventUrl,
      imageUrl,
    });

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error creating event:", error);
    return NextResponse.json(
      { error: "Failed to create event" },
      { status: 500 }
    );
  }
}

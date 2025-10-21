import { betterFetch } from "@better-fetch/fetch";
import type { Session } from "@/lib/auth";
import { getEventById, updateEvent, deleteEvent } from "@/db/queries";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const event = await getEventById(params.id, session.user.id);

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error fetching event:", error);
    return NextResponse.json(
      { error: "Failed to fetch event" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    const event = await updateEvent(params.id, session.user.id, body);

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(event);
  } catch (error) {
    console.error("Error updating event:", error);
    return NextResponse.json(
      { error: "Failed to update event" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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
    await deleteEvent(params.id, session.user.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting event:", error);
    return NextResponse.json(
      { error: "Failed to delete event" },
      { status: 500 }
    );
  }
}

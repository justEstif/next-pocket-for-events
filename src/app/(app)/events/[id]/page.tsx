"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { EventForm, EventData } from "@/components/event-form";
import Link from "next/link";
import { Button } from "@/components/ui/button";

interface Event {
  id: string;
  title: string;
  description?: string;
  location?: string;
  eventDate: string;
  eventUrl?: string;
  imageUrl?: string;
}

export default function EventDetailPage() {
  const router = useRouter();
  const params = useParams();
  const eventId = params.id as string;

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchEvent();
  }, [eventId]);

  const fetchEvent = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/events/${eventId}`);
      if (!response.ok) throw new Error("Event not found");
      const data = await response.json();
      setEvent(data);
    } catch (err) {
      setError("Failed to load event");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (data: EventData) => {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/events/${eventId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          eventDate: new Date(data.eventDate).toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update event");
      }

      await fetchEvent();
      setIsEditing(false);
    } catch (err) {
      setError("Failed to update event. Please try again.");
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading event...</div>;
  }

  if (!event) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive mb-4">Event not found</p>
        <Link href="/">
          <Button>Back to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const initialData: EventData = {
    title: event.title,
    description: event.description || "",
    location: event.location || "",
    eventDate: new Date(event.eventDate).toISOString().slice(0, 16),
    eventUrl: event.eventUrl || "",
    imageUrl: event.imageUrl || "",
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <Link href="/">
          <Button variant="outline">← Back</Button>
        </Link>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)}>Edit Event</Button>
        )}
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 text-destructive rounded-lg">
          {error}
        </div>
      )}

      <div className="max-w-2xl">
        {isEditing ? (
          <EventForm
            onSubmit={handleSubmit}
            initialData={initialData}
            isLoading={isSubmitting}
          />
        ) : (
          <div className="space-y-4">
            {event.imageUrl && (
              <img
                src={event.imageUrl}
                alt={event.title}
                className="w-full h-96 object-cover rounded-lg"
              />
            )}
            <div className="space-y-2">
              <h1 className="text-3xl font-bold">{event.title}</h1>
              <p className="text-lg text-muted-foreground">
                {new Date(event.eventDate).toLocaleDateString("en-US", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
            {event.location && (
              <p className="text-base">📍 {event.location}</p>
            )}
            {event.description && (
              <div className="mt-6 p-4 bg-muted rounded-lg">
                <p className="whitespace-pre-wrap">{event.description}</p>
              </div>
            )}
            {event.eventUrl && (
              <div className="mt-4">
                <a
                  href={event.eventUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary hover:underline"
                >
                  View Event Details →
                </a>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

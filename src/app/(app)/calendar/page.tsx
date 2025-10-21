"use client";

import { useEffect, useState } from "react";
import { Calendar } from "@/components/calendar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface Event {
  id: string;
  title: string;
  description?: string;
  location?: string;
  eventDate: string;
  eventUrl?: string;
  imageUrl?: string;
}

export default function CalendarPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/events");
      if (!response.ok) throw new Error("Failed to fetch events");
      const data = await response.json();
      setEvents(data);
    } catch (err) {
      setError("Failed to load events");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const calendarEvents = events.map((event) => ({
    id: event.id,
    title: event.title,
    date: new Date(event.eventDate),
  }));

  const selectedDateEvents = selectedDate
    ? events.filter((event) => {
        const eventDate = new Date(event.eventDate);
        return (
          eventDate.toDateString() === selectedDate.toDateString()
        );
      })
    : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Event Calendar</h1>
        <p className="text-muted-foreground">
          View your events in a calendar view
        </p>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 text-destructive rounded-lg">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">Loading calendar...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Calendar
              events={calendarEvents}
              onDateClick={setSelectedDate}
            />
          </div>

          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>
                  {selectedDate
                    ? selectedDate.toLocaleDateString("en-US", {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })
                    : "Select a date"}
                </CardTitle>
                <CardDescription>
                  {selectedDateEvents.length} event
                  {selectedDateEvents.length !== 1 ? "s" : ""}
                </CardDescription>
              </CardHeader>
              {selectedDateEvents.length > 0 && (
                <CardContent className="space-y-4">
                  {selectedDateEvents.map((event) => (
                    <div
                      key={event.id}
                      className="p-3 bg-muted rounded-lg space-y-1"
                    >
                      <p className="font-semibold line-clamp-2">
                        {event.title}
                      </p>
                      {event.location && (
                        <p className="text-sm text-muted-foreground">
                          📍 {event.location}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {new Date(event.eventDate).toLocaleTimeString("en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      {event.description && (
                        <p className="text-sm text-muted-foreground line-clamp-2">
                          {event.description}
                        </p>
                      )}
                    </div>
                  ))}
                </CardContent>
              )}
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Upcoming</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {events
                    .filter((e) => new Date(e.eventDate) > new Date())
                    .slice(0, 5)
                    .map((event) => (
                      <div
                        key={event.id}
                        className="text-sm space-y-1"
                      >
                        <p className="font-medium line-clamp-1">
                          {event.title}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(event.eventDate).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}

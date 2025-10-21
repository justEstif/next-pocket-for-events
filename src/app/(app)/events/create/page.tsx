"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { EventForm, EventData } from "@/components/event-form";

export default function CreateEventPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (data: EventData) => {
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/events", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...data,
          eventDate: new Date(data.eventDate).toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create event");
      }

      router.push("/");
    } catch (err) {
      setError("Failed to create event. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <EventForm onSubmit={handleSubmit} isLoading={isLoading} error={error} />
    </div>
  );
}

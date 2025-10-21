"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface EventFormProps {
  onSubmit: (data: EventData) => Promise<void>;
  initialData?: EventData;
  isLoading?: boolean;
  error?: string;
}

export interface EventData {
  title: string;
  description?: string;
  location?: string;
  eventDate: string;
  eventUrl?: string;
  imageUrl?: string;
}

export function EventForm({
  onSubmit,
  initialData,
  isLoading = false,
  error,
}: EventFormProps) {
  const [formData, setFormData] = useState<EventData>(
    initialData || {
      title: "",
      description: "",
      location: "",
      eventDate: "",
      eventUrl: "",
      imageUrl: "",
    }
  );
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setUploadError("");

    try {
      const formDataToSend = new FormData();
      formDataToSend.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const { imageUrl } = await response.json();
      setFormData((prev) => ({
        ...prev,
        imageUrl,
      }));
    } catch (err) {
      setUploadError("Failed to upload image");
      console.error("Upload error:", err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{initialData ? "Edit Event" : "Create Event"}</CardTitle>
        <CardDescription>
          {initialData ? "Update your event details" : "Add a new event to track"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {(error || uploadError) && (
            <div className="p-3 bg-destructive/10 text-destructive rounded-md text-sm">
              {error || uploadError}
            </div>
          )}

          <div className="space-y-2">
            <label htmlFor="title" className="text-sm font-medium">
              Title *
            </label>
            <Input
              id="title"
              name="title"
              placeholder="Event title"
              value={formData.title}
              onChange={handleInputChange}
              required
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="description" className="text-sm font-medium">
              Description
            </label>
            <Textarea
              id="description"
              name="description"
              placeholder="Event details..."
              value={formData.description || ""}
              onChange={handleInputChange}
              rows={4}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label htmlFor="eventDate" className="text-sm font-medium">
                Date & Time *
              </label>
              <Input
                id="eventDate"
                name="eventDate"
                type="datetime-local"
                value={formData.eventDate}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="location" className="text-sm font-medium">
                Location
              </label>
              <Input
                id="location"
                name="location"
                placeholder="Event location"
                value={formData.location || ""}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="eventUrl" className="text-sm font-medium">
              Event URL
            </label>
            <Input
              id="eventUrl"
              name="eventUrl"
              type="url"
              placeholder="https://example.com"
              value={formData.eventUrl || ""}
              onChange={handleInputChange}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="image" className="text-sm font-medium">
              Event Image
            </label>
            <div className="flex gap-4">
              <Input
                id="image"
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
              />
              {uploading && <span className="text-sm text-muted-foreground">Uploading...</span>}
            </div>
            {formData.imageUrl && (
              <div className="mt-2">
                <img
                  src={formData.imageUrl}
                  alt="Event"
                  className="h-32 w-32 object-cover rounded-md"
                />
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={isLoading || uploading}>
              {isLoading ? "Saving..." : "Save Event"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

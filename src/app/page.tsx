"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function LandingPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    // If user is logged in, redirect to dashboard
    if (session && !isPending) {
      router.replace("/dashboard");
    }
  }, [session, isPending, router]);

  if (isPending) {
    return <div className="text-center py-12">Loading...</div>;
  }

  if (session) {
    return null; // Redirect in progress
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="bg-primary text-primary-foreground">
        <div className="container max-w-6xl mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Pocket for Events</h1>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex-1 container max-w-6xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-4xl font-bold">Never Miss an Event Again</h2>
            <p className="text-lg text-muted-foreground">
              Save events from Instagram, texts, emails, and everywhere else in one place.
              Get reminded, stay organized, never forget.
            </p>
            <div className="flex gap-4">
              <Link href="/signup">
                <Button size="lg">Get Started</Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">Sign In</Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">📝 Create Events</CardTitle>
                <CardDescription>
                  Add event details: title, date, location, and optional image
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🗓️ View Calendar</CardTitle>
                <CardDescription>
                  See all your events in a beautiful month view
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🔔 Get Reminders</CardTitle>
                <CardDescription>
                  Receive reminders 1 day before your events
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">🖼️ Store Flyers</CardTitle>
                <CardDescription>
                  Upload event images and screenshots for reference
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>

        {/* Features */}
        <section className="mt-20 space-y-8">
          <h2 className="text-3xl font-bold text-center">Features</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="text-xl font-semibold">Dashboard</h3>
                <p className="text-muted-foreground">
                  View your upcoming and past events at a glance
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="text-xl font-semibold">Calendar View</h3>
                <p className="text-muted-foreground">
                  Navigate months and click dates to see your events
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="text-xl font-semibold">Email Reminders</h3>
                <p className="text-muted-foreground">
                  Get notified the day before each event
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="text-xl font-semibold">Image Storage</h3>
                <p className="text-muted-foreground">
                  Upload and store event flyers and screenshots
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="text-xl font-semibold">Private & Secure</h3>
                <p className="text-muted-foreground">
                  Your events are private to your account
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="pt-6 space-y-4">
                <h3 className="text-xl font-semibold">Mobile Friendly</h3>
                <p className="text-muted-foreground">
                  Works great on phones and tablets
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* CTA */}
        <section className="mt-20 text-center space-y-6">
          <h2 className="text-3xl font-bold">Ready to get organized?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Sign up now and start tracking all your events in one place.
          </p>
          <Link href="/signup">
            <Button size="lg" className="px-8">
              Create Your Account
            </Button>
          </Link>
        </section>
      </section>

      {/* Footer */}
      <footer className="bg-muted py-8">
        <div className="container max-w-6xl mx-auto px-4 text-center text-muted-foreground text-sm">
          <p>Pocket for Events &copy; 2024. Never miss an event again.</p>
        </div>
      </footer>
    </div>
  );
}

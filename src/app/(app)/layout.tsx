"use client";

import { useRouter, usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useSession, signOut } from "@/lib/auth-client";
import { useEffect } from "react";
import Link from "next/link";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) {
      router.push("/login");
    }
  }, [session, isPending, router]);

  if (isPending || !session) {
    return <div>Loading...</div>;
  }

  const handleLogout = async () => {
    await signOut();
    router.push("/login");
  };

  const isActive = (href: string) => pathname === href;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-primary text-primary-foreground">
        <div className="container max-w-6xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-2xl font-bold">Pocket for Events</h1>
            <div className="flex items-center gap-4">
              <span className="text-sm">{session.user?.email}</span>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleLogout}
              >
                Sign Out
              </Button>
            </div>
          </div>
          <nav className="flex gap-4 text-sm">
            <Link href="/">
              <button
                className={`pb-2 ${
                  isActive("/")
                    ? "border-b-2 border-current"
                    : "hover:opacity-80"
                }`}
              >
                Dashboard
              </button>
            </Link>
            <Link href="/calendar">
              <button
                className={`pb-2 ${
                  isActive("/calendar")
                    ? "border-b-2 border-current"
                    : "hover:opacity-80"
                }`}
              >
                Calendar
              </button>
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1 container max-w-6xl mx-auto px-4 py-8">
        {children}
      </main>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useAuth } from "../lib/auth-context";

export function ProtectedPage({ children }: { children: React.ReactNode }) {
  const { accessToken } = useAuth();

  if (!accessToken) {
    return (
      <div className="card">
        <h3>Nicht eingeloggt</h3>
        <p>Bitte zuerst anmelden.</p>
        <Link href="/login">Zum Login</Link>
      </div>
    );
  }

  return <>{children}</>;
}

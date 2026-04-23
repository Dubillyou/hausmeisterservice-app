"use client";

import { ProtectedPage } from "../components/protected-page";
import { useAuth } from "../lib/auth-context";

export default function DashboardHomePage() {
  const { user, logout } = useAuth();
  return (
    <ProtectedPage>
      <div>
        <h2>Dashboard Home</h2>
        <p>Angemeldet als {user?.sub}</p>
        <button onClick={() => void logout()}>Logout</button>
        <div className="card-grid">
          <div className="card">Objektakte Verwaltung</div>
          <div className="card">Benutzer- und Personenlogik</div>
          <div className="card">Objektmodule pro Objekt</div>
          <div className="card">Auditierbare Kernaktionen</div>
        </div>
      </div>
    </ProtectedPage>
  );
}

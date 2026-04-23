"use client";

import { useEffect, useState } from "react";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../lib/auth-context";
import { apiRequest } from "../../lib/api";

type PersonRow = {
  id: string;
  displayName: string;
  kind: string;
  email?: string | null;
};

export default function PersonsPage() {
  const { accessToken } = useAuth();
  const [persons, setPersons] = useState<PersonRow[]>([]);

  useEffect(() => {
    if (!accessToken) return;
    void apiRequest<PersonRow[]>("/persons", accessToken).then(setPersons);
  }, [accessToken]);

  return (
    <ProtectedPage>
      <div>
        <h2>Personenliste</h2>
        <div className="card">
          {persons.map((person) => (
            <p key={person.id}>{person.displayName} - {person.kind} {person.email ? `- ${person.email}` : ""}</p>
          ))}
        </div>
      </div>
    </ProtectedPage>
  );
}

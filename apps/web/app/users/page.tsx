"use client";

import { useEffect, useState } from "react";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../lib/auth-context";
import { apiRequest } from "../../lib/api";

type UserRow = {
  id: string;
  email: string;
  status: string;
  person?: { displayName: string } | null;
};

export default function UsersPage() {
  const { accessToken } = useAuth();
  const [users, setUsers] = useState<UserRow[]>([]);

  useEffect(() => {
    if (!accessToken) return;
    void apiRequest<UserRow[]>("/users", accessToken).then(setUsers);
  }, [accessToken]);

  return (
    <ProtectedPage>
      <div>
        <h2>Benutzerliste</h2>
        <div className="card">
          {users.map((user) => (
            <p key={user.id}>{user.email} - {user.status} {user.person ? `- ${user.person.displayName}` : ""}</p>
          ))}
        </div>
      </div>
    </ProtectedPage>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../lib/auth-context";
import { apiRequest } from "../../lib/api";

type ObjectRow = {
  id: string;
  objectNumber: string;
  name: string;
  address: string;
  type: string;
  status: string;
};

export default function ObjectsPage() {
  const { accessToken } = useAuth();
  const [objects, setObjects] = useState<ObjectRow[]>([]);

  useEffect(() => {
    if (!accessToken) return;
    void apiRequest<ObjectRow[]>("/objects", accessToken).then(setObjects);
  }, [accessToken]);

  return (
    <ProtectedPage>
      <div>
        <h2>Objektliste</h2>
        <div className="card">
          <table style={{ width: "100%" }}>
            <thead>
              <tr>
                <th>Objekt</th>
                <th>Adresse</th>
                <th>Typ</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {objects.map((object) => (
                <tr key={object.id}>
                  <td>
                    <Link href={`/objects/${object.id}`}>{object.objectNumber} {object.name}</Link>
                  </td>
                  <td>{object.address}</td>
                  <td>{object.type}</td>
                  <td>{object.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </ProtectedPage>
  );
}

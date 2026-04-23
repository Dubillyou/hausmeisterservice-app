"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { ProtectedPage } from "../../../components/protected-page";
import { useAuth } from "../../../lib/auth-context";
import { apiRequest } from "../../../lib/api";

type ObjectDetail = {
  id: string;
  objectNumber: string;
  name: string;
  address: string;
  type: string;
  status: string;
  notes?: string | null;
  assignments: Array<{ id: string; roleType: string; person?: { displayName: string } | null }>;
  modules: Array<{ id: string; moduleType: string; enabled: boolean }>;
  taskInstances: Array<{ id: string; taskNumber: string; title: string; status: string }>;
};

export default function ObjectDetailPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const { accessToken } = useAuth();
  const [data, setData] = useState<ObjectDetail | null>(null);

  useEffect(() => {
    if (!accessToken || !id) return;
    void apiRequest<ObjectDetail>(`/objects/${id}`, accessToken).then(setData);
  }, [accessToken, id]);

  return (
    <ProtectedPage>
      <div>
        <h2>Objektdetail</h2>
        {data ? (
          <div className="card-grid">
            <div className="card">
              <h3>{data.objectNumber} {data.name}</h3>
              <p>{data.address}</p>
              <p>{data.type}</p>
              <p>Status: {data.status}</p>
              <p>{data.notes}</p>
            </div>
            <div className="card">
              <h3>Zuweisungen</h3>
              {data.assignments.map((assignment) => (
                <p key={assignment.id}>{assignment.roleType}: {assignment.person?.displayName ?? "ohne Person"}</p>
              ))}
            </div>
            <div className="card">
              <h3>Aktive Module</h3>
              {data.modules.map((module) => (
                <p key={module.id}>{module.moduleType}: {module.enabled ? "aktiv" : "inaktiv"}</p>
              ))}
            </div>
            <div className="card">
              <h3>Letzte Tickets</h3>
              {data.taskInstances.slice(0, 5).map((task) => (
                <p key={task.id}>{task.taskNumber}: {task.title} ({task.status})</p>
              ))}
              {!data.taskInstances.length ? <p>Keine Tickets vorhanden.</p> : null}
            </div>
          </div>
        ) : <p>Lade Objekt...</p>}
      </div>
    </ProtectedPage>
  );
}

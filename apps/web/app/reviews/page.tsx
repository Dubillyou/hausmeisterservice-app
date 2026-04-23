"use client";

import { useEffect, useState } from "react";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../lib/auth-context";
import { apiRequest } from "../../lib/api";

type ReviewQueueItem = {
  id: string;
  comment?: string | null;
  submittedAt: string;
  submissionType: string;
  taskInstance: {
    id: string;
    taskNumber: string;
    title: string;
    status: string;
    object: {
      name: string;
      objectNumber: string;
    };
    evidence: Array<{ id: string; evidenceType: string; photoKind?: string | null }>;
  };
};

export default function ReviewsPage() {
  const { accessToken } = useAuth();
  const [items, setItems] = useState<ReviewQueueItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [rejectComments, setRejectComments] = useState<Record<string, string>>({});

  async function loadQueue() {
    if (!accessToken) return;
    try {
      const data = await apiRequest<ReviewQueueItem[]>("/reviews/queue", accessToken);
      setItems(data);
      setError(null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Review Queue konnte nicht geladen werden.");
    }
  }

  useEffect(() => {
    void loadQueue();
  }, [accessToken]);

  async function approve(submissionId: string) {
    if (!accessToken) return;
    await apiRequest(`/reviews/submissions/${submissionId}/approve`, accessToken, {
      method: "POST",
      body: JSON.stringify({ comment: "Freigegeben durch Verwaltung" }),
    });
    await loadQueue();
  }

  async function reject(submissionId: string) {
    if (!accessToken) return;
    const comment = rejectComments[submissionId]?.trim() || "Nachweise unvollstaendig. Bitte nacharbeiten.";
    await apiRequest(`/reviews/submissions/${submissionId}/reject`, accessToken, {
      method: "POST",
      body: JSON.stringify({ comment }),
    });
    await loadQueue();
  }

  return (
    <ProtectedPage>
      <div>
        <h2>Pruefqueue</h2>
        <p>Eingereichte objektbezogene Tickets zur Freigabe oder Rueckweisung.</p>
        {error ? <p>{error}</p> : null}
        <div className="card-grid">
          {items.map((item) => (
            <div className="card" key={item.id}>
              <h3>{item.taskInstance.taskNumber} - {item.taskInstance.title}</h3>
              <p>Objekt: {item.taskInstance.object.objectNumber} {item.taskInstance.object.name}</p>
              <p>Status: {item.taskInstance.status}</p>
              <p>Einreichung: {item.submissionType}</p>
              <p>Belege: {item.taskInstance.evidence.length}</p>
              <p>Eingereicht am: {new Date(item.submittedAt).toLocaleString("de-DE")}</p>
              <textarea
                placeholder="Kommentar fuer Ablehnung"
                value={rejectComments[item.id] ?? ""}
                onChange={(event) =>
                  setRejectComments((current) => ({ ...current, [item.id]: event.target.value }))
                }
                style={{ width: "100%", minHeight: 96 }}
              />
              <div style={{ display: "flex", gap: 12 }}>
                <button type="button" onClick={() => void approve(item.id)}>
                  Freigeben
                </button>
                <button type="button" onClick={() => void reject(item.id)}>
                  Zurueckweisen
                </button>
              </div>
            </div>
          ))}
        </div>
        {!items.length && !error ? <p>Keine offenen Reviews vorhanden.</p> : null}
      </div>
    </ProtectedPage>
  );
}

"use client";

import { useEffect, useState } from "react";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../lib/auth-context";
import { apiRequest } from "../../lib/api";

type ObjectSummary = {
  id: string;
  objectNumber: string;
  name: string;
};

type DataRoomResponse = {
  object: ObjectSummary;
  counts: {
    total: number;
    protocols: number;
    documents: number;
    evidences: number;
    pdfExports: number;
  };
  entries: Array<{
    id: string;
    entryType: string;
    category: string;
    title: string;
    createdAt: string;
    taskNumber?: string | null;
    status: string;
    downloadUrl?: string | null;
  }>;
};

const categories = ["all", "protocol", "document", "evidence", "pdf"];

export default function DataRoomPage() {
  const { accessToken } = useAuth();
  const [objects, setObjects] = useState<ObjectSummary[]>([]);
  const [selectedObjectId, setSelectedObjectId] = useState<string>("");
  const [category, setCategory] = useState("all");
  const [archive, setArchive] = useState<DataRoomResponse | null>(null);

  useEffect(() => {
    if (!accessToken) return;
    void apiRequest<ObjectSummary[]>("/objects", accessToken).then((data) => {
      setObjects(data);
      if (data[0] && !selectedObjectId) {
        setSelectedObjectId(data[0].id);
      }
    });
  }, [accessToken, selectedObjectId]);

  useEffect(() => {
    if (!accessToken || !selectedObjectId) return;
    const suffix = category === "all" ? "" : `?category=${category}`;
    void apiRequest<DataRoomResponse>(`/data-room/objects/${selectedObjectId}${suffix}`, accessToken).then(setArchive);
  }, [accessToken, selectedObjectId, category]);

  return (
    <ProtectedPage>
      <div>
        <h2>Datenraum</h2>
        <p>Objektbezogenes Archiv fuer Protokolle, Nachweise, PDFs und Dokumente.</p>
        <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
          <label>
            Objekt{" "}
            <select value={selectedObjectId} onChange={(event) => setSelectedObjectId(event.target.value)}>
              {objects.map((objectItem) => (
                <option key={objectItem.id} value={objectItem.id}>
                  {objectItem.objectNumber} {objectItem.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Kategorie{" "}
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
        </div>

        {archive ? (
          <>
            <div className="card-grid">
              <div className="card">
                <h3>{archive.object.objectNumber} {archive.object.name}</h3>
                <p>Eintraege: {archive.counts.total}</p>
                <p>Protokolle: {archive.counts.protocols}</p>
                <p>Dokumente: {archive.counts.documents}</p>
                <p>Nachweise: {archive.counts.evidences}</p>
                <p>PDFs: {archive.counts.pdfExports}</p>
              </div>
            </div>

            <div className="card-grid" style={{ marginTop: 16 }}>
              {archive.entries.map((entry) => (
                <div className="card" key={`${entry.entryType}-${entry.id}`}>
                  <h3>{entry.title}</h3>
                  <p>Typ: {entry.entryType}</p>
                  <p>Kategorie: {entry.category}</p>
                  <p>Status: {entry.status}</p>
                  <p>Ticket: {entry.taskNumber ?? "-"}</p>
                  <p>Erstellt: {new Date(entry.createdAt).toLocaleString("de-DE")}</p>
                  {entry.downloadUrl ? (
                    <a href={entry.downloadUrl} target="_blank" rel="noreferrer">
                      Datei oeffnen
                    </a>
                  ) : (
                    <p>Kein direkter Download</p>
                  )}
                </div>
              ))}
            </div>
          </>
        ) : (
          <p>Lade Archiv...</p>
        )}
      </div>
    </ProtectedPage>
  );
}

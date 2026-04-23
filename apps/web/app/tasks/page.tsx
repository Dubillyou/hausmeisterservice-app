"use client";

import { useEffect, useState } from "react";
import { ProtectedPage } from "../../components/protected-page";
import { useAuth } from "../../lib/auth-context";
import { apiRequest } from "../../lib/api";

type TaskRow = {
  id: string;
  taskNumber: string;
  title: string;
  status: string;
  dueAt?: string | null;
  requiresReview: boolean;
  object: {
    objectNumber: string;
    name: string;
  };
  submissions: Array<{
    id: string;
    reviewStatus: string;
    submissionType: string;
  }>;
};

const statusOptions = [
  "all",
  "planned",
  "open",
  "in_progress",
  "evidence_incomplete",
  "submitted_for_review",
  "completed",
  "rejected",
  "overdue",
  "cancelled",
];

export default function TasksPage() {
  const { accessToken } = useAuth();
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    if (!accessToken) return;
    const suffix = statusFilter === "all" ? "" : `?status=${statusFilter}`;
    void apiRequest<TaskRow[]>(`/tasks${suffix}`, accessToken).then(setTasks);
  }, [accessToken, statusFilter]);

  return (
    <ProtectedPage>
      <div>
        <h2>Aufgaben</h2>
        <p>Objektzentrierte Task Instances inklusive Submission- und Review-Status.</p>
        <label>
          Statusfilter{" "}
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            {statusOptions.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <div className="card-grid" style={{ marginTop: 16 }}>
          {tasks.map((task) => (
            <div className="card" key={task.id}>
              <h3>{task.taskNumber} - {task.title}</h3>
              <p>Objekt: {task.object.objectNumber} {task.object.name}</p>
              <p>Status: {task.status}</p>
              <p>Reviewpflicht: {task.requiresReview ? "ja" : "nein"}</p>
              <p>Faellig: {task.dueAt ? new Date(task.dueAt).toLocaleString("de-DE") : "offen"}</p>
              <p>
                Letzte Einreichung:{" "}
                {task.submissions[0]
                  ? `${task.submissions[0].submissionType} / ${task.submissions[0].reviewStatus}`
                  : "noch keine"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </ProtectedPage>
  );
}

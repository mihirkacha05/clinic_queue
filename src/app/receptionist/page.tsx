"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";

type QueueEntry = {
  id: number;
  tokenNumber: number;
  status: string;
  queueDate: string;
  appointmentId: number;
  appointment?: {
    patient?: {
      name: string;
      phone: string;
    }
  }
};

export default function ReceptionistDashboard() {
  const [queue, setQueue] = useState<QueueEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadQueue = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchApi(`/queue?date=${date}`);
      setQueue(data);
    } catch (err: any) {
      setError(err.message || "Failed to load queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, [date]);

  const updateStatus = async (id: number, newStatus: string) => {
    try {
      setUpdatingId(id);
      await fetchApi(`/queue/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus })
      });
      loadQueue();
    } catch (err: any) {
      alert(err.message || "Failed to update status");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Queue Management</h2>

        <div className="d-flex align-items-center gap-3">
          <div>
            <input
              type="date"
              className="form-control"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <button className="btn btn-secondary btn-sm" onClick={loadQueue}>Refresh</button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm">
        <div className="card-body p-0">
          {loading ? (
            <div className="p-4 text-center text-muted">Loading queue for {date}...</div>
          ) : queue.length === 0 ? (
            <div className="p-4 text-center text-muted">No appointments found for {date}.</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Token</th>
                    <th>Patient Detail</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th className="text-end">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map(entry => {
                    const statusClass =
                      entry.status === 'waiting' ? 'bg-secondary' :
                        entry.status === 'in_progress' || entry.status === 'in-progress' ? 'bg-primary' :
                          entry.status === 'done' ? 'bg-success' : 'bg-dark';

                    const isUpdating = updatingId === entry.id;

                    return (
                      <tr key={entry.id} className="align-middle">
                        <td>
                          <span className="fs-5 fw-bold">#{entry.tokenNumber}</span>
                        </td>
                        <td>
                          <strong>{entry.appointment?.patient?.name || `Patient #${entry.appointmentId}`}</strong>
                          <br />
                          <small className="text-muted">{entry.appointment?.patient?.phone}</small>
                        </td>
                        <td>{new Date(entry.queueDate).toLocaleDateString()}</td>
                        <td>
                          <span className={`badge ${statusClass}`}>
                            {entry.status.replace("-", " ").toUpperCase()}
                          </span>
                        </td>
                        <td className="text-end">
                          {entry.status === "waiting" && (
                            <div className="btn-group btn-group-sm">
                              <button
                                className="btn btn-outline-primary"
                                onClick={() => updateStatus(entry.id, "in-progress")}
                                disabled={isUpdating}
                              >
                                Call Patient
                              </button>
                              <button
                                className="btn btn-outline-secondary"
                                onClick={() => updateStatus(entry.id, "skipped")}
                                disabled={isUpdating}
                              >
                                Skip
                              </button>
                            </div>
                          )}

                          {(entry.status === "in_progress" || entry.status === "in-progress") && (
                            <button
                              className="btn btn-sm btn-success"
                              onClick={() => updateStatus(entry.id, "done")}
                              disabled={isUpdating}
                            >
                              Mark Done
                            </button>
                          )}

                          {(entry.status === "done" || entry.status === "skipped") && (
                            <span className="text-muted small">No actions</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import BookAppointmentModal from "@/components/BookAppointmentModal";
import Link from "next/link";

type Appointment = {
  id: number;
  appointmentDate: string;
  timeSlot: string;
  status: string;
  queueEntry?: {
    tokenNumber: number;
    status: string;
  };
};

export default function PatientDashboard() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showBookModal, setShowBookModal] = useState(false);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await fetchApi("/appointments/my");
      // Sort by date descending
      const sorted = (data || []).sort((a: any, b: any) => 
        new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime()
      );
      setAppointments(sorted);
    } catch (err: any) {
      setError(err.message || "Failed to load appointments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAppointments();
  }, []);

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>My Appointments</h2>
        <div className="d-flex gap-2">
          <button className="btn btn-outline-secondary btn-sm" onClick={loadAppointments}>Refresh</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBookModal(true)}>
            + Book New Appointment
          </button>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card shadow-sm mb-4">
        <div className="card-body p-0">
          {appointments.length === 0 ? (
             <div className="p-4 text-center text-muted">No appointments found. Book one to get started!</div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover mb-0">
                 <thead className="table-light">
                   <tr>
                     <th>Date</th>
                     <th>Time</th>
                     <th>Booking Status</th>
                     <th>Queue Token</th>
                     <th>Queue Status</th>
                     <th>Actions</th>
                   </tr>
                 </thead>
                 <tbody>
                   {appointments.map(apt => (
                     <tr key={apt.id}>
                       <td><strong>{new Date(apt.appointmentDate).toLocaleDateString()}</strong></td>
                       <td>{apt.timeSlot}</td>
                       <td>
                          <span className={`badge ${
                            apt.status === 'scheduled' || apt.status === 'queued' ? 'bg-info' : 
                            apt.status === 'done' ? 'bg-success' : 
                            apt.status === 'cancelled' ? 'bg-danger' : 'bg-primary'
                          }`}>
                            {apt.status.toUpperCase()}
                          </span>
                       </td>
                       <td>
                          {apt.queueEntry?.tokenNumber ? (
                            <span className="badge bg-dark">#{apt.queueEntry.tokenNumber}</span>
                          ) : <span className="text-muted">-</span>}
                       </td>
                       <td>
                          {apt.queueEntry?.status ? (
                            <span className="badge bg-secondary">{apt.queueEntry.status.replace("_", " ").toUpperCase()}</span>
                          ) : <span className="text-muted">-</span>}
                       </td>
                       <td>
                          <Link href={`/appointments/${apt.id}`} className="btn btn-sm btn-outline-primary">
                            Details
                          </Link>
                       </td>
                     </tr>
                   ))}
                 </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
      
      <BookAppointmentModal 
        show={showBookModal} 
        onHide={() => setShowBookModal(false)}
        onSuccess={loadAppointments}
      />
    </div>
  );
}

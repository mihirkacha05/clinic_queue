"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";
import PrescriptionModal from "@/components/PrescriptionModal";
import ReportModal from "@/components/ReportModal";

type QueueItem = {
  id: number;
  tokenNumber: number;
  status: string;
  patientName: string;
  patientId: number;
  appointmentId: number;
};

export default function DoctorDashboard() {
  const [queue, setQueue] = useState<QueueItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal State
  const [selectedPatient, setSelectedPatient] = useState<QueueItem | null>(null);
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const loadQueue = async () => {
    try {
      setLoading(true);
      const data = await fetchApi("/doctor/queue");
      setQueue(data);
    } catch (err: any) {
      setError(err.message || "Failed to load queue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, []);

  const openPrescriptionModal = (item: QueueItem) => {
    setSelectedPatient(item);
    setShowPrescriptionModal(true);
  };

  const openReportModal = (item: QueueItem) => {
    setSelectedPatient(item);
    setShowReportModal(true);
  };

  if (loading) return <div>Loading queue...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Today's Queue</h2>
        <button className="btn btn-secondary btn-sm" onClick={loadQueue}>Refresh</button>
      </div>

      {queue.length === 0 ? (
        <div className="alert alert-info">No patients in the queue today.</div>
      ) : (
        <div className="row">
          {queue.map((item) => (
            <div key={item.id} className="col-md-6 col-lg-4 mb-3">
              <div className={`card ${item.status === 'done' ? 'border-success' : ''}`}>
                <div className="card-header d-flex justify-content-between">
                  <strong>Token: {item.tokenNumber}</strong>
                  <span className={`badge ${
                    item.status === 'waiting' ? 'bg-secondary' : 
                    item.status === 'in-progress' ? 'bg-primary' : 
                    item.status === 'done' ? 'bg-success' : 'bg-dark'
                  }`}>
                    {item.status.replace("-", " ").toUpperCase()}
                  </span>
                </div>
                <div className="card-body">
                  <h5 className="card-title">{item.patientName}</h5>
                  <p className="card-text text-muted mb-3">
                     Patient ID: {item.patientId} <br/>
                     Appt ID: {item.appointmentId}
                  </p>
                  
                  <div className="d-flex gap-2">
                    <button 
                      className="btn btn-outline-primary btn-sm flex-fill"
                      onClick={() => openPrescriptionModal(item)}
                    >
                       Add Prescription
                    </button>
                    <button 
                      className="btn btn-outline-info btn-sm flex-fill"
                      onClick={() => openReportModal(item)}
                    >
                       Add Report
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedPatient && (
        <>
          <PrescriptionModal 
             show={showPrescriptionModal} 
             onHide={() => setShowPrescriptionModal(false)}
             appointmentId={selectedPatient.appointmentId}
             patientName={selectedPatient.patientName}
          />
          <ReportModal 
             show={showReportModal} 
             onHide={() => setShowReportModal(false)}
             appointmentId={selectedPatient.appointmentId}
             patientName={selectedPatient.patientName}
          />
        </>
      )}
    </div>
  );
}

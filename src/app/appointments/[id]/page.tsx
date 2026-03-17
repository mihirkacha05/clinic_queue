"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import Navbar from "@/components/Navbar";

export default function AppointmentDetails() {
  const { id } = useParams();
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadDetails = async () => {
      try {
        setLoading(true);
        const result = await fetchApi(`/appointments/${id}`);
        setData(result);
      } catch (err: any) {
        setError(err.message || "Failed to load appointment details");
      } finally {
        setLoading(false);
      }
    };
    if (id) loadDetails();
  }, [id]);

  if (loading) return (
    <div>
      <Navbar />
      <div className="container mt-5 text-center">Loading details...</div>
    </div>
  );

  if (error) return (
    <div>
      <Navbar />
      <div className="container mt-5">
        <div className="alert alert-danger">{error}</div>
        <button className="btn btn-outline-secondary" onClick={() => router.back()}>Go Back</button>
      </div>
    </div>
  );

  const { prescription, report, ...appointment } = data;

  return (
    <div>
      <Navbar />
      <main className="container mt-4 mb-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2>Appointment Details</h2>
          <button className="btn btn-outline-secondary btn-sm" onClick={() => router.back()}>
            &larr; Back to Dashboard
          </button>
        </div>

        <div className="row">
          <div className="col-lg-4 mb-4">
            <div className="card shadow-sm h-100 border-primary">
              <div className="card-header bg-primary text-white fw-bold">
                Overview
              </div>
              <div className="card-body">
                <p><strong>Date:</strong> {new Date(appointment.appointmentDate).toLocaleDateString()}</p>
                <p><strong>Time Slot:</strong> {appointment.timeSlot}</p>
                <p><strong>Status:</strong> <span className="badge bg-secondary">{appointment.status.toUpperCase()}</span></p>
                {appointment.queueEntry && (
                  <div className="mt-3 p-3 bg-light rounded text-center">
                    <div className="text-muted small">Queue Token</div>
                    <h3 className="mb-0 text-dark">#{appointment.queueEntry.tokenNumber}</h3>
                    <div className="badge bg-info mt-2">{appointment.queueEntry.status.replace("_", " ").toUpperCase()}</div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="col-lg-8">
            <div className="card shadow-sm mb-4">
              <div className="card-header fw-bold bg-light">
                Prescription
              </div>
              <div className="card-body">
                {!prescription ? (
                  <div className="text-muted text-center py-3">No prescription available yet.</div>
                ) : (
                  <>
                    <div className="table-responsive">
                      <table className="table table-bordered table-sm">
                        <thead className="table-light">
                          <tr>
                            <th>Medicine Name</th>
                            <th>Dosage</th>
                            <th>Duration</th>
                          </tr>
                        </thead>
                        <tbody>
                          {prescription.medicines.map((med: any, i: number) => (
                            <tr key={i}>
                              <td>{med.name}</td>
                              <td>{med.dosage}</td>
                              <td>{med.duration}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {prescription.notes && (
                      <div className="mt-3 p-3 bg-light bg-opacity-50 rounded">
                        <strong>Doctor's Notes:</strong> <br />
                        {prescription.notes}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            <div className="card shadow-sm">
              <div className="card-header fw-bold bg-light">
                Medical Report
              </div>
              <div className="card-body">
                {!report ? (
                  <div className="text-muted text-center py-3">No medical report available yet.</div>
                ) : (
                  <>
                    <h5 className="text-primary mb-3">Diagnosis: {report.diagnosis}</h5>
                    
                    {report.testRecommended && (
                      <div className="mb-3">
                        <span className="fw-bold">Recommended Tests: </span>
                        <span>{report.testRecommended}</span>
                      </div>
                    )}
                    
                    {report.remarks && (
                       <div className="p-3 bg-light rounded">
                         <strong>Remarks:</strong> <br />
                         {report.remarks}
                       </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

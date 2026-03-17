import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { fetchApi } from "@/lib/api";

export default function ReportModal({ 
  show, 
  onHide, 
  appointmentId,
  patientName 
}: { 
  show: boolean; 
  onHide: () => void; 
  appointmentId: number;
  patientName: string;
}) {
  const [diagnosis, setDiagnosis] = useState("");
  const [testRecommended, setTestRecommended] = useState("");
  const [remarks, setRemarks] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await fetchApi(`/reports/${appointmentId}`, {
        method: "POST",
        body: JSON.stringify({ diagnosis, testRecommended, remarks })
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onHide();
        setDiagnosis("");
        setTestRecommended("");
        setRemarks("");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to add report");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>Add Medical Report for {patientName}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {success ? (
          <div className="alert alert-success">Report added successfully!</div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger">{error}</div>}
            
            <Form.Group className="mb-3">
              <Form.Label>Diagnosis</Form.Label>
              <Form.Control 
                type="text"
                value={diagnosis} 
                onChange={(e) => setDiagnosis(e.target.value)}
                placeholder="e.g. Viral Fever"
                required
              />
            </Form.Group>

            <Form.Group className="mb-3">
              <Form.Label>Recommended Tests <i>(Optional)</i></Form.Label>
              <Form.Control 
                type="text"
                value={testRecommended} 
                onChange={(e) => setTestRecommended(e.target.value)}
                placeholder="e.g. Complete Blood Count"
              />
            </Form.Group>

            <Form.Group className="mb-4">
              <Form.Label>Remarks</Form.Label>
              <Form.Control 
                as="textarea"
                rows={3}
                value={remarks} 
                onChange={(e) => setRemarks(e.target.value)}
                placeholder="e.g. Rest for 3 days and drink plenty of fluids"
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={onHide}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save Report"}
              </Button>
            </div>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  );
}

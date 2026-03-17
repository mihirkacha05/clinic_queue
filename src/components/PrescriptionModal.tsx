import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { fetchApi } from "@/lib/api";

type Medicine = {
  name: string;
  dosage: string;
  duration: string;
};

export default function PrescriptionModal({ 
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
  const [medicines, setMedicines] = useState<Medicine[]>([{ name: "", dosage: "", duration: "" }]);
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleAddMedicine = () => {
    setMedicines([...medicines, { name: "", dosage: "", duration: "" }]);
  };

  const handleRemoveMedicine = (index: number) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleMedicineChange = (index: number, field: keyof Medicine, value: string) => {
    const newMedicines = [...medicines];
    newMedicines[index][field] = value;
    setMedicines(newMedicines);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    
    // Filter out empty medicines
    const validMedicines = medicines.filter(m => m.name.trim() !== "" && m.dosage.trim() !== "" && m.duration.trim() !== "");
    
    if (validMedicines.length === 0) {
      setError("Please add at least one valid medicine.");
      setSubmitting(false);
      return;
    }

    try {
      await fetchApi(`/prescriptions/${appointmentId}`, {
        method: "POST",
        body: JSON.stringify({ medicines: validMedicines, notes })
      });
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onHide();
        setMedicines([{ name: "", dosage: "", duration: "" }]);
        setNotes("");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Failed to add prescription");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal show={show} onHide={onHide} size="lg">
      <Modal.Header closeButton>
        <Modal.Title>Add Prescription for {patientName}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {success ? (
          <div className="alert alert-success">Prescription added successfully!</div>
        ) : (
          <Form onSubmit={handleSubmit}>
            {error && <div className="alert alert-danger">{error}</div>}
            
            <div className="mb-3 d-flex justify-content-between align-items-center">
              <h5>Medicines</h5>
              <Button variant="outline-secondary" size="sm" onClick={handleAddMedicine}>
                + Add Medicine
              </Button>
            </div>
            
            {medicines.map((med, index) => (
              <div key={index} className="row mb-3 align-items-end">
                <div className="col-md-4">
                  <Form.Group>
                    <Form.Label className="small bg-white">Medicine Name</Form.Label>
                    <Form.Control 
                      value={med.name} 
                      onChange={(e) => handleMedicineChange(index, "name", e.target.value)}
                      placeholder="e.g. Paracetamol"
                      required
                    />
                  </Form.Group>
                </div>
                <div className="col-md-3">
                  <Form.Group>
                    <Form.Label className="small bg-white">Dosage</Form.Label>
                    <Form.Control 
                      value={med.dosage} 
                      onChange={(e) => handleMedicineChange(index, "dosage", e.target.value)}
                      placeholder="e.g. 500mg bd"
                      required
                    />
                  </Form.Group>
                </div>
                <div className="col-md-3">
                  <Form.Group>
                    <Form.Label className="small bg-white">Duration</Form.Label>
                    <Form.Control 
                      value={med.duration} 
                      onChange={(e) => handleMedicineChange(index, "duration", e.target.value)}
                      placeholder="e.g. 5 days"
                      required
                    />
                  </Form.Group>
                </div>
                <div className="col-md-2">
                  <Button 
                    variant="outline-danger" 
                    onClick={() => handleRemoveMedicine(index)}
                    disabled={medicines.length === 1}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}

            <Form.Group className="mb-4 mt-4">
              <Form.Label>Additional Notes</Form.Label>
              <Form.Control 
                as="textarea" 
                rows={3} 
                value={notes} 
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. After food"
              />
            </Form.Group>

            <div className="d-flex justify-content-end">
              <Button variant="secondary" className="me-2" onClick={onHide}>Cancel</Button>
              <Button variant="primary" type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save Prescription"}
              </Button>
            </div>
          </Form>
        )}
      </Modal.Body>
    </Modal>
  );
}

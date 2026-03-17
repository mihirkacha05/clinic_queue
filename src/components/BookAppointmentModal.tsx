"use client";

import { useState } from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { fetchApi } from "@/lib/api";


const TIME_SLOTS = [
  "09:00-09:15", "09:15-09:30", "09:30-09:45", "09:45-10:00",
  "10:00-10:15", "10:15-10:30", "10:30-10:45", "10:45-11:00",
  "11:00-11:15", "11:15-11:30", "11:30-11:45", "11:45-12:00",
  // Lunch 
  "13:00-13:15", "13:15-13:30", "13:30-13:45", "13:45-14:00",
  "14:00-14:15", "14:15-14:30", "14:30-14:45", "14:45-15:00",
  "15:00-15:15", "15:15-15:30", "15:30-15:45", "15:45-16:00",
  "16:00-16:15", "16:15-16:30", "16:30-16:45", "16:45-17:00",
];

export default function BookAppointmentModal({
  show,
  onHide,
  onSuccess
}: {
  show: boolean;
  onHide: () => void;
  onSuccess: () => void;
}) {
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      await fetchApi("/appointments", {
        method: "POST",
        body: JSON.stringify({
          appointmentDate: date,
          timeSlot: timeSlot
        })
      });
      
     
      setDate("");
      setTimeSlot("");
      onSuccess();
      onHide();
    } catch (err: any) {
      setError(err.message || "Failed to book appointment. Slot might be unavailable.");
    } finally {
      setSubmitting(false);
    }
  };


  const today = new Date().toISOString().split("T")[0];

  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>Book New Appointment</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form onSubmit={handleSubmit}>
          {error && <div className="alert alert-danger py-2">{error}</div>}
          
          <Form.Group className="mb-3">
            <Form.Label>Select Date</Form.Label>
            <Form.Control 
              type="date"
              value={date} 
              min={today}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </Form.Group>

          <Form.Group className="mb-4">
            <Form.Label>Select Time Slot</Form.Label>
            <Form.Select 
              value={timeSlot} 
              onChange={(e) => setTimeSlot(e.target.value)}
              required
            >
              <option value="">-- Choose a slot --</option>
              {TIME_SLOTS.map(slot => (
                <option key={slot} value={slot}>{slot}</option>
              ))}
            </Form.Select>
             <Form.Text className="text-muted">
                Each slot is 15 minutes. Note: Only one appointment is allowed per slot.
             </Form.Text>
          </Form.Group>

          <div className="d-flex justify-content-end">
            <Button variant="secondary" className="me-2" onClick={onHide}>Cancel</Button>
            <Button variant="primary" type="submit" disabled={submitting || !date || !timeSlot}>
              {submitting ? "Booking..." : "Book Appointment"}
            </Button>
          </div>
        </Form>
      </Modal.Body>
    </Modal>
  );
}

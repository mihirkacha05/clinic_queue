"use client";

import { useEffect, useState } from "react";
import { fetchApi } from "@/lib/api";

type ClinicData = {
  id: number;
  name: string;
  code: string;
};

type UserData = {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string;
};

export default function AdminDashboard() {
  const [clinic, setClinic] = useState<ClinicData | null>(null);
  const [users, setUsers] = useState<UserData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // New user form state
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("doctor");
  const [newPhone, setNewPhone] = useState("");
  const [creatingUser, setCreatingUser] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createSuccess, setCreateSuccess] = useState("");

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");
      const [clinicData, usersData] = await Promise.all([
        fetchApi("/admin/clinic"),
        fetchApi("/admin/users")
      ]);
      setClinic(clinicData);
      setUsers(usersData);
    } catch (err: any) {
      setError(err.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingUser(true);
    setCreateError("");
    setCreateSuccess("");

    try {
      const payload: any = {
        name: newName,
        email: newEmail,
        password: newPassword,
        role: newRole,
      };
      if (newPhone) payload.phone = newPhone;

      await fetchApi("/admin/users", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      setCreateSuccess(`Successfully created ${newRole}: ${newName}`);
      // Clear form
      setNewName("");
      setNewEmail("");
      setNewPassword("");
      setNewPhone("");
      setNewRole("doctor");
      
      // Refresh list
      loadData();
    } catch (err: any) {
      setCreateError(err.message || "Failed to create user");
    } finally {
      setCreatingUser(false);
    }
  };

  if (loading) return <div>Loading admin dashboard...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <h2 className="mb-4">Admin Dashboard</h2>
      
      {clinic && (
        <div className="card mb-4 shadow-sm border-primary">
          <div className="card-header bg-primary text-white">
            <strong>My Clinic Information</strong>
          </div>
          <div className="card-body">
            <h5 className="card-title">{clinic.name}</h5>
            <p className="card-text text-muted mb-0">Clinic Code: <strong>{clinic.code}</strong></p>
            <p className="card-text text-muted">Clinic ID: {clinic.id}</p>
          </div>
        </div>
      )}

      <div className="row">
        {/* Users List Column */}
        <div className="col-lg-7 mb-4">
          <div className="card shadow-sm h-100">
            <div className="card-header d-flex justify-content-between align-items-center">
              <span className="fw-bold">Clinic Users ({users.length})</span>
              <button className="btn btn-sm btn-outline-secondary" onClick={loadData}>Refresh</button>
            </div>
            <div className="card-body p-0">
              <ul className="list-group list-group-flush">
                {users.length === 0 ? (
                  <li className="list-group-item text-muted">No users found.</li>
                ) : (
                  users.map(u => (
                    <li key={u.id} className="list-group-item d-flex justify-content-between align-items-center">
                      <div>
                        <strong>{u.name}</strong> <span className="badge bg-secondary ms-2">{u.role}</span>
                        <div className="small text-muted">{u.email} {u.phone && `• ${u.phone}`}</div>
                      </div>
                      <div className="text-muted small">ID: {u.id}</div>
                    </li>
                  ))
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Create User Column */}
        <div className="col-lg-5 mb-4">
          <div className="card shadow-sm">
            <div className="card-header fw-bold bg-light">
              Create New User
            </div>
            <div className="card-body">
              {createError && <div className="alert alert-danger py-2">{createError}</div>}
              {createSuccess && <div className="alert alert-success py-2">{createSuccess}</div>}
              
              <form onSubmit={handleCreateUser}>
                <div className="mb-3">
                  <label className="form-label small mb-1">Role</label>
                  <select className="form-select" value={newRole} onChange={e => setNewRole(e.target.value)}>
                    <option value="doctor">Doctor</option>
                    <option value="receptionist">Receptionist</option>
                    <option value="patient">Patient</option>
                  </select>
                </div>
                
                <div className="mb-3">
                  <label className="form-label small mb-1">Full Name</label>
                  <input type="text" className="form-control" value={newName} onChange={e => setNewName(e.target.value)} required minLength={3} />
                </div>
                
                <div className="mb-3">
                  <label className="form-label small mb-1">Email</label>
                  <input type="email" className="form-control" value={newEmail} onChange={e => setNewEmail(e.target.value)} required />
                </div>
                
                <div className="mb-3">
                  <label className="form-label small mb-1">Password (min 6 chars)</label>
                  <input type="password" className="form-control" value={newPassword} onChange={e => setNewPassword(e.target.value)} required minLength={6} />
                </div>
                
                <div className="mb-4">
                  <label className="form-label small mb-1">Phone (optional)</label>
                  <input type="text" className="form-control" value={newPhone} onChange={e => setNewPhone(e.target.value)} />
                </div>
                
                <button type="submit" className="btn btn-primary w-100" disabled={creatingUser}>
                  {creatingUser ? "Creating..." : `Create ${newRole}`}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

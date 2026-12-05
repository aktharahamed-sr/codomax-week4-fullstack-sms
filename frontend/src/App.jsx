import { useEffect, useState } from "react";
import { studentApi } from "./api/studentApi.js";

const EMPTY_FORM = {
  fullName: "",
  rollNumber: "",
  email: "",
  phone: "",
  department: "CSE",
  year: "3",
  cgpa: "",
};

const DEPARTMENTS = ["CSE", "IT", "ECE", "EEE", "MECH", "AI & DS"];

export default function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [storageMode, setStorageMode] = useState("checking...");
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  const loadStudents = async (q = searchQuery, dept = departmentFilter) => {
    setLoading(true);
    try {
      const res = await studentApi.list(q, dept);
      setStudents(res.data || []);
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    studentApi
      .health()
      .then((h) => setStorageMode(h.storageMode || "connected"))
      .catch(() => setStorageMode("offline"));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents(searchQuery, departmentFilter);
    }, 150);
    return () => clearTimeout(timer);
  }, [searchQuery, departmentFilter]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const startEdit = (student) => {
    setEditingId(student.id);
    setFormData({
      fullName: student.fullName,
      rollNumber: student.rollNumber,
      email: student.email,
      phone: student.phone,
      department: student.department,
      year: String(student.year),
      cgpa: String(student.cgpa),
    });
    setStatus({ type: "", message: "" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData(EMPTY_FORM);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: "", message: "" });
    try {
      const payload = {
        ...formData,
        year: Number(formData.year),
        cgpa: Number(formData.cgpa),
      };
      if (editingId) {
        await studentApi.update(editingId, payload);
        setStatus({ type: "success", message: "Student record updated." });
        setEditingId(null);
      } else {
        await studentApi.create(payload);
        setStatus({ type: "success", message: "Student registered successfully." });
      }
      setFormData(EMPTY_FORM);
      await loadStudents();
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (student) => {
    try {
      await studentApi.remove(student.id);
      if (editingId === student.id) cancelEdit();
      setStatus({ type: "success", message: `Deleted ${student.fullName}.` });
      await loadStudents();
    } catch (err) {
      setStatus({ type: "error", message: err.message });
    }
  };

  const avgCgpa =
    students.length > 0
      ? (students.reduce((sum, s) => sum + Number(s.cgpa), 0) / students.length).toFixed(2)
      : "0.00";

  return (
    <div className="shell">
      <header className="topbar">
        <div className="container topbar-inner">
          <div>
            <span className="eyebrow">Codomax Internship · Week 4 Full Stack System</span>
            <h1>Full Stack Student Management System</h1>
          </div>
          <span className="status-pill">API: {storageMode}</span>
        </div>
      </header>

      <main className="container content">
        <div className="stats-row">
          <div className="stat-box">
            <span>Total Matching Students</span>
            <strong>{students.length}</strong>
          </div>
          <div className="stat-box">
            <span>Average CGPA</span>
            <strong>{avgCgpa}</strong>
          </div>
          <div className="stat-box">
            <span>Backend Stack</span>
            <strong>Express + MySQL</strong>
          </div>
        </div>

        {status.message && (
          <div className={`alert ${status.type === "error" ? "alert-error" : "alert-success"}`}>
            <span>{status.message}</span>
            <button type="button" onClick={() => setStatus({ type: "", message: "" })}>
              ×
            </button>
          </div>
        )}

        <div className="grid">
          <section className="card">
            <div className="card-head">
              <h2>{editingId ? "Edit Student" : "Register Student"}</h2>
              {editingId && (
                <button type="button" className="btn-ghost" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </div>
            <form className="form" onSubmit={handleSubmit}>
              <label>
                Full Name *
                <input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="Akthar Ahamed SR"
                  required
                />
              </label>
              <label>
                Roll Number *
                <input
                  name="rollNumber"
                  value={formData.rollNumber}
                  onChange={handleChange}
                  placeholder="211423104001"
                  required
                />
              </label>
              <label>
                Email *
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="student@college.edu"
                  required
                />
              </label>
              <label>
                Mobile (10 digits) *
                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="9876543210"
                  required
                />
              </label>
              <div className="row-3">
                <label>
                  Department *
                  <select name="department" value={formData.department} onChange={handleChange}>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Year *
                  <select name="year" value={formData.year} onChange={handleChange}>
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </label>
                <label>
                  CGPA *
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    name="cgpa"
                    value={formData.cgpa}
                    onChange={handleChange}
                    placeholder="8.85"
                    required
                  />
                </label>
              </div>
              <button type="submit" className="btn-primary" disabled={submitting}>
                {submitting ? "Saving..." : editingId ? "Update Student" : "Register Student"}
              </button>
            </form>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>Students Directory</h2>
            </div>
            <div className="filters">
              <input
                type="search"
                placeholder="Search name, roll no, email, department..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <select
                value={departmentFilter}
                onChange={(e) => setDepartmentFilter(e.target.value)}
              >
                <option value="ALL">All Departments</option>
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {loading ? (
              <p className="muted">Loading student records...</p>
            ) : students.length === 0 ? (
              <p className="muted">No students found.</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student</th>
                      <th>Dept</th>
                      <th>Year</th>
                      <th>CGPA</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id}>
                        <td>
                          <code>{s.rollNumber}</code>
                        </td>
                        <td>
                          <strong>{s.fullName}</strong>
                          <div className="sub">
                            {s.email} · {s.phone}
                          </div>
                        </td>
                        <td>
                          <span className="pill">{s.department}</span>
                        </td>
                        <td>{s.year}</td>
                        <td>{Number(s.cgpa).toFixed(2)}</td>
                        <td className="actions">
                          <button type="button" className="btn-edit" onClick={() => startEdit(s)}>
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-del"
                            onClick={() => handleDelete(s)}
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

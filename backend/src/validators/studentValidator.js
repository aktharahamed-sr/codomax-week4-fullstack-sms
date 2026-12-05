export function validateStudentPayload(body) {
  const errors = [];
  const fullName = String(body.fullName || "").trim();
  const rollNumber = String(body.rollNumber || "").trim().toUpperCase();
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").trim();
  const department = String(body.department || "").trim();
  const year = Number(body.year);
  const cgpa = Number(body.cgpa);

  if (fullName.length < 3) {
    errors.push("Full name must be at least 3 characters.");
  }
  if (!/^[A-Z0-9-]{3,20}$/.test(rollNumber)) {
    errors.push("Roll number must be 3–20 alphanumeric characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Enter a valid email address.");
  }
  if (!/^[0-9]{10}$/.test(phone)) {
    errors.push("Mobile number must be 10 digits.");
  }
  if (!department) {
    errors.push("Department is required.");
  }
  if (!Number.isInteger(year) || year < 1 || year > 4) {
    errors.push("Year must be between 1 and 4.");
  }
  if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
    errors.push("CGPA must be between 0.0 and 10.0.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      fullName,
      rollNumber,
      email,
      phone,
      department,
      year,
      cgpa: Number(cgpa.toFixed(2)),
    },
  };
}

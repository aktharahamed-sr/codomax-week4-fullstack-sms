import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";

const SEED_STUDENTS = [
  {
    id: 1,
    fullName: "Akthar Ahamed SR",
    rollNumber: "211423104001",
    email: "aktharahamed08@gmail.com",
    phone: "9876543210",
    department: "CSE",
    year: 3,
    cgpa: 8.85,
  },
  {
    id: 2,
    fullName: "Priya Dharshini R",
    rollNumber: "211423205014",
    email: "priya.r@example.edu",
    phone: "9840123456",
    department: "IT",
    year: 3,
    cgpa: 9.1,
  },
  {
    id: 3,
    fullName: "Karthik Subramanian",
    rollNumber: "211423106022",
    email: "karthik.s@example.edu",
    phone: "9790112233",
    department: "ECE",
    year: 2,
    cgpa: 8.4,
  },
];

function mapMysqlRow(row) {
  return {
    id: row.id,
    fullName: row.full_name,
    rollNumber: row.roll_number,
    email: row.email,
    phone: row.phone,
    department: row.department,
    year: Number(row.year),
    cgpa: Number(row.cgpa),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function createMysqlRepo() {
  const mysqlUrl = process.env.MYSQL_URL || process.env.DATABASE_URL;
  let pool;

  if (mysqlUrl) {
    pool = mysql.createPool(mysqlUrl);
  } else {
    const cfg = {
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || "root",
      password: process.env.DB_PASSWORD || "",
      database: process.env.DB_NAME || "codomax_fullstack_sms",
      waitForConnections: true,
      connectionLimit: 10,
    };

    const bootstrap = await mysql.createConnection({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
    });
    await bootstrap.query(`CREATE DATABASE IF NOT EXISTS \`${cfg.database}\``);
    await bootstrap.end();
    pool = mysql.createPool(cfg);
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      roll_number VARCHAR(20) NOT NULL UNIQUE,
      email VARCHAR(160) NOT NULL UNIQUE,
      phone VARCHAR(15) NOT NULL,
      department VARCHAR(40) NOT NULL,
      year TINYINT NOT NULL,
      cgpa DECIMAL(4, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  const [countRows] = await pool.query("SELECT COUNT(*) AS cnt FROM students");
  if (countRows[0].cnt === 0) {
    for (const s of SEED_STUDENTS) {
      await pool.query(
        `INSERT INTO students (full_name, roll_number, email, phone, department, year, cgpa)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [s.fullName, s.rollNumber, s.email, s.phone, s.department, s.year, s.cgpa]
      );
    }
  }

  return {
    mode: "mysql",
    async ping() {
      await pool.query("SELECT 1");
      return true;
    },
    async findAll({ q = "", department = "" } = {}) {
      const conditions = [];
      const params = [];
      if (department && department !== "ALL") {
        conditions.push("department = ?");
        params.push(department);
      }
      if (q) {
        conditions.push(
          "(full_name LIKE ? OR roll_number LIKE ? OR email LIKE ? OR department LIKE ?)"
        );
        const like = `%${q}%`;
        params.push(like, like, like, like);
      }
      const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
      const [rows] = await pool.query(
        `SELECT * FROM students ${whereClause} ORDER BY id DESC`,
        params
      );
      return rows.map(mapMysqlRow);
    },
    async findById(id) {
      const [rows] = await pool.query("SELECT * FROM students WHERE id = ?", [id]);
      return rows.length ? mapMysqlRow(rows[0]) : null;
    },
    async create(data) {
      const [result] = await pool.query(
        `INSERT INTO students (full_name, roll_number, email, phone, department, year, cgpa)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          data.fullName,
          data.rollNumber,
          data.email,
          data.phone,
          data.department,
          data.year,
          data.cgpa,
        ]
      );
      return this.findById(result.insertId);
    },
    async update(id, data) {
      const [result] = await pool.query(
        `UPDATE students
         SET full_name = ?, roll_number = ?, email = ?, phone = ?, department = ?, year = ?, cgpa = ?
         WHERE id = ?`,
        [
          data.fullName,
          data.rollNumber,
          data.email,
          data.phone,
          data.department,
          data.year,
          data.cgpa,
          id,
        ]
      );
      if (result.affectedRows === 0) return null;
      return this.findById(id);
    },
    async remove(id) {
      const [result] = await pool.query("DELETE FROM students WHERE id = ?", [id]);
      return result.affectedRows > 0;
    },
  };
}

export function createJsonFileRepo(filePath) {
  const resolved = path.resolve(filePath);
  const dir = path.dirname(resolved);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  let state;
  if (fs.existsSync(resolved)) {
    state = JSON.parse(fs.readFileSync(resolved, "utf8"));
  } else {
    state = { nextId: 4, students: [...SEED_STUDENTS] };
    fs.writeFileSync(resolved, JSON.stringify(state, null, 2));
  }

  const persist = () => fs.writeFileSync(resolved, JSON.stringify(state, null, 2));

  return {
    mode: "file-fallback",
    async ping() {
      return true;
    },
    async findAll({ q = "", department = "" } = {}) {
      const needle = q.toLowerCase();
      return state.students
        .filter((s) => {
          const deptOk = !department || department === "ALL" || s.department === department;
          const qOk =
            !needle ||
            s.fullName.toLowerCase().includes(needle) ||
            s.rollNumber.toLowerCase().includes(needle) ||
            s.email.toLowerCase().includes(needle) ||
            s.department.toLowerCase().includes(needle);
          return deptOk && qOk;
        })
        .sort((a, b) => b.id - a.id);
    },
    async findById(id) {
      return state.students.find((s) => s.id === id) || null;
    },
    async create(data) {
      if (
        state.students.some(
          (s) => s.rollNumber === data.rollNumber || s.email === data.email
        )
      ) {
        const err = new Error("Duplicate entry");
        err.code = "DUPLICATE_ENTRY";
        throw err;
      }
      const created = { id: state.nextId++, ...data };
      state.students.unshift(created);
      persist();
      return created;
    },
    async update(id, data) {
      const idx = state.students.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      if (
        state.students.some(
          (s) => s.id !== id && (s.rollNumber === data.rollNumber || s.email === data.email)
        )
      ) {
        const err = new Error("Duplicate entry");
        err.code = "DUPLICATE_ENTRY";
        throw err;
      }
      state.students[idx] = { ...state.students[idx], ...data };
      persist();
      return state.students[idx];
    },
    async remove(id) {
      const idx = state.students.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      state.students.splice(idx, 1);
      persist();
      return true;
    },
  };
}

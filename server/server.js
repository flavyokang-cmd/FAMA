const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const app = express();

// ===============================
// MIDDLEWARE
// ===============================

app.use(cors());
app.use(express.json());

// ===============================
// DATABASE CONNECTION
// ===============================

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "fama_db",
});

db.connect((err) => {
  if (err) {
    console.log("❌ Database connection failed:");
    console.log(err.message);
  } else {
    console.log("✅ Connected to FAMA database");
  }
});

// ===============================
// TEST ROUTE
// ===============================

app.get("/", (req, res) => {
  res.send("FAMA Backend is running successfully!");
});

// ===============================
// USER REGISTRATION
// ===============================

app.post("/api/register", async (req, res) => {
  const { full_name, email, phone_number, password } = req.body;

  if (!full_name || !email || !password) {
    return res.status(400).json({
      success: false,
      message: "Full name, email and password are required.",
    });
  }

  const checkSql = "SELECT id FROM users WHERE email = ?";

  db.query(checkSql, [email], async (err, results) => {
    if (err) {
      console.error("Database error:", err);

      return res.status(500).json({
        success: false,
        message: "Database error.",
      });
    }

    if (results.length > 0) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      const sql = `
        INSERT INTO users
        (full_name, email, phone_number, password)
        VALUES (?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          full_name,
          email,
          phone_number || null,
          hashedPassword,
        ],
        (err, result) => {
          if (err) {
            console.error("Registration error:", err);

            return res.status(500).json({
              success: false,
              message: "Failed to create account.",
            });
          }

          res.status(201).json({
            success: true,
            message: "Registration successful!",
            userId: result.insertId,
          });
        }
      );
    } catch (error) {
      console.error("Password hashing error:", error);

      res.status(500).json({
        success: false,
        message: "Something went wrong during registration.",
      });
    }
  });
});

// ===============================
// USER LOGIN
// ===============================

app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      message: "Email and password are required.",
    });
  }

  const sql = "SELECT * FROM users WHERE email = ? LIMIT 1";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.error("Login database error:", err);

      return res.status(500).json({
        success: false,
        message: "Database error.",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    const user = results[0];

    try {
      const passwordMatch = await bcrypt.compare(
        password,
        user.password
      );

      if (!passwordMatch) {
        return res.status(401).json({
          success: false,
          message: "Invalid email or password.",
        });
      }

      res.json({
        success: true,
        message: "Login successful!",
        user: {
          id: user.id,
          full_name: user.full_name,
          email: user.email,
          phone_number: user.phone_number,
          role: user.role,
        },
      });
    } catch (error) {
      console.error("Login error:", error);

      res.status(500).json({
        success: false,
        message: "Something went wrong during login.",
      });
    }
  });
});

// ===============================
// CREATE PHONE REPORT
// ===============================

app.post("/api/reports", (req, res) => {
  const {
    user_id,
    brand,
    model,
    color,
    imei,
    phone_number,
    incident_date,
    incident_location,
    description,
  } = req.body;

  if (
    !user_id ||
    !brand ||
    !model ||
    !color ||
    !imei ||
    !incident_date ||
    !incident_location
  ) {
    return res.status(400).json({
      success: false,
      message: "Please fill in all required fields.",
    });
  }

  const sql = `
    INSERT INTO phone_reports (
      user_id,
      brand,
      model,
      color,
      imei,
      phone_number,
      incident_date,
      incident_location,
      description
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    sql,
    [
      user_id,
      brand,
      model,
      color,
      imei,
      phone_number || null,
      incident_date,
      incident_location,
      description || null,
    ],
    (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            success: false,
            message: "This IMEI has already been reported.",
          });
        }

        console.error("Report database error:", err);

        return res.status(500).json({
          success: false,
          message: "Failed to save the phone report.",
        });
      }

      res.status(201).json({
        success: true,
        message: "Phone report submitted successfully!",
        reportId: result.insertId,
      });
    }
  );
});

// ===============================
// GET ALL PHONE REPORTS
// ===============================

app.get("/api/reports", (req, res) => {
  const sql = `
    SELECT *
    FROM phone_reports
    ORDER BY created_at DESC
  `;

  db.query(sql, (err, results) => {
    if (err) {
      console.error("Database error:", err);

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve phone reports.",
      });
    }

    res.json({
      success: true,
      reports: results,
    });
  });
});

// ===============================
// ADVANCED PHONE SEARCH
// Search by IMEI, phone number,
// brand, model, color, or location
// ===============================

app.get("/api/search", (req, res) => {
  const { query } = req.query;

  if (!query || query.trim() === "") {
    return res.status(400).json({
      success: false,
      message: "Please enter something to search for.",
    });
  }

  const searchQuery = query.trim();
  const searchValue = `%${searchQuery}%`;

  const sql = `
    SELECT *
    FROM phone_reports
    WHERE
      imei LIKE ?
      OR phone_number LIKE ?
      OR brand LIKE ?
      OR model LIKE ?
      OR color LIKE ?
      OR incident_location LIKE ?
    ORDER BY created_at DESC
  `;

  db.query(
    sql,
    [
      searchValue,
      searchValue,
      searchValue,
      searchValue,
      searchValue,
      searchValue,
    ],
    (err, results) => {
      if (err) {
        console.error("Search error:", err);

        return res.status(500).json({
          success: false,
          message: "Failed to search for phones.",
        });
      }

      res.json({
        success: true,
        found: results.length > 0,
        count: results.length,
        reports: results,
      });
    }
  );
});

// ===============================
// GET LOGGED-IN USER'S REPORTS
// ===============================

app.get("/api/my-reports/:userId", (req, res) => {
  const { userId } = req.params;

  const sql = `
    SELECT *
    FROM phone_reports
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("My reports error:", err);

      return res.status(500).json({
        success: false,
        message: "Failed to retrieve your reports.",
      });
    }

    res.json({
      success: true,
      reports: results,
    });
  });
});

// ===============================
// DELETE USER'S OWN REPORT
// ===============================

app.delete("/api/reports/:reportId", (req, res) => {
  const { reportId } = req.params;
  const { user_id } = req.body;

  if (!user_id) {
    return res.status(400).json({
      success: false,
      message: "User ID is required.",
    });
  }

  const checkSql = `
    SELECT id
    FROM phone_reports
    WHERE id = ? AND user_id = ?
  `;

  db.query(
    checkSql,
    [reportId, user_id],
    (err, results) => {
      if (err) {
        console.error("Delete check error:", err);

        return res.status(500).json({
          success: false,
          message: "Database error.",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          success: false,
          message:
            "Report not found or you do not have permission to delete it.",
        });
      }

      const deleteSql = `
        DELETE FROM phone_reports
        WHERE id = ? AND user_id = ?
      `;

      db.query(
        deleteSql,
        [reportId, user_id],
        (deleteErr) => {
          if (deleteErr) {
            console.error("Delete error:", deleteErr);

            return res.status(500).json({
              success: false,
              message: "Failed to delete the report.",
            });
          }

          res.json({
            success: true,
            message: "Report deleted successfully!",
          });
        }
      );
    }
  );
});

// ===============================
// START SERVER
// ===============================

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`🚀 FAMA server is running on port ${PORT}`);
});
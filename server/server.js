require("dotenv").config();

const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");

const app = express();

const PORT = Number(process.env.PORT || 5000);

const FRONTEND_URL =
  process.env.FRONTEND_URL || "http://localhost:5174";

const TRIAL_DAYS = Number(
  process.env.TRIAL_DAYS || 7
);

const SUBSCRIPTION_DAYS = Number(
  process.env.SUBSCRIPTION_DAYS || 7
);

const SUBSCRIPTION_PRICE = Number(
  process.env.SUBSCRIPTION_PRICE || 5000
);

const CURRENCY =
  process.env.CURRENCY || "XAF";

/* =========================================================
   MIDDLEWARE
========================================================= */

app.use(
  cors({
    origin: true,
    credentials: true,
  })
);

app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
  })
);

/* =========================================================
   DATABASE
========================================================= */

const db = mysql.createConnection({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "fama_db",
});

db.connect((err) => {
  if (err) {
    console.error(
      "❌ Database connection failed:",
      err.message
    );
    return;
  }

  console.log(
    "✅ Connected to FAMA database"
  );
});

/* =========================================================
   HELPER FUNCTIONS
========================================================= */

function generatePaymentReference() {
  return `FAMA-${Date.now()}-${crypto
    .randomBytes(4)
    .toString("hex")
    .toUpperCase()}`;
}

function cleanPhoneNumber(phone) {
  if (!phone) return "";

  let value = String(phone).replace(
    /\s+/g,
    ""
  );

  if (value.startsWith("+237")) {
    value = value.substring(4);
  }

  if (
    value.startsWith("237") &&
    value.length === 12
  ) {
    value = value.substring(3);
  }

  return value;
}

function isValidCameroonPhone(phone) {
  const cleaned =
    cleanPhoneNumber(phone);

  return /^6\d{8}$/.test(cleaned);
}

function normalizeStatus(status) {
  return String(status || "")
    .trim()
    .toLowerCase();
}

function isSuccessfulPayment(status) {
  return [
    "success",
    "successful",
    "paid",
    "completed",
    "complete",
    "approved",
  ].includes(
    normalizeStatus(status)
  );
}

/* =========================================================
   ORANGE MONEY OAUTH
========================================================= */

async function getOrangeAccessToken() {
  if (
    process.env.ORANGE_ENABLED !==
    "true"
  ) {
    throw new Error(
      "Orange Money integration is disabled."
    );
  }

  const clientId =
    process.env.ORANGE_CLIENT_ID;

  const clientSecret =
    process.env.ORANGE_CLIENT_SECRET;

  if (
    !clientId ||
    !clientSecret ||
    clientId === "YOUR_CONSUMER_KEY" ||
    clientSecret ===
      "YOUR_CONSUMER_SECRET"
  ) {
    throw new Error(
      "Orange Money credentials are missing from the .env file."
    );
  }

  const credentials =
    Buffer.from(
      `${clientId}:${clientSecret}`
    ).toString("base64");

  try {
    const response = await fetch(
      "https://api-s1.orange.cm/token",
      {
        method: "POST",

        headers: {
          Authorization: `Basic ${credentials}`,
          "Content-Type":
            "application/x-www-form-urlencoded",
        },

        body:
          "grant_type=client_credentials",
      }
    );

    const data =
      await response.json();

    if (!response.ok) {
      console.error(
        "❌ Orange OAuth error:",
        data
      );

      throw new Error(
        `Orange authentication failed (${response.status}).`
      );
    }

    if (!data.access_token) {
      console.error(
        "❌ Orange OAuth response:",
        data
      );

      throw new Error(
        "Orange did not return an access token."
      );
    }

    console.log(
      "✅ Orange Money OAuth authentication successful."
    );

    return data.access_token;
  } catch (error) {
    console.error(
      "❌ Orange OAuth request failed:",
      error.message
    );

    throw error;
  }
}

/* =========================================================
   ORANGE AUTHENTICATION TEST
========================================================= */

app.get(
  "/api/payments/orange/test",
  async (req, res) => {
    try {
      const accessToken =
        await getOrangeAccessToken();

      res.json({
        success: true,
        message:
          "Orange Money authentication successful.",
        token_received:
          Boolean(accessToken),
      });
    } catch (error) {
      console.error(
        "Orange authentication test failed:",
        error.message
      );

      res.status(500).json({
        success: false,
        message: error.message,
      });
    }
  }
);

/* =========================================================
   USER ACCESS
========================================================= */

function checkUserAccess(
  userId,
  callback
) {
  const sql = `
    SELECT
      id,
      full_name,
      email,
      phone_number,
      role,
      trial_ends_at,
      subscription_ends_at,
      subscription_status,
      CASE
        WHEN subscription_ends_at IS NOT NULL
             AND subscription_ends_at > NOW()
          THEN 'active_subscription'

        WHEN trial_ends_at IS NOT NULL
             AND trial_ends_at > NOW()
          THEN 'trial'

        ELSE 'expired'
      END AS calculated_access
    FROM users
    WHERE id = ?
    LIMIT 1
  `;

  db.query(
    sql,
    [userId],
    (err, results) => {
      if (err) {
        return callback(err);
      }

      if (!results.length) {
        return callback(
          null,
          null
        );
      }

      const user =
        results[0];

      if (
        user.calculated_access ===
        "trial"
      ) {
        user.subscription_status =
          "trial";
      } else if (
        user.calculated_access ===
        "active_subscription"
      ) {
        user.subscription_status =
          "active";
      } else {
        user.subscription_status =
          "expired";
      }

      callback(
        null,
        user
      );
    }
  );
}

/* =========================================================
   ACCESS MIDDLEWARE
========================================================= */

function requireActiveAccess(
  req,
  res,
  next
) {
  const userId =
    req.body.user_id ||
    req.query.user_id ||
    req.params.userId;

  if (!userId) {
    return res.status(401).json({
      success: false,
      message:
        "User ID is required.",
    });
  }

  checkUserAccess(
    userId,
    (err, user) => {
      if (err) {
        console.error(err);

        return res.status(500).json({
          success: false,
          message:
            "Unable to check account access.",
        });
      }

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            "User not found.",
        });
      }

      if (
        user.subscription_status ===
        "expired"
      ) {
        return res.status(402).json({
          success: false,
          code:
            "SUBSCRIPTION_REQUIRED",
          message:
            "Your 7-day access has expired. Please pay 5,000 FCFA to continue.",
        });
      }

      req.famaUser =
        user;

      next();
    }
  );
}

/* =========================================================
   HOME
========================================================= */

app.get(
  "/",
  (req, res) => {
    res.json({
      success: true,
      message:
        "FAMA server is running.",
      service:
        "FAMA Phone Security System",
      port: PORT,
    });
  }
);

/* =========================================================
   API TEST
========================================================= */

app.get(
  "/api/test",
  (req, res) => {
    res.json({
      success: true,
      message:
        "FAMA API is working.",
    });
  }
);

/* =========================================================
   REGISTER
========================================================= */

app.post(
  "/api/register",
  async (req, res) => {
    try {
      const {
        full_name,
        email,
        phone_number,
        password,
      } = req.body;

      if (
        !full_name ||
        !email ||
        !phone_number ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required.",
        });
      }

      if (
        !isValidCameroonPhone(
          phone_number
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Please enter a valid Cameroon phone number.",
        });
      }

      if (
        String(password).length <
        6
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Password must contain at least 6 characters.",
        });
      }

      const normalizedEmail =
        String(email)
          .trim()
          .toLowerCase();

      const cleanedPhone =
        cleanPhoneNumber(
          phone_number
        );

      db.query(
        `
          SELECT id
          FROM users
          WHERE email = ?
             OR phone_number = ?
          LIMIT 1
        `,
        [
          normalizedEmail,
          cleanedPhone,
        ],
        async (
          checkErr,
          existingUsers
        ) => {
          if (checkErr) {
            console.error(
              checkErr
            );

            return res.status(500).json({
              success: false,
              message:
                "Database error.",
            });
          }

          if (
            existingUsers.length >
            0
          ) {
            return res.status(409).json({
              success: false,
              message:
                "An account with this email or phone number already exists.",
            });
          }

          const hashedPassword =
            await bcrypt.hash(
              password,
              10
            );

          const sql = `
            INSERT INTO users
            (
              full_name,
              email,
              phone_number,
              password,
              role,
              trial_ends_at,
              subscription_status
            )
            VALUES
            (
              ?,
              ?,
              ?,
              ?,
              'user',
              DATE_ADD(NOW(), INTERVAL ? DAY),
              'trial'
            )
          `;

          db.query(
            sql,
            [
              String(
                full_name
              ).trim(),
              normalizedEmail,
              cleanedPhone,
              hashedPassword,
              TRIAL_DAYS,
            ],
            (
              insertErr,
              result
            ) => {
              if (insertErr) {
                console.error(
                  insertErr
                );

                return res
                  .status(500)
                  .json({
                    success: false,
                    message:
                      "Unable to create account.",
                  });
              }

              res.status(201).json({
                success: true,
                message:
                  "Account created successfully. Your 7-day free trial has started.",
                user: {
                  id:
                    result.insertId,
                  full_name:
                    String(
                      full_name
                    ).trim(),
                  email:
                    normalizedEmail,
                  phone_number:
                    cleanedPhone,
                  role:
                    "user",
                },
              });
            }
          );
        }
      );
    } catch (error) {
      console.error(
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Registration failed.",
      });
    }
  }
);

/* =========================================================
   LOGIN
========================================================= */

app.post(
  "/api/login",
  (req, res) => {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Email and password are required.",
      });
    }

    const normalizedEmail =
      String(email)
        .trim()
        .toLowerCase();

    db.query(
      `
        SELECT *
        FROM users
        WHERE email = ?
        LIMIT 1
      `,
      [normalizedEmail],
      async (
        err,
        results
      ) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Database error.",
          });
        }

        if (!results.length) {
          return res.status(401).json({
            success: false,
            message:
              "Invalid email or password.",
          });
        }

        const user =
          results[0];

        const passwordMatch =
          await bcrypt.compare(
            password,
            user.password
          );

        if (!passwordMatch) {
          return res.status(401).json({
            success: false,
            message:
              "Invalid email or password.",
          });
        }

        checkUserAccess(
          user.id,
          (
            accessErr,
            accessUser
          ) => {
            if (accessErr) {
              console.error(
                accessErr
              );

              return res
                .status(500)
                .json({
                  success: false,
                  message:
                    "Unable to check account access.",
                });
            }

            res.json({
              success: true,
              message:
                "Login successful!",
              user: {
                id:
                  user.id,
                full_name:
                  user.full_name,
                email:
                  user.email,
                phone_number:
                  user.phone_number,
                role:
                  user.role,
                trial_ends_at:
                  accessUser?.trial_ends_at ||
                  null,
                subscription_ends_at:
                  accessUser?.subscription_ends_at ||
                  null,
                subscription_status:
                  accessUser?.subscription_status ||
                  "expired",
              },
            });
          }
        );
      }
    );
  }
);

/* =========================================================
   ACCESS STATUS
========================================================= */

app.get(
  "/api/access/:userId",
  (req, res) => {
    const userId =
      req.params.userId;

    checkUserAccess(
      userId,
      (err, user) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to check access.",
          });
        }

        if (!user) {
          return res.status(404).json({
            success: false,
            message:
              "User not found.",
          });
        }

        const now =
          new Date();

        let accessEndsAt =
          null;

        let accessType =
          "expired";

        let hasAccess =
          false;

        if (
          user.subscription_ends_at &&
          new Date(
            user.subscription_ends_at
          ) > now
        ) {
          accessEndsAt =
            user.subscription_ends_at;

          accessType =
            "subscription";

          hasAccess =
            true;
        } else if (
          user.trial_ends_at &&
          new Date(
            user.trial_ends_at
          ) > now
        ) {
          accessEndsAt =
            user.trial_ends_at;

          accessType =
            "trial";

          hasAccess =
            true;
        }

        res.json({
          success: true,
          hasAccess,
          accessType,
          accessEndsAt,
          trialEndsAt:
            user.trial_ends_at,
          subscriptionEndsAt:
            user.subscription_ends_at,
          subscriptionStatus:
            user.subscription_status,
          price:
            SUBSCRIPTION_PRICE,
          currency:
            CURRENCY,
          subscriptionDays:
            SUBSCRIPTION_DAYS,
        });
      }
    );
  }
);

/* =========================================================
   REPORT PHONE
========================================================= */

app.post(
  "/api/reports",
  requireActiveAccess,
  (req, res) => {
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
      !imei ||
      !incident_date ||
      !incident_location
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please fill in all required report fields.",
      });
    }

    const cleanedIMEI =
      String(imei).replace(
        /\D/g,
        ""
      );

    if (
      !/^\d{15}$/.test(
        cleanedIMEI
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "IMEI must contain exactly 15 digits.",
      });
    }

    db.query(
      `
        INSERT INTO phone_reports
        (
          user_id,
          brand,
          model,
          color,
          imei,
          phone_number,
          incident_date,
          incident_location,
          description,
          status
        )
        VALUES
        (?, ?, ?, ?, ?, ?, ?, ?, ?, 'Reported')
      `,
      [
        user_id,
        brand,
        model,
        color || "",
        cleanedIMEI,
        phone_number || "",
        incident_date,
        incident_location,
        description || "",
      ],
      (err, result) => {
        if (err) {
          console.error(err);

          if (
            err.code ===
            "ER_DUP_ENTRY"
          ) {
            return res
              .status(409)
              .json({
                success: false,
                message:
                  "This IMEI has already been reported.",
              });
          }

          return res.status(500).json({
            success: false,
            message:
              "Unable to create phone report.",
          });
        }

        res.status(201).json({
          success: true,
          message:
            "Phone reported successfully.",
          report_id:
            result.insertId,
        });
      }
    );
  }
);

/* =========================================================
   GET ALL REPORTS
========================================================= */

app.get(
  "/api/reports",
  (req, res) => {
    db.query(
      `
        SELECT
          pr.*,
          u.full_name AS reporter_name
        FROM phone_reports pr
        LEFT JOIN users u
          ON pr.user_id = u.id
        ORDER BY pr.id DESC
      `,
      (err, results) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to load reports.",
          });
        }

        res.json({
          success: true,
          count:
            results.length,
          reports:
            results,
        });
      }
    );
  }
);

/* =========================================================
   SEARCH PHONE
========================================================= */

app.get(
  "/api/search",
  (req, res) => {
    const query =
      String(
        req.query.query || ""
      ).trim();

    if (!query) {
      return res.status(400).json({
        success: false,
        message:
          "Search query is required.",
      });
    }

    const searchValue =
      `%${query}%`;

    db.query(
      `
        SELECT
          id,
          brand,
          model,
          color,
          imei,
          phone_number,
          incident_date,
          incident_location,
          description,
          status,
          created_at
        FROM phone_reports
        WHERE
          imei LIKE ?
          OR phone_number LIKE ?
          OR brand LIKE ?
          OR model LIKE ?
          OR color LIKE ?
          OR incident_location LIKE ?
        ORDER BY id DESC
      `,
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
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Search failed.",
          });
        }

        res.json({
          success: true,
          count:
            results.length,
          reports:
            results,
        });
      }
    );
  }
);

/* =========================================================
   MY REPORTS
========================================================= */

app.get(
  "/api/my-reports/:userId",
  (req, res) => {
    const userId =
      req.params.userId;

    db.query(
      `
        SELECT *
        FROM phone_reports
        WHERE user_id = ?
        ORDER BY id DESC
      `,
      [userId],
      (err, results) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to load your reports.",
          });
        }

        res.json({
          success: true,
          count:
            results.length,
          reports:
            results,
        });
      }
    );
  }
);

/* =========================================================
   DELETE REPORT
========================================================= */

app.delete(
  "/api/reports/:reportId",
  (req, res) => {
    const reportId =
      req.params.reportId;

    const {
      user_id,
    } = req.body;

    if (!user_id) {
      return res.status(400).json({
        success: false,
        message:
          "User ID is required.",
      });
    }

    db.query(
      `
        DELETE FROM phone_reports
        WHERE id = ?
          AND user_id = ?
      `,
      [
        reportId,
        user_id,
      ],
      (err, result) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to delete report.",
          });
        }

        if (
          result.affectedRows ===
          0
        ) {
          return res.status(404).json({
            success: false,
            message:
              "Report not found or you do not have permission to delete it.",
          });
        }

        res.json({
          success: true,
          message:
            "Report deleted successfully.",
        });
      }
    );
  }
);

/* =========================================================
   CREATE PAYMENT
========================================================= */

app.post(
  "/api/payments/create",
  (req, res) => {
    const {
      user_id,
      provider,
      phone_number,
      amount,
      currency,
    } = req.body;

    if (
      !user_id ||
      !provider ||
      !phone_number
    ) {
      return res.status(400).json({
        success: false,
        message:
          "User, payment provider and phone number are required.",
      });
    }

    const selectedAmount =
      Number(amount);

    if (
      selectedAmount !==
      SUBSCRIPTION_PRICE
    ) {
      return res.status(400).json({
        success: false,
        message:
          `The subscription price is ${SUBSCRIPTION_PRICE} FCFA.`,
      });
    }

    if (
      currency &&
      currency !== CURRENCY
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Unsupported currency.",
      });
    }

    const normalizedProvider =
      String(provider)
        .trim()
        .toLowerCase();

    if (
      ![
        "mtn",
        "orange",
      ].includes(
        normalizedProvider
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Payment provider must be MTN or Orange.",
      });
    }

    if (
      !isValidCameroonPhone(
        phone_number
      )
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Please enter a valid Cameroon phone number.",
      });
    }

    checkUserAccess(
      user_id,
      (accessErr, user) => {
        if (accessErr) {
          console.error(
            accessErr
          );

          return res.status(500).json({
            success: false,
            message:
              "Unable to check user account.",
          });
        }

        if (!user) {
          return res.status(404).json({
            success: false,
            message:
              "User not found.",
          });
        }

        const reference =
          generatePaymentReference();

        db.query(
          `
            INSERT INTO payments
            (
              user_id,
              reference,
              provider,
              amount,
              currency,
              phone_number,
              status,
              payment_period_days
            )
            VALUES
            (?, ?, ?, ?, ?, ?, 'pending', ?)
          `,
          [
            user_id,
            reference,
            normalizedProvider,
            SUBSCRIPTION_PRICE,
            CURRENCY,
            cleanPhoneNumber(
              phone_number
            ),
            SUBSCRIPTION_DAYS,
          ],
          (
            err,
            result
          ) => {
            if (err) {
              console.error(err);

              return res.status(500).json({
                success: false,
                message:
                  "Unable to create payment.",
              });
            }

            res.status(201).json({
              success: true,
              message:
                "Payment request created. Complete the payment with your selected provider.",

              // Included at the top level
              // so your Payment.jsx can
              // read data.reference.
              reference,

              payment: {
                id:
                  result.insertId,
                reference,
                provider:
                  normalizedProvider,
                amount:
                  SUBSCRIPTION_PRICE,
                currency:
                  CURRENCY,
                days:
                  SUBSCRIPTION_DAYS,
                status:
                  "pending",
              },
            });
          }
        );
      }
    );
  }
);

/* =========================================================
   PAYMENT STATUS
========================================================= */

app.get(
  "/api/payments/:reference",
  (req, res) => {
    const reference =
      req.params.reference;

    db.query(
      `
        SELECT
          id,
          user_id,
          reference,
          provider_reference,
          provider_transaction_id,
          provider,
          amount,
          currency,
          status,
          payment_period_days,
          created_at,
          paid_at,
          expires_at
        FROM payments
        WHERE reference = ?
        LIMIT 1
      `,
      [reference],
      (err, results) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to check payment status.",
          });
        }

        if (!results.length) {
          return res.status(404).json({
            success: false,
            message:
              "Payment not found.",
          });
        }

        res.json({
          success: true,
          payment:
            results[0],
        });
      }
    );
  }
);

/* =========================================================
   ACTIVATE SUBSCRIPTION
========================================================= */

function activateSubscription(
  paymentId,
  providerTransactionId,
  rawPayload,
  callback
) {
  db.beginTransaction(
    (transactionErr) => {
      if (transactionErr) {
        return callback(
          transactionErr
        );
      }

      db.query(
        `
          SELECT *
          FROM payments
          WHERE id = ?
          FOR UPDATE
        `,
        [paymentId],
        (
          paymentErr,
          paymentResults
        ) => {
          if (paymentErr) {
            return db.rollback(
              () =>
                callback(
                  paymentErr
                )
            );
          }

          if (
            !paymentResults.length
          ) {
            return db.rollback(
              () =>
                callback(
                  new Error(
                    "Payment not found."
                  )
                )
            );
          }

          const payment =
            paymentResults[0];

          if (
            payment.status ===
            "paid"
          ) {
            return db.commit(
              (commitErr) => {
                callback(
                  commitErr,
                  {
                    alreadyPaid:
                      true,
                  }
                );
              }
            );
          }

          db.query(
            `
              UPDATE payments
              SET
                status = 'paid',
                provider_transaction_id = ?,
                paid_at = NOW(),
                webhook_received_at = NOW(),
                raw_response = ?,
                expires_at =
                  DATE_ADD(
                    NOW(),
                    INTERVAL ? DAY
                  )
              WHERE id = ?
            `,
            [
              providerTransactionId ||
                null,

              JSON.stringify(
                rawPayload || {}
              ),

              SUBSCRIPTION_DAYS,

              paymentId,
            ],
            (updatePaymentErr) => {
              if (
                updatePaymentErr
              ) {
                return db.rollback(
                  () =>
                    callback(
                      updatePaymentErr
                    )
                );
              }

              db.query(
                `
                  UPDATE users
                  SET
                    subscription_status =
                      'active',

                    subscription_ends_at =
                      CASE
                        WHEN subscription_ends_at IS NOT NULL
                             AND subscription_ends_at > NOW()
                        THEN DATE_ADD(
                          subscription_ends_at,
                          INTERVAL ? DAY
                        )

                        ELSE DATE_ADD(
                          NOW(),
                          INTERVAL ? DAY
                        )
                      END
                  WHERE id = ?
                `,
                [
                  SUBSCRIPTION_DAYS,
                  SUBSCRIPTION_DAYS,
                  payment.user_id,
                ],
                (
                  updateUserErr
                ) => {
                  if (
                    updateUserErr
                  ) {
                    return db.rollback(
                      () =>
                        callback(
                          updateUserErr
                        )
                    );
                  }

                  db.commit(
                    (commitErr) => {
                      if (
                        commitErr
                      ) {
                        return callback(
                          commitErr
                        );
                      }

                      callback(
                        null,
                        {
                          success:
                            true,
                          userId:
                            payment.user_id,
                          paymentId,
                          reference:
                            payment.reference,
                        }
                      );
                    }
                  );
                }
              );
            }
          );
        }
      );
    }
  );
}

/* =========================================================
   GENERIC PAYMENT WEBHOOK PROCESSOR
========================================================= */

function processPaymentWebhook(
  provider,
  payload,
  res
) {
  const reference =
    payload.reference ||
    payload.externalId ||
    payload.externalReference ||
    payload.orderId ||
    payload.orderReference;

  const transactionId =
    payload.transactionId ||
    payload.financialTransactionId ||
    payload.providerTransactionId ||
    payload.transaction_id;

  const status =
    payload.status ||
    payload.paymentStatus ||
    payload.payment_status;

  if (!reference) {
    return res.status(400).json({
      success: false,
      message:
        "Payment reference was not found in webhook.",
    });
  }

  const eventKey =
    payload.eventId ||
    payload.id ||
    transactionId ||
    `${provider}-${reference}-${status}`;

  db.query(
    `
      INSERT INTO payment_webhook_events
      (
        provider,
        event_key,
        payment_reference,
        payload,
        processed
      )
      VALUES
      (?, ?, ?, ?, 0)
    `,
    [
      provider,
      String(eventKey),
      reference,
      JSON.stringify(
        payload
      ),
    ],
    (eventErr) => {
      if (eventErr) {
        if (
          eventErr.code ===
          "ER_DUP_ENTRY"
        ) {
          return res.json({
            success: true,
            message:
              "Webhook already processed.",
          });
        }

        console.error(
          eventErr
        );

        return res.status(500).json({
          success: false,
          message:
            "Unable to store webhook event.",
        });
      }

      if (
        !isSuccessfulPayment(
          status
        )
      ) {
        return res.json({
          success: true,
          message:
            "Webhook received but payment is not successful.",
          status,
        });
      }

      db.query(
        `
          SELECT id
          FROM payments
          WHERE reference = ?
          LIMIT 1
        `,
        [reference],
        (
          paymentErr,
          paymentResults
        ) => {
          if (paymentErr) {
            console.error(
              paymentErr
            );

            return res.status(500).json({
              success: false,
              message:
                "Unable to find payment.",
            });
          }

          if (
            !paymentResults.length
          ) {
            return res.status(404).json({
              success: false,
              message:
                "Payment reference not found.",
            });
          }

          const paymentId =
            paymentResults[0].id;

          activateSubscription(
            paymentId,
            transactionId,
            payload,
            (activationErr) => {
              if (activationErr) {
                console.error(
                  activationErr
                );

                return res.status(500).json({
                  success: false,
                  message:
                    "Unable to activate subscription.",
                });
              }

              db.query(
                `
                  UPDATE payment_webhook_events
                  SET processed = 1
                  WHERE provider = ?
                    AND event_key = ?
                `,
                [
                  provider,
                  String(
                    eventKey
                  ),
                ],
                () => {}
              );

              res.json({
                success: true,
                message:
                  "Payment confirmed and 7-day subscription activated.",
              });
            }
          );
        }
      );
    }
  );
}

/* =========================================================
   MTN WEBHOOK
========================================================= */

app.post(
  "/api/webhooks/mtn",
  (req, res) => {
    console.log(
      "MTN webhook received."
    );

    processPaymentWebhook(
      "mtn",
      req.body,
      res
    );
  }
);

/* =========================================================
   ORANGE WEBHOOK
========================================================= */

app.post(
  "/api/webhooks/orange",
  (req, res) => {
    console.log(
      "Orange webhook received."
    );

    processPaymentWebhook(
      "orange",
      req.body,
      res
    );
  }
);

/* =========================================================
   LOCATIONS
========================================================= */

app.post(
  "/api/locations",
  (req, res) => {
    const {
      report_id,
      user_id,
      latitude,
      longitude,
    } = req.body;

    if (
      !report_id ||
      !user_id ||
      latitude ===
        undefined ||
      longitude ===
        undefined
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Location information is incomplete.",
      });
    }

    db.query(
      `
        INSERT INTO phone_locations
        (
          report_id,
          user_id,
          latitude,
          longitude
        )
        VALUES (?, ?, ?, ?)
      `,
      [
        report_id,
        user_id,
        latitude,
        longitude,
      ],
      (err, result) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to save location.",
          });
        }

        res.status(201).json({
          success: true,
          message:
            "Location saved successfully.",
          location_id:
            result.insertId,
        });
      }
    );
  }
);

/* =========================================================
   GET LOCATIONS
========================================================= */

app.get(
  "/api/locations",
  (req, res) => {
    db.query(
      `
        SELECT *
        FROM phone_locations
        ORDER BY id DESC
      `,
      (err, results) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to load locations.",
          });
        }

        res.json({
          success: true,
          count:
            results.length,
          locations:
            results,
        });
      }
    );
  }
);

/* =========================================================
   LOCATION HISTORY
========================================================= */

app.get(
  "/api/locations/history/:reportId",
  (req, res) => {
    const reportId =
      req.params.reportId;

    db.query(
      `
        SELECT *
        FROM phone_locations
        WHERE report_id = ?
        ORDER BY id DESC
      `,
      [reportId],
      (err, results) => {
        if (err) {
          console.error(err);

          return res.status(500).json({
            success: false,
            message:
              "Unable to load location history.",
          });
        }

        res.json({
          success: true,
          count:
            results.length,
          locations:
            results,
        });
      }
    );
  }
);

/* =========================================================
   404 HANDLER
========================================================= */

app.use(
  (req, res) => {
    res.status(404).json({
      success: false,
      message:
        "FAMA API endpoint not found.",
    });
  }
);

/* =========================================================
   ERROR HANDLER
========================================================= */

app.use(
  (
    err,
    req,
    res,
    next
  ) => {
    console.error(
      "SERVER ERROR:",
      err
    );

    res.status(500).json({
      success: false,
      message:
        "Internal server error.",
    });
  }
);

/* =========================================================
   START SERVER
========================================================= */

app.listen(
  PORT,
  () => {
    console.log(
      `🚀 FAMA server is running on port ${PORT}`
    );

    console.log(
      `🌐 Frontend: ${FRONTEND_URL}`
    );

    console.log(
      `💰 Subscription: ${SUBSCRIPTION_PRICE} ${CURRENCY} / ${SUBSCRIPTION_DAYS} days`
    );

    console.log(
      `🎁 Free trial: ${TRIAL_DAYS} days`
    );

    console.log(
      `🟠 Orange Money: ${
        process.env.ORANGE_ENABLED ===
        "true"
          ? "ENABLED"
          : "DISABLED"
      }`
    );
  }
);
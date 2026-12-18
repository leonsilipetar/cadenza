const path = require("path");
const express = require("express");
const cors = require("cors");
const db = require("./config/database");
const authenticate = require("./middleware/auth");

const authRoutes = require("./routes/auth.routes");
const scoreRoutes = require("./routes/scores.routes");
const setlistRoutes = require("./routes/setlists.routes");

const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || "*",
}));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "Cadenza API" });
});

app.get("/api/files/:filename", authenticate, async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT sf.stored_name
       FROM score_files sf
       JOIN scores s ON s.id = sf.score_id
       WHERE sf.stored_name = $1 AND s.user_id = $2`,
      [path.basename(req.params.filename), req.user.userId]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Datoteka nije pronađena." });
    }

    res.sendFile(path.resolve(__dirname, "../uploads", result.rows[0].stored_name));
  } catch (error) {
    next(error);
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/scores", scoreRoutes);
app.use("/api/setlists", setlistRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Ruta nije pronađena." });
});

app.use((error, req, res, next) => {
  if (error.name === "MulterError") {
    return res.status(400).json({ error: error.message });
  }

  if (error.message?.includes("Dozvoljeni su")) {
    return res.status(400).json({ error: error.message });
  }

  console.error(error);
  res.status(500).json({ error: "Neočekivana greška servera." });
});

module.exports = app;

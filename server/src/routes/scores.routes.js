const express = require("express");
const fs = require("fs");
const path = require("path");
const db = require("../config/database");
const authenticate = require("../middleware/auth");
const upload = require("../middleware/upload");

const router = express.Router();
router.use(authenticate);

function removeUploadedFiles(files) {
  for (const file of files) {
    fs.unlink(path.join(__dirname, "../../uploads", file.filename), (error) => {
      if (error && error.code !== "ENOENT") {
        console.error("Neuspjelo brisanje uploadane datoteke:", error);
      }
    });
  }
}

router.get("/", async (req, res, next) => {
  try {
    const search = req.query.search?.trim();
    const genre = req.query.genre?.trim();

    const conditions = ["s.user_id = $1"];
    const params = [req.user.userId];

    if (search) {
      params.push(`%${search}%`);
      conditions.push(`(s.title ILIKE $${params.length} OR s.composer ILIKE $${params.length})`);
    }

    if (genre) {
      params.push(genre);
      conditions.push(`s.genre = $${params.length}`);
    }

    const result = await db.query(
      `SELECT s.*,
        COALESCE(json_agg(DISTINCT sf.*) FILTER (WHERE sf.id IS NOT NULL), '[]') AS files,
        COALESCE(array_agg(DISTINCT t.name) FILTER (WHERE t.id IS NOT NULL), '{}') AS tags
       FROM scores s
       LEFT JOIN score_files sf ON sf.score_id = s.id
       LEFT JOIN score_tags st ON st.score_id = s.id
       LEFT JOIN tags t ON t.id = st.tag_id
       WHERE ${conditions.join(" AND ")}
       GROUP BY s.id
       ORDER BY s.title ASC`,
      params
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT s.*,
        COALESCE(json_agg(DISTINCT sf.*) FILTER (WHERE sf.id IS NOT NULL), '[]') AS files,
        COALESCE(array_agg(DISTINCT t.name) FILTER (WHERE t.id IS NOT NULL), '{}') AS tags
       FROM scores s
       LEFT JOIN score_files sf ON sf.score_id = s.id
       LEFT JOIN score_tags st ON st.score_id = s.id
       LEFT JOIN tags t ON t.id = st.tag_id
       WHERE s.id = $1 AND s.user_id = $2
       GROUP BY s.id`,
      [req.params.id, req.user.userId]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Zapis nije pronađen." });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post("/", upload.array("files", 10), async (req, res, next) => {
  if (!req.body.title?.trim()) {
    removeUploadedFiles(req.files || []);
    return res.status(400).json({ error: "Naziv skladbe je obavezan." });
  }

  const client = await db.pool.connect();
  try {
    await client.query("BEGIN");

    const scoreResult = await client.query(
      `INSERT INTO scores
        (user_id, title, composer, key_signature, genre, instrument, year, description)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [
        req.user.userId,
        req.body.title,
        req.body.composer || null,
        req.body.key_signature || null,
        req.body.genre || null,
        req.body.instrument || null,
        req.body.year ? Number(req.body.year) : null,
        req.body.description || null,
      ]
    );
    const score = scoreResult.rows[0];

    for (const file of req.files || []) {
      await client.query(
        `INSERT INTO score_files
          (score_id, original_name, stored_name, file_path, mime_type, file_size)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [
          score.id,
          file.originalname,
          file.filename,
          `/api/files/${file.filename}`,
          file.mimetype,
          file.size,
        ]
      );
    }

    let tags = [];
    if (req.body.tags) {
      tags = Array.isArray(req.body.tags)
        ? req.body.tags
        : req.body.tags.split(",").map((tag) => tag.trim()).filter(Boolean);
    }

    for (const tagName of tags) {
      const tagResult = await client.query(
        `INSERT INTO tags (name) VALUES ($1)
         ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [tagName]
      );
      await client.query(
        "INSERT INTO score_tags (score_id, tag_id) VALUES ($1, $2) ON CONFLICT DO NOTHING",
        [score.id, tagResult.rows[0].id]
      );
    }

    await client.query("COMMIT");
    res.status(201).json(score);
  } catch (error) {
    await client.query("ROLLBACK");
    removeUploadedFiles(req.files || []);
    next(error);
  } finally {
    client.release();
  }
});

router.delete("/:id", async (req, res, next) => {
  const client = await db.pool.connect();
  try {
    const result = await client.query(
      "SELECT id FROM scores WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.userId]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: "Zapis nije pronađen." });
    }

    const files = await client.query(
      "SELECT stored_name FROM score_files WHERE score_id = $1",
      [req.params.id]
    );

    await client.query("DELETE FROM scores WHERE id = $1", [req.params.id]);

    for (const file of files.rows) {
      fs.unlink(
        path.join(__dirname, "../../uploads", file.stored_name),
        (error) => {
          if (error && error.code !== "ENOENT") {
            console.error("Neuspjelo brisanje datoteke skladbe:", error);
          }
        }
      );
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  } finally {
    client.release();
  }
});

module.exports = router;

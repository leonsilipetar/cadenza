const express = require("express");
const db = require("../config/database");
const authenticate = require("../middleware/auth");

const router = express.Router();
router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT sl.*,
        COALESCE(
          json_agg(
            json_build_object(
              'item_id', sli.id,
              'position', sli.position,
              'score_id', s.id,
              'title', s.title,
              'composer', s.composer
            ) ORDER BY sli.position
          ) FILTER (WHERE sli.id IS NOT NULL),
          '[]'
        ) AS items
       FROM setlists sl
       LEFT JOIN setlist_items sli ON sli.setlist_id = sl.id
       LEFT JOIN scores s ON s.id = sli.score_id
       WHERE sl.user_id = $1
       GROUP BY sl.id
       ORDER BY sl.event_date ASC NULLS LAST, sl.created_at DESC`,
      [req.user.userId]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    if (!req.body.title?.trim()) {
      return res.status(400).json({ error: "Naziv popisa je obavezan." });
    }

    const result = await db.query(
      `INSERT INTO setlists (user_id, title, event_date, venue, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        req.user.userId,
        req.body.title,
        req.body.event_date || null,
        req.body.venue || null,
        req.body.notes || null,
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post("/:id/items", async (req, res, next) => {
  try {
    const setlist = await db.query(
      "SELECT id FROM setlists WHERE id = $1 AND user_id = $2",
      [req.params.id, req.user.userId]
    );
    if (!setlist.rows[0]) {
      return res.status(404).json({ error: "Popis nije pronađen." });
    }

    const score = await db.query(
      "SELECT id FROM scores WHERE id = $1 AND user_id = $2",
      [req.body.score_id, req.user.userId]
    );
    if (!score.rows[0]) {
      return res.status(404).json({ error: "Zapis nije pronađen." });
    }

    const positionResult = await db.query(
      "SELECT COALESCE(MAX(position), 0) + 1 AS position FROM setlist_items WHERE setlist_id = $1",
      [req.params.id]
    );
    const position = Number(req.body.position) || positionResult.rows[0].position;

    const result = await db.query(
      `INSERT INTO setlist_items (setlist_id, score_id, position)
       VALUES ($1, $2, $3)
       ON CONFLICT (setlist_id, position)
       DO UPDATE SET score_id = EXCLUDED.score_id
       RETURNING *`,
      [req.params.id, req.body.score_id, position]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

module.exports = router;

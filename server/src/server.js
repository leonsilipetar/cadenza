require("dotenv").config();

const fs = require("fs");
const path = require("path");
const app = require("./app");
const db = require("./config/database");

const port = process.env.PORT || 3000;
const uploadsDirectory = path.resolve(__dirname, "../uploads");

fs.mkdirSync(uploadsDirectory, { recursive: true });

db.query("SELECT 1")
  .then(() => {
    app.listen(port, () => {
      console.log(`Cadenza API radi na http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("PostgreSQL nije dostupan:", error.message);
    process.exit(1);
  });

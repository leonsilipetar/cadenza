const path = require("path");
const multer = require("multer");

const uploadDirectory = path.resolve(__dirname, "../../uploads");

const storage = multer.diskStorage({
  destination(req, file, callback) {
    callback(null, uploadDirectory);
  },
  filename(req, file, callback) {
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    callback(null, `${uniqueName}${path.extname(file.originalname).toLowerCase()}`);
  },
});

const fileFilter = (req, file, callback) => {
  const allowedMimeTypes = [
    "application/pdf",
    "image/jpeg",
    "image/png",
    "image/webp",
  ];

  callback(
    allowedMimeTypes.includes(file.mimetype)
      ? null
      : new Error("Dozvoljeni su samo PDF, JPEG, PNG i WebP datoteke."),
    allowedMimeTypes.includes(file.mimetype)
  );
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
  },
});

module.exports = upload;

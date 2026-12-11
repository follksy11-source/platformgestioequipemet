const multer = require("multer");
const path = require("path");

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();

  if (file.fieldname === "image") {
    const valid =
      [".jpg", ".jpeg", ".png", ".webp"].includes(ext) &&
      ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);

    return cb(valid ? null : new Error("Format d'image non autorisé."), valid);
  }

  if (file.fieldname === "pdf") {
    const valid = ext === ".pdf" && file.mimetype === "application/pdf";

    return cb(valid ? null : new Error("Le fichier doit être un PDF."), valid);
  }

  return cb(new Error("Champ de fichier non autorisé."));
};

module.exports = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 20 * 1024 * 1024,
    files: 2,
  },
}).fields([
  { name: "image", maxCount: 1 },
  { name: "pdf", maxCount: 1 },
]);

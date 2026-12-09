const multer = require('multer');
const path = require('path');

const imageFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (!['.jpg', '.jpeg', '.png', '.webp'].includes(extension)) {
    return cb(new Error('Format d’image non autorisé. Utilisez JPG, JPEG, PNG ou WEBP.'));
  }
  cb(null, true);
};

const modele3DFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (!['.glb', '.gltf'].includes(extension)) {
    return cb(new Error('Format de modèle 3D non autorisé. Utilisez GLB ou GLTF.'));
  }
  cb(null, true);
};

const memoryStorage = multer.memoryStorage();
const imageUpload = () => multer({ storage: memoryStorage, fileFilter: imageFilter, limits: { fileSize: 10 * 1024 * 1024 } });
const modelUpload = () => multer({ storage: memoryStorage, fileFilter: modele3DFilter, limits: { fileSize: 50 * 1024 * 1024 } });

module.exports = {
  uploadImageEquipement: imageUpload(),
  uploadImageLaboratoire: imageUpload(),
  uploadImageInstitution: imageUpload(),
  uploadModele3D: modelUpload(),
  uploadModele3DFact: modelUpload(),
};

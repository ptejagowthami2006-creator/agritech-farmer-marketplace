const path = require('path');
const fs = require('fs');
const multer = require('multer');

const ensureDir = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const createStorage = (folder) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => {
      const uploadPath = path.join(__dirname, '..', 'uploads', folder);
      ensureDir(uploadPath);
      cb(null, uploadPath);
    },
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const base = path
        .basename(file.originalname, ext)
        .replace(/[^a-zA-Z0-9_-]/g, '')
        .slice(0, 32);
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
      cb(null, `${base || 'img'}-${uniqueSuffix}${ext}`);
    },
  });

const imageFileFilter = (_req, file, cb) => {
  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) && allowedExts.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG, and WEBP image files are allowed.'), false);
  }
};

const maxFileSize = Number(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024;

const uploadProductImages = multer({
  storage: createStorage('products'),
  fileFilter: imageFileFilter,
  limits: { fileSize: maxFileSize, files: 5 },
});

const uploadLandImages = multer({
  storage: createStorage('lands'),
  fileFilter: imageFileFilter,
  limits: { fileSize: maxFileSize, files: 5 },
});

const uploadProfilePhoto = multer({
  storage: createStorage('profiles'),
  fileFilter: imageFileFilter,
  limits: { fileSize: maxFileSize, files: 1 },
});

module.exports = {
  uploadProductImages,
  uploadLandImages,
  uploadProfilePhoto,
};

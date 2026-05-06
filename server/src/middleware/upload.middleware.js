'use strict';

const multer = require('multer');
const path = require('path');
const { AppError } = require('./error.middleware');

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_DOC_TYPES = ['application/pdf', 'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/mpeg', 'video/quicktime', 'video/webm'];

const storage = multer.memoryStorage();

function fileFilter(allowedTypes) {
  return (_req, file, cb) => {
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new AppError(`File type ${file.mimetype} not allowed`, 400), false);
    }
  };
}

const uploadImage = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: 10 },
  fileFilter: fileFilter(ALLOWED_IMAGE_TYPES),
});

const uploadDocument = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 5 },
  fileFilter: fileFilter([...ALLOWED_IMAGE_TYPES, ...ALLOWED_DOC_TYPES]),
});

const uploadVideo = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024, files: 1 },
  fileFilter: fileFilter(ALLOWED_VIDEO_TYPES),
});

const uploadAny = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024, files: 10 },
});

module.exports = { uploadImage, uploadDocument, uploadVideo, uploadAny };

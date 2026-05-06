'use strict';

const cloudinary = require('cloudinary').v2;
const sharp = require('sharp');
const { AppError } = require('../middleware/error.middleware');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

async function uploadToCloudinary(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: options.folder || 'clothingstore',
      resource_type: options.resourceType || 'image',
      transformation: options.transformation || [],
      quality: options.quality || 'auto',
      fetch_format: options.format || 'auto',
      ...options.extra,
    };

    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error) reject(new AppError(`Upload failed: ${error.message}`, 500));
      else resolve(result);
    });

    stream.end(buffer);
  });
}

async function uploadImage(file, folder = 'general') {
  const optimized = await sharp(file.buffer)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();

  const result = await uploadToCloudinary(optimized, {
    folder: `clothingstore/${folder}`,
    transformation: [{ quality: 'auto', fetch_format: 'auto' }],
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    width: result.width,
    height: result.height,
    format: result.format,
    size: result.bytes,
  };
}

async function uploadProductImages(files) {
  const uploads = await Promise.all(
    files.map((file) => uploadImage(file, 'products'))
  );
  return uploads;
}

async function uploadAvatar(file) {
  const optimized = await sharp(file.buffer)
    .resize(400, 400, { fit: 'cover' })
    .webp({ quality: 90 })
    .toBuffer();

  return uploadToCloudinary(optimized, { folder: 'clothingstore/avatars' });
}

async function uploadDocument(file, folder = 'documents') {
  return uploadToCloudinary(file.buffer, {
    folder: `clothingstore/${folder}`,
    resourceType: 'raw',
  });
}

async function deleteFile(publicId) {
  return cloudinary.uploader.destroy(publicId);
}

async function deleteFiles(publicIds) {
  return Promise.all(publicIds.map((id) => deleteFile(id)));
}

module.exports = {
  uploadImage,
  uploadProductImages,
  uploadAvatar,
  uploadDocument,
  deleteFile,
  deleteFiles,
};

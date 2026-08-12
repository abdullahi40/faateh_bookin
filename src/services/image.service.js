import { uploadToCloudinary } from "../utils/upload.util.js";

export const uploadFiles = async (files, folder) => {
  if (!files || !files.length) return [];

  const uploads = await Promise.all(
    files.map(async (file, index) => {
      const result = await uploadToCloudinary(file.buffer, folder);
      return {
        imageUrl: result.secure_url,
        caption: file.originalname,
        position: index,
        isPrimary: index === 0,
      };
    })
  );

  return uploads;
};

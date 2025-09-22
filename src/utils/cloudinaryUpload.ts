import cloudinary from "./cloudinary";

export type UploadedImage = {
  url: string | null;
  publicId: string | null;
};

export const uploadImage = async (
  file: string, // base64 string from client
  folder: string = "users"
): Promise<UploadedImage> => {
  try {
    const result = await cloudinary.uploader.upload(file, {
      folder,
      resource_type: "image",
    });

    return { url: result.secure_url, publicId: result.public_id };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    // ✅ Return nulls instead of throwing so process continues
    return { url: null, publicId: null };
  }
};

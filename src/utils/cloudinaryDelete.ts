import cloudinary from "./cloudinary";

export const deleteImage = async (publicId: string): Promise<boolean> => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);

    // ✅ result.result can be "ok", "not found", "error"
    if (result.result === "ok" || result.result === "not found") {
      return true;
    } else {
      console.warn("Cloudinary delete warning:", result);
      return false;
    }
  } catch (error) {
    console.error("Cloudinary delete error:", error);
    // ✅ Return false instead of throwing so the process continues
    return false;
  }
};

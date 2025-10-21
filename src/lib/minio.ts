import * as Minio from "minio";

const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT || "localhost",
  port: parseInt(process.env.MINIO_PORT || "9000"),
  useSSL: process.env.MINIO_USE_SSL === "true",
  accessKey: process.env.MINIO_ROOT_USER || "minioadmin",
  secretKey: process.env.MINIO_ROOT_PASSWORD || "minioadmin",
});

const BUCKET_NAME = process.env.MINIO_BUCKET || "events";

export async function uploadEventImage(
  file: Buffer,
  fileName: string,
  mimeType: string
): Promise<string> {
  try {
    // Check if bucket exists, if not create it
    const exists = await minioClient.bucketExists(BUCKET_NAME);
    if (!exists) {
      await minioClient.makeBucket(BUCKET_NAME, "us-east-1");
    }

    // Upload file
    const objectName = `events/${Date.now()}-${fileName}`;
    await minioClient.putObject(BUCKET_NAME, objectName, file, file.length, {
      "Content-Type": mimeType,
    });

    // Generate URL (public access)
    const url = `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${BUCKET_NAME}/${objectName}`;
    return url;
  } catch (error) {
    console.error("MinIO upload error:", error);
    throw error;
  }
}

export async function deleteEventImage(imageUrl: string): Promise<void> {
  try {
    // Extract object name from URL
    const urlParts = imageUrl.split("/");
    const objectName = urlParts.slice(-2).join("/");

    await minioClient.removeObject(BUCKET_NAME, objectName);
  } catch (error) {
    console.error("MinIO delete error:", error);
    // Don't throw - image might not exist
  }
}

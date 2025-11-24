import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';
import { environment } from '../config/environment';

cloudinary.config({
  cloud_name: environment.cloudinaryCloudName,
  api_key: environment.cloudinaryApiKey,
  api_secret: environment.cloudinaryApiSecret
});

export interface UploadResult {
  url: string;
  publicId: string;
  width: number;
  height: number;
}

export class UploadService {
  private static readonly MAX_FILE_SIZE = 5 * 1024 * 1024;

  static async uploadImage(fileBuffer: Buffer, folder: string = 'events'): Promise<UploadResult> {
    return new Promise((resolve, reject) => {
      if (fileBuffer.length > this.MAX_FILE_SIZE) {
        reject(new Error('File size exceeds 5MB limit'));
        return;
      }

      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `community-events/${folder}`,
          transformation: [
            { width: 1200, height: 800, crop: 'limit' },
            { quality: 'auto:good' }
          ]
        },
        (error, result: UploadApiResponse | undefined) => {
          if (error || !result) {
            reject(new Error('Upload failed'));
            return;
          }
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
            width: result.width,
            height: result.height
          });
        }
      );

      uploadStream.end(fileBuffer);
    });
  }

  static async deleteImage(publicId: string): Promise<boolean> {
    try {
      const result = await cloudinary.uploader.destroy(publicId);
      return result.result === 'ok';
    } catch {
      return false;
    }
  }
}
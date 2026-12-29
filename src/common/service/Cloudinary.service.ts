import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { v2 as cloudinary, UploadApiResponse } from 'cloudinary';

export interface UploadedAsset {
  public_id: string;
  secure_url: string;
}

export type UploadableFile = Express.Multer.File;

@Injectable()
export class CloudinaryService {
  constructor(private readonly configService: ConfigService) {
    const cloud_name = this.configService.get<string>('CLOUD_NAME');
    const api_key = this.configService.get<string>('API_KEY');
    const api_secret = this.configService.get<string>('API_SECRET');
    if (!cloud_name || !api_key || !api_secret) {
      throw new Error('Missing Cloudinary configuration (CLOUD_NAME, API_KEY, API_SECRET)');
    }
    cloudinary.config({cloud_name,api_key,api_secret,secure: true});
  }

  private uploadStream(buffer: Buffer,folder: string,resourceType: 'image' | 'video' | 'raw' | 'auto' = 'auto'): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: resourceType },
        (error, result) => {
          if (error || !result) {
            reject(
              new InternalServerErrorException(
                `Cloudinary stream upload failed: ${error?.message ?? 'Unknown error'}`,
              ),
            );
            return;
          }
          resolve(result);
        },
      );
      stream.end(buffer);
    });
  }

  async uploadBuffer({buffer,folder,publicId,resourceType = 'image' }: {buffer: Buffer;folder: string;publicId?: string;resourceType?: 'image' | 'video' | 'raw' | 'auto'}): Promise<UploadApiResponse> {
    return new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({folder,  public_id: publicId,  resource_type: resourceType,},
        (error, result) => {
          if (error || !result) {
            reject(new InternalServerErrorException(`Cloudinary buffer upload failed: ${error?.message ?? 'Unknown error'}`));
            return;
          }
          resolve(result);
        },
      );

      stream.end(buffer);
    });
  }

  async uploadFile({filePath,buffer,folder }: {filePath?: string , buffer?: Buffer , folder: string}): Promise<UploadApiResponse> {
    try {
      if (buffer) {
        return await this.uploadStream(buffer, folder, 'auto');
      }
      if (!filePath) {
        throw new Error('Either filePath or buffer must be provided');
      }
      return await cloudinary.uploader.upload(filePath, {folder, resource_type: 'auto'});
    } catch (error) {
      if (error instanceof InternalServerErrorException) {
        throw error;
      }
      throw new InternalServerErrorException(`Cloudinary upload failed: ${(error as Error).message}`);
    }
  }

  async uploadMultiFiles({files = [], folder}: {files: UploadableFile[] ,  folder: string}): Promise<UploadedAsset[]> {
    if (!files.length) return [];
    const results = await Promise.all(
      files.map(async (file) => {
        const res = await this.uploadFile({filePath: file.path,buffer: file.buffer,folder});
        return {public_id: res.public_id , secure_url: res.secure_url};
      }),
    );
    return results;
  }

  // 3. رفع ملفات مصنفة حسب fieldname (يدعم تعدد الملفات لنفس الحقل)
  async uploadFiles({files = [],folder}: {files: UploadableFile[] , folder: string}): Promise<Record<string, UploadedAsset[]>> {
    const attachments: Record<string, UploadedAsset[]> = {};
    await Promise.all(
      files.map(async (file) => {
        const res = await this.uploadFile({ filePath: file.path, buffer: file.buffer, folder});
        const asset: UploadedAsset = { public_id: res.public_id, secure_url: res.secure_url };
        if (!attachments[file.fieldname]) {
          attachments[file.fieldname] = [];
        }
        attachments[file.fieldname].push(asset);
      }),
    );
    return attachments;
  }

  // 4. حذف ملف واحد
  async deleteFile(publicId: string) {
    try {
      return await cloudinary.uploader.destroy(publicId, { invalidate: true });
    } catch (error) {
      throw new InternalServerErrorException(`Cloudinary delete failed: ${(error as Error).message}`);
    }
  }

  // 5. حذف مجموعة ملفات عبر public_ids
  async deleteFilesWithPublicIds(publicIds: string[]) {
    if (!publicIds.length) return { deleted: {} };
    try {
      return await cloudinary.api.delete_resources(publicIds, {
        invalidate: true,
      });
    } catch (error) {
      throw new InternalServerErrorException(`Cloudinary bulk delete failed: ${(error as Error).message}`);
    }
  }

  // 6. حذف كل ملفات مجلد معين
  async deleteFolderAssets(folder: string) {
    try {
      return await cloudinary.api.delete_resources_by_prefix(folder, {invalidate: true});
    } catch (error) {
      throw new InternalServerErrorException(`Cloudinary folder assets delete failed: ${(error as Error).message}`);
    }
  }

  // 7. حذف مجلد فارغ (أو مع أصوله)
  async deleteFolder(folder: string, deleteAssetsFirst = false) {
    try {
      if (deleteAssetsFirst) {
        await this.deleteFolderAssets(folder);
      }
      return await cloudinary.api.delete_folder(folder);
    } catch (error) {
      throw new InternalServerErrorException(`Cloudinary folder delete failed: ${(error as Error).message}`);
    }
  }
}
import { supabase } from './supabase-client';
import { randomUUID } from 'crypto';

export class FileStorageService {
  private bucketName = 'gazettes';

  async uploadFile(file: File): Promise<{ fileName: string; fileUrl: string }> {
    const fileExtension = file.name.split('.').pop();
    const fileName = `${randomUUID()}.${fileExtension}`;

    const { error } = await supabase.storage
      .from(this.bucketName)
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false,
      });

    if (error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }

    const { data: publicUrl } = supabase.storage
      .from(this.bucketName)
      .getPublicUrl(fileName);

    return {
      fileName,
      fileUrl: publicUrl.publicUrl
    };
  }

  async deleteFile(fileName: string): Promise<void> {
    const { error } = await supabase.storage
      .from(this.bucketName)
      .remove([fileName]);

    if (error) {
      throw new Error(`Storage delete failed: ${error.message}`);
    }
  }
}

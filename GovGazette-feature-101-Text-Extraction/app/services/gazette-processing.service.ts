import { FileStorageService } from '../lib/storage/file-storage';
import { PDFTextExtractor } from '../lib/text-extraction/pdf-extractor';
import { GazetteRepository } from '../lib/database/gazette-repository';
import { FileValidator } from '../lib/validation/file-validator';
import type { GazetteUploadResult } from '../types/gazette';

export class GazetteProcessingService {
  constructor(
    private fileStorage = new FileStorageService(),
    private textExtractor = new PDFTextExtractor(),
    private repository = new GazetteRepository()
  ) {}

  async processUpload(file: File): Promise<GazetteUploadResult> {
    // Validate file
    const validation = FileValidator.validate(file);
    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    let fileName: string | undefined;

    try {
      // Step 1: Upload file to storage
      const { fileName: uploadedFileName, fileUrl } = await this.fileStorage.uploadFile(file);
      fileName = uploadedFileName;

      // Step 2: Create database record with pending status
      await this.repository.createRecord({
        file_name: fileName,
        file_url: fileUrl,
        extracted_text: '', // Will be updated after processing
        processing_status: 'pending'
      });

      // Step 3: Extract text (async - could be moved to background job)
      const extractedText = await this.textExtractor.extractText(file);

      // Step 4: Update record with extracted text
      await this.repository.updateProcessingStatus(
        fileName, 
        'completed', 
        extractedText
      );

      return {
        success: true,
        data: {
          fileName,
          fileUrl,
          textPreview: extractedText.substring(0, 200) + "..."
        }
      };

    } catch (error) {
      // Cleanup on failure
      if (fileName) {
        await this.handleFailureCleanup(fileName, error as Error);
      }

      return {
        success: false,
        error: error instanceof Error ? error.message : "Processing failed"
      };
    }
  }

  private async handleFailureCleanup(fileName: string, error: Error): Promise<void> {
    try {
      // Mark as failed in database
      await this.repository.updateProcessingStatus(fileName, 'failed');
      
      // Optionally delete uploaded file (or keep for debugging)
      // await this.fileStorage.deleteFile(fileName);
      
      console.error(`Processing failed for ${fileName}:`, error);
    } catch (cleanupError) {
      console.error("Cleanup failed:", cleanupError);
    }
  }
}

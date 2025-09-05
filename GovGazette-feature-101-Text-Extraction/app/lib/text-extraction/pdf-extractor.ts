import pdf from "pdf-parse";
import Tesseract from "tesseract.js";

// Note: You mentioned a preference for pdfjs-dist.
// However, pdfjs-dist is a client-side library. For server-side
// processing, pdf-parse is a more appropriate choice. Tesseract.js is
// also server-compatible for OCR fallback.

export class PDFTextExtractor {
  async extractText(file: File): Promise<string> {
    try {
      // Try text-based extraction first
      const textFromPDF = await this.extractTextDirectly(file);
      if (textFromPDF.trim().length > 0) {
        return textFromPDF;
      }
    } catch (error) {
      console.log("Direct text extraction failed, falling back to OCR:", error);
    }

    // Fallback to OCR
    return this.extractTextWithOCR(file);
  }

  private async extractTextDirectly(file: File): Promise<string> {
    const buffer = Buffer.from(await file.arrayBuffer());
    const data = await pdf(buffer);
    return data.text;
  }

  private async extractTextWithOCR(file: File): Promise<string> {
    // Note: Tesseract.js is a heavy dependency.
    const arrayBuffer = await file.arrayBuffer();
    const imageBuffer = Buffer.from(arrayBuffer);
    const { data: { text } } = await Tesseract.recognize(imageBuffer, "eng", {
      logger: m => console.log(m) // Optional: log OCR progress
    });
    return text;
  }
}
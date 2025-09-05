'use server'

import { createClient } from "@supabase/supabase-js";
import { randomUUID } from 'crypto';
import { revalidatePath } from 'next/cache';
//import Tesseract from "tesseract.js";
//import * as pdfjsLib from "pdfjs-dist/build/pdf";
//import pdfjsWorker from "pdfjs-dist/build/pdf.worker.entry";

//pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;


const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const ALLOWED_TYPES = ['application/pdf'];

type UploadResult = {
  success: boolean;
  message?: string;
  url?: string;
  error?: string;
};

export async function uploadGazetteFile(formData: FormData): Promise<UploadResult> {
  try {
    const file = formData.get("file") as File;

    // Validation
    if (!file || file.size === 0) {
      return {
        success: false,
        error: "No file uploaded"
      };
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return {
        success: false,
        error: "Only PDF files are allowed"
      };
    }

    if (file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        error: "File size exceeds 10MB limit"
      };
    }

    // Generate unique filename
    const fileExtension = file.name.split('.').pop();
    const fileName = `${randomUUID()}.${fileExtension}`;

    // Upload to Supabase
    const { error: uploadError } = await supabase.storage
      .from("gazettes")
      .upload(fileName, file, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return {
        success: false,
        error: "Upload failed"
      };
    }

    const { data: publicUrl } = supabase.storage
      .from("gazettes")
      .getPublicUrl(fileName);

    // Revalidate any pages that show gazettes
    revalidatePath('/gazettes');

    return {
      success: true,
      message: "File uploaded successfully",
      url: publicUrl.publicUrl,
    };
  } catch (error) {
    console.error('Upload server action error:', error);
    return {
      success: false,
      error: "Internal server error"
    };
  }
}
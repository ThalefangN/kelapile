import { NextResponse } from "next/server";
import { GazetteProcessingService } from "../../../services/gazette-processing.service";
import { revalidatePath } from "next/cache";

const processingService = new GazetteProcessingService();

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    const result = await processingService.processUpload(file);
    
    if (result.success) {
      revalidatePath('/gazettes'); // Revalidate the page after a successful upload
      return NextResponse.json({
        message: "File uploaded & processed successfully",
        url: result.data?.fileUrl,
        textPreview: result.data?.textPreview,
      });
    }

    return NextResponse.json(
      { error: result.error }, 
      { status: 400 }
    );
  } catch (error) {
    console.error("Upload API error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

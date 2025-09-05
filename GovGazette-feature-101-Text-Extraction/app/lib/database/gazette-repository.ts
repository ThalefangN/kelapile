import { supabase } from '../storage/supabase-client';
import type { GazetteRecord } from '../../types/gazette';

export class GazetteRepository {
  async createRecord(data: Omit<GazetteRecord, 'id'>): Promise<void> {
    const { error } = await supabase
      .from("gazettes")
      .insert(data);

    if (error) {
      throw new Error(`Database insert failed: ${error.message}`);
    }
  }

  async updateProcessingStatus(
    fileName: string, 
    status: GazetteRecord['processing_status'],
    extractedText?: string
  ): Promise<void> {
    const updateData: Partial<GazetteRecord> = { processing_status: status };
    if (extractedText) {
      updateData.extracted_text = extractedText;
    }

    const { error } = await supabase
      .from("gazettes")
      .update(updateData)
      .eq('file_name', fileName);

    if (error) {
      throw new Error(`Database update failed: ${error.message}`);
    }
  }

  async findAll(): Promise<GazetteRecord[]> {
    const { data, error } = await supabase
      .from('gazettes')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      throw new Error(`Database query failed: ${error.message}`);
    }
    return data;
  }
}

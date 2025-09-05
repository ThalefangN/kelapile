import { NextResponse } from 'next/server';
import { GazetteRepository } from '../../../lib/database/gazette-repository';

const repository = new GazetteRepository();

export async function GET() {
  try {
    const gazettes = await repository.findAll();
    return NextResponse.json(gazettes);
  } catch (error) {
    console.error('API get gazettes error:', error);
    return NextResponse.json({ error: 'Failed to fetch gazettes' }, { status: 500 });
  }
}

import { NextResponse } from 'next/server';
import type { OpenSkyResponse } from '@/types/flight';

export const revalidate = 15;

export async function GET(): Promise<NextResponse> {
  try {
    const res = await fetch('https://opensky-network.org/api/states/all', {
      headers: { Accept: 'application/json' },
      next: { revalidate: 15 },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `OpenSky returned ${res.status}` },
        { status: res.status },
      );
    }

    const data: OpenSkyResponse = await res.json();

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, max-age=10, stale-while-revalidate=5',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

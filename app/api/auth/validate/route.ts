import { NextRequest, NextResponse } from 'next/server';
import { validateSession } from '@/lib/auth'; // Adjust path as needed

export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { error: 'No token provided' },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    const sessionData = await validateSession(token);

    if (!sessionData) {
      return NextResponse.json(
        { error: 'Invalid or expired session' },
        { status: 401 }
      );
    }

    return NextResponse.json(sessionData, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Session validation failed' },
      { status: 401 }
    );
  }
}

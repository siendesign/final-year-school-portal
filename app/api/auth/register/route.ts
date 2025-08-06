import { NextRequest, NextResponse } from 'next/server';
import { registerUser } from '@/lib/auth'; // adjust this path to your actual function location

export async function POST(req: NextRequest) {
  try {
    const userData = await req.json();

    const { username, email, password } = userData;

    if (!username || !email || !password) {
      return NextResponse.json(
        { error: 'Username, email, and password are required' },
        { status: 400 }
      );
    }

    

    const user = await registerUser(userData);

    return NextResponse.json(
      { user, message: 'User created successfully' },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to register user' },
      { status: 400 }
    );
  }
}

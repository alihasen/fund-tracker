import { NextRequest, NextResponse } from 'next/server';
import { getGroup } from '@/lib/db';
import { createToken, comparePassword } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { groupId, password } = await request.json();

    if (!groupId || !password) {
      return NextResponse.json(
        { error: 'Group ID and password are required' },
        { status: 400 }
      );
    }

    const group = await getGroup(groupId);
    if (!group) {
      return NextResponse.json(
        { error: 'Group not found' },
        { status: 404 }
      );
    }

    const isValid = await comparePassword(password, group.adminPassword);
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid password' },
        { status: 401 }
      );
    }

    const token = await createToken(groupId);

    const response = NextResponse.json({
      success: true,
      groupId,
      theme: group.theme
    });

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 // 24 hours
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

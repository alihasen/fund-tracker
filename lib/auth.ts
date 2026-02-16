import { SignJWT, jwtVerify } from 'jose';

const SECRET_KEY = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-secret-key-change-in-production'
);

export async function createToken(groupId: string): Promise<string> {
  const token = await new SignJWT({ groupId })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(SECRET_KEY);

  return token;
}

export async function verifyToken(token: string): Promise<{ groupId: string } | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    return payload as { groupId: string };
  } catch (error) {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  // In a real app, use bcryptjs
  // For now, we'll use a simple hash (NOT SECURE for production)
  const bcrypt = require('bcryptjs');
  return await bcrypt.hash(password, 10);
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  // Simple comparison for demo
  // In production, use bcryptjs.compare
  const bcrypt = require('bcryptjs');
  return await bcrypt.compare(password, hash);
}

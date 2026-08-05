import { db } from '../db';
import { users } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export async function registerUser(input: RegisterUserInput) {
  const { name, email, password } = input;

  try {
    // Check if email already exists
    const existingUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (existingUsers.length > 0) {
      return { success: false, error: 'email sudah terdaftar', statusCode: 400 };
    }

    // Hash password with bcrypt using Bun native API
    const hashedPassword = await Bun.password.hash(password, {
      algorithm: 'bcrypt',
      cost: 10,
    });

    // Insert user into database
    await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
    });

    return { success: true, data: 'ok', statusCode: 200 };
  } catch (error: any) {
    console.error('Error registering user:', error);
    return { success: false, error: error.message || 'Internal server error', statusCode: 500 };
  }
}

import { db } from '../db';
import { users, session } from '../db/schema';
import { eq } from 'drizzle-orm';

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserInput {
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

export async function loginUser(input: LoginUserInput) {
  const { email, password } = input;

  try {
    // Check if user exists
    const foundUsers = await db.select().from(users).where(eq(users.email, email)).limit(1);
    if (foundUsers.length === 0) {
      return { success: false, error: 'email atau password salah', statusCode: 400 };
    }

    const user = foundUsers[0];

    // Verify password with bcrypt using Bun native API
    const isPasswordValid = await Bun.password.verify(password, user.password);
    if (!isPasswordValid) {
      return { success: false, error: 'email atau password salah', statusCode: 400 };
    }

    // Generate token UUID
    const token = crypto.randomUUID();

    // Save session to database
    await db.insert(session).values({
      token,
      userId: user.id,
    });

    return { success: true, data: token, statusCode: 200 };
  } catch (error: any) {
    console.error('Error logging in user:', error);
    return { success: false, error: error.message || 'Internal server error', statusCode: 500 };
  }
}

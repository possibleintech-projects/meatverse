import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { authConfig } from '@/lib/auth/auth.config';
import { findAdminByEmail } from '@/lib/db/admins';

export { isAdminRole } from '@/lib/auth/auth.config';

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(1),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      id: 'credentials',
      name: 'Admin',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(raw) {
        const parsed = credentialsSchema.safeParse(raw);
        if (!parsed.success) return null;
        const admin = await findAdminByEmail(parsed.data.email);
        if (!admin) return null;
        const valid = await bcrypt.compare(parsed.data.password, admin.password_hash);
        if (!valid) return null;
        return { id: admin.id, email: admin.email, name: admin.name ?? admin.email, role: admin.role };
      },
    }),
  ],
});

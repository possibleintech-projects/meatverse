/**
 * Prints a bcrypt hash for ADMIN_PASSWORD_HASH. The password is never stored.
 *   npm run admin:hash -- "your-strong-password"
 */
import bcrypt from 'bcryptjs';

const password = process.argv[2];
if (!password || password.length < 10) {
  console.error('Usage: npm run admin:hash -- "password"  (at least 10 characters)');
  process.exit(1);
}

// Single quotes keep the $ signs literal when pasted into .env.local.
console.log(`ADMIN_PASSWORD_HASH='${bcrypt.hashSync(password, 12)}'`);

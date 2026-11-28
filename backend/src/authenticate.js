// Verifies credentials against MongoDB and records the latest successful sign-in.
import { isEmail, isPassword, normalizeEmail } from '../../shared/validation.js';
import { verifyPassword } from './passwords.js';

// A missing account incurs the same password-hashing work as a known account.
const dummyHash = `${'0'.repeat(32)}:${'0'.repeat(128)}`;

export function createAuthenticator(users) {
  return async function authenticate(credentials) {
    const { email, password } = credentials ?? {};
    if (!isEmail(email) || !isPassword(password)) return null;

    const user = await users.findOne({ email: normalizeEmail(email) });
    const passwordMatches = await verifyPassword(password, user?.passwordHash ?? dummyHash);
    if (!user || !passwordMatches) return null;

    const update = await users.updateOne({ _id: user._id }, { $max: { lastLoginAt: new Date() } });
    if (update.matchedCount === 0) return null;

    return { email: user.email, firstName: user.firstName, lastName: user.lastName };
  };
}

// Shared input rules keep browser validation and API validation consistent.
export const passwordRequirements =
  'Use at least 8 characters, an uppercase letter, a digit, and a symbol such as ! or #.';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u;
const specialCharacter = /[!#$%&()*+,\-./:;<=>?@[\]\\^_{|}~]/u;

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isEmail(email) {
  return emailPattern.test(normalizeEmail(email));
}

export function isPassword(password) {
  return typeof password === 'string' && [...password].length >= 8 &&
    /[A-Z]/u.test(password) && /[0-9]/u.test(password) && specialCharacter.test(password);
}

export function isZipCode(zip) {
  return typeof zip === 'string' && zip.length === 5 && /^[0-9]{5}$/u.test(zip);
}

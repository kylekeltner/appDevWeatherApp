// Input rules shared by the React pages and the API, so both check the same things.
export const passwordRequirements =
  'Use at least 8 characters, an uppercase letter, a digit, and a symbol such as ! or #.';

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizeEmail(email));
}

export function isPassword(password) {
  return typeof password === 'string' && password.length >= 8 &&
    /[A-Z]/.test(password) && /[0-9]/.test(password) &&
    /[!#$%&()*+,\-./:;<=>?@[\]\\^_{|}~]/.test(password);
}

export function isName(name) {
  return typeof name === 'string' && name.trim().length >= 1 && name.trim().length <= 50;
}

export function isZipCode(zip) {
  return typeof zip === 'string' && /^[0-9]{5}$/.test(zip);
}

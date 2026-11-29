// Functions that check the data sent by the user.
// Each function returns a list of error messages (an empty list means "all good").

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PASSWORD_BYTES = 72;

function validateRegistration(body = {}) {
  const { name, email, password } = body;
  const errors = [];

  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
    errors.push('Name must be between 2 and 60 characters.');
  }

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()) || email.trim().length > 120) {
    errors.push('Please enter a valid email address.');
  }

  // bcrypt only reads the first 72 BYTES of a password and silently ignores the rest.
  // Letters like Hebrew or Cyrillic take 2 bytes each, so we count bytes, not characters.
  if (
    typeof password !== 'string' ||
    password.length < 8 ||
    Buffer.byteLength(password, 'utf8') > MAX_PASSWORD_BYTES
  ) {
    errors.push('Password must be 8 to 72 characters long (Hebrew and Cyrillic letters count as 2).');
  }

  return errors;
}

function validateLogin(body = {}) {
  const { email, password } = body;
  const errors = [];

  if (typeof email !== 'string' || email.trim() === '') {
    errors.push('Email is required.');
  }
  if (typeof password !== 'string' || password === '') {
    errors.push('Password is required.');
  }

  return errors;
}

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;
const MONTH_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

// "2026-02-30" looks fine but is not a real date, so we check it properly
function isRealDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    return false;
  }
  const year = Number(value.slice(0, 4));
  if (year < 2000 || year > 2100) {
    return false;
  }
  const date = new Date(value + 'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function isValidMonth(value) {
  return typeof value === 'string' && MONTH_PATTERN.test(value);
}

// Returns { errors, data }:
//   errors - list of messages (empty list means all good)
//   data   - the same values, with hourlyRate converted to a number
function validateShift(body = {}) {
  const { shiftDate, startTime, endTime } = body;
  const errors = [];

  // A form sends numbers as text ("45.5"), so we accept both
  let hourlyRate = body.hourlyRate;
  if (typeof hourlyRate === 'string' && hourlyRate.trim() !== '') {
    hourlyRate = Number(hourlyRate);
  }

  if (!isRealDate(shiftDate)) {
    errors.push('Date must be a real date in YYYY-MM-DD format (years 2000-2100).');
  }

  const startIsValid = typeof startTime === 'string' && TIME_PATTERN.test(startTime);
  const endIsValid = typeof endTime === 'string' && TIME_PATTERN.test(endTime);
  if (!startIsValid) {
    errors.push('Start time must be in HH:MM format.');
  }
  if (!endIsValid) {
    errors.push('End time must be in HH:MM format.');
  }
  if (startIsValid && endIsValid && startTime === endTime) {
    errors.push('Start time and end time cannot be the same.');
  }

  // At most 2 decimals, e.g. 45.50 is fine, 45.555 is not
  const hasTwoDecimalsAtMost =
    typeof hourlyRate === 'number' && Math.abs(hourlyRate * 100 - Math.round(hourlyRate * 100)) < 1e-6;
  if (
    typeof hourlyRate !== 'number' ||
    !Number.isFinite(hourlyRate) ||
    hourlyRate <= 0 ||
    hourlyRate > 1000 ||
    !hasTwoDecimalsAtMost
  ) {
    errors.push('Hourly rate must be greater than 0 and at most 1000, with up to 2 decimals.');
  }

  return { errors, data: { shiftDate, startTime, endTime, hourlyRate } };
}

module.exports = { validateRegistration, validateLogin, validateShift, isValidMonth };

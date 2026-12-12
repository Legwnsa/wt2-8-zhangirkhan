const DEFAULT_FALL_ASLEEP = 15;
const MIN_FALL_ASLEEP = 0;
const MAX_FALL_ASLEEP = 120;

const TIME_REGEX = /^([01]\d|2[0-3]):([0-5]\d)$/;
const INTEGER_REGEX = /^\d+$/;

function validate(raw) {
  const errors = {};
  const values = {};

  const wakeTime = raw.wakeTime === undefined ? '' : String(raw.wakeTime).trim();
  if (wakeTime === '') {
    errors.wakeTime = 'Wake-up time is required';
  } else if (!TIME_REGEX.test(wakeTime)) {
    errors.wakeTime = 'Wake-up time must be in the format HH:MM (00:00 - 23:59)';
  } else {
    values.wakeTime = wakeTime;
  }

  if (raw.fallAsleepMinutes === undefined) {
    values.fallAsleepMinutes = DEFAULT_FALL_ASLEEP;
  } else {
    const text = String(raw.fallAsleepMinutes).trim();
    if (text === '') {
      errors.fallAsleepMinutes = 'Time to fall asleep is required';
    } else if (!INTEGER_REGEX.test(text)) {
      errors.fallAsleepMinutes = 'Time to fall asleep must be a whole number';
    } else {
      const number = Number(text);
      if (number < MIN_FALL_ASLEEP || number > MAX_FALL_ASLEEP) {
        errors.fallAsleepMinutes = `Time to fall asleep must be between ${MIN_FALL_ASLEEP} and ${MAX_FALL_ASLEEP} min`;
      } else {
        values.fallAsleepMinutes = number;
      }
    }
  }

  return { ok: Object.keys(errors).length === 0, values, errors };
}

module.exports = { validate, DEFAULT_FALL_ASLEEP, MIN_FALL_ASLEEP, MAX_FALL_ASLEEP };
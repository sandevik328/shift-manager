// Calculates how long a shift lasts and how much it earns.
// Times are strings like "22:00". Everything is calculated in whole minutes,
// which avoids rounding problems with fractions of an hour.

const MINUTES_IN_DAY = 24 * 60;

function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

// Night shifts: if the end time is earlier than the start time,
// the shift ends on the next day (22:00 -> 06:00 = 8 hours).
// Start and end are never equal (the validator rejects that).
function calculateDurationMinutes(startTime, endTime) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  if (end > start) {
    return end - start;
  }
  return end + MINUTES_IN_DAY - start;
}

// Base earnings in ILS, rounded to agorot (2 decimals)
function calculateEarnings(durationMinutes, hourlyRate) {
  return Math.round((durationMinutes * hourlyRate * 100) / 60) / 100;
}

module.exports = { calculateDurationMinutes, calculateEarnings };

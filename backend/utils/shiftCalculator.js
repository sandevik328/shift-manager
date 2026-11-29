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

// Base earnings in ILS, rounded to agorot (2 decimals).
// We count in whole agorot (45.55 ILS -> 4555): a computer cannot store numbers
// like 0.1 exactly, and with fractions 157.605 could be rounded down to 157.60.
function calculateEarnings(durationMinutes, hourlyRate) {
  const rateInAgorot = Math.round(hourlyRate * 100);
  const earningsInAgorot = Math.round((durationMinutes * rateInAgorot) / 60);
  return earningsInAgorot / 100;
}

module.exports = { calculateDurationMinutes, calculateEarnings };

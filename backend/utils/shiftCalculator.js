const MINUTES_IN_DAY = 24 * 60;

function timeToMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function calculateDurationMinutes(startTime, endTime) {
  const start = timeToMinutes(startTime);
  const end = timeToMinutes(endTime);

  if (end > start) {
    return end - start;
  }
  return end + MINUTES_IN_DAY - start;
}

function calculateEarnings(durationMinutes, hourlyRate) {
  const rateInAgorot = Math.round(hourlyRate * 100);
  const earningsInAgorot = Math.round((durationMinutes * rateInAgorot) / 60);
  return earningsInAgorot / 100;
}

module.exports = { calculateDurationMinutes, calculateEarnings };

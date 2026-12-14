const cycle_minutes = 90;
const minutes_in_day = 24 * 60;

const OPTIONS = [
  { cycles: 6, category: 'full', label: 'Full rest(6)' },
  { cycles: 5, category: 'good', label: 'Good(5)' },
  { cycles: 4, category: 'minimum', label: 'Minimum(<5)' },
];

function pad(n) {
  return String(n).padStart(2, '0');
}

function formatTime(totalMinutes) {
  return `${pad(Math.floor(totalMinutes / 60))}:${pad(totalMinutes % 60)}`;
}

function calculate({ wakeTime, fallAsleepMinutes }) {
  const [hours, minutes] = wakeTime.split(':').map(Number);
  const wakeTotal = hours * 60 + minutes;

  const bedtimes = OPTIONS.map((option) => {
    const sleepMinutes = option.cycles * cycle_minutes;
    let bed = (wakeTotal - sleepMinutes - fallAsleepMinutes) % minutes_in_day;
    if (bed < 0) bed += minutes_in_day;

    return {
      cycles: option.cycles,
      bedtime: formatTime(bed),
      sleepHours: sleepMinutes / 60,
      category: option.category,
      label: option.label,
    };
  });

  return { bedtimes };
}

module.exports = { calculate, cycle_minutes };

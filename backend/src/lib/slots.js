function hourLabel(hour) {
  const pad = (h) => String(h).padStart(2, '0');
  return `${pad(hour)}:00 - ${pad(hour + 1)}:00`;
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return false;
  const parsed = new Date(`${value}T00:00:00`);
  return !Number.isNaN(parsed.getTime());
}

module.exports = { hourLabel, isValidDate };

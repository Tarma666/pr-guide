export function getTripProgress(startDate, endDate, today = new Date()) {
  const start = new Date(startDate);
  start.setHours(0, 0, 0, 0);

  const end = new Date(endDate);
  end.setHours(23, 59, 59, 999);

  const current = new Date(today);

  const diffTime = Math.abs(end - start);
  const totalDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // includes start day to end day?
  // Actually, totalDays = (end - start) in days. 
  // Let's do it safer:
  const startOnlyDate = new Date(start.getFullYear(), start.getMonth(), start.getDate());
  const endOnlyDate = new Date(end.getFullYear(), end.getMonth(), end.getDate());
  const totalD = Math.round((endOnlyDate - startOnlyDate) / (1000 * 60 * 60 * 24)) + 1;

  if (current < start) {
    return { status: 'upcoming', dayNumber: null, totalDays: totalD };
  } else if (current > end) {
    return { status: 'past', dayNumber: null, totalDays: totalD };
  } else {
    const currentOnlyDate = new Date(current.getFullYear(), current.getMonth(), current.getDate());
    const dayN = Math.round((currentOnlyDate - startOnlyDate) / (1000 * 60 * 60 * 24)) + 1;
    return { status: 'ongoing', dayNumber: dayN, totalDays: totalD };
  }
}

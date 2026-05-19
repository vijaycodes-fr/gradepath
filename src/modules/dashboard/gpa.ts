export const courseGpa = (totalMarks: number): number => {
  const score = Number.isFinite(totalMarks) ? Number(totalMarks) : 0;
  // Simple 10-point scale: 100 -> 10, 0 -> 0, capped within range.
  return Math.max(0, Math.min(10, score / 10));
};

export const computeGpa = (totals: number[]): number => {
  if (!totals.length) return 0;
  const sum = totals.reduce((acc, val) => acc + courseGpa(val), 0);
  return Number((sum / totals.length).toFixed(2));
};

export const computeCgpa = (totals: number[]): number => {
  // With no semester/credit weights available, CGPA = average of course GPAs.
  return computeGpa(totals);
};
















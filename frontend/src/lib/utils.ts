export function formatCurrency(amount: number | string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatDate(dateString: string | undefined | null): string {
  if (!dateString) return 'Invalid date';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return 'Invalid date';
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export function formatShortDate(dateString: string | undefined | null): { month: string; day: string } {
  if (!dateString) return { month: '---', day: '---' };
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return { month: '---', day: '---' };
  const month = date.toLocaleString('en-IN', { month: 'short' }).toUpperCase();
  const day = date.getDate().toString();
  return { month, day };
}
import { env } from '../config/env.js';

const DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

export function daysInMonth(year: number, month1To12: number): number {
  switch (month1To12) {
    case 2:
      return isLeapYear(year) ? 29 : 28;
    case 4:
    case 6:
    case 9:
    case 11:
      return 30;
    default:
      return 31;
  }
}

export function isValidCalendarDate(dateStr: string): boolean {
  const match = DATE_REGEX.exec(dateStr);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;
  if (day < 1 || day > daysInMonth(year, month)) return false;

  return true;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatYMD(year: number, month1To12: number, day: number): string {
  return `${year}-${pad2(month1To12)}-${pad2(day)}`;
}

/**
 * Returns today's calendar date (YYYY-MM-DD) in the configured application timezone
 * (default: Asia/Kolkata), independent of the server machine's local timezone.
 */
export function getTodayInTimezone(timeZone: string = env.APP_TIMEZONE, now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;

  if (!year || !month || !day) {
    throw new Error(`Unable to determine current date for timezone ${timeZone}`);
  }

  return `${year}-${month}-${day}`;
}

export function isFutureDate(dateStr: string, timeZone: string = env.APP_TIMEZONE): boolean {
  // Lexicographic comparison is exact for valid YYYY-MM-DD calendar dates
  return dateStr > getTodayInTimezone(timeZone);
}

export function getMonthToDateRange(dateStr: string): {
  startDate: string;
  endDate: string;
  label: string;
} {
  const [yearStr, monthStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  return {
    startDate: formatYMD(year, month, 1),
    endDate: dateStr,
    label: `${MONTH_NAMES[month - 1]} ${year} (to date)`,
  };
}

export function getPreviousMonthRange(dateStr: string): {
  startDate: string;
  endDate: string;
  label: string;
} {
  const [yearStr, monthStr] = dateStr.split('-');
  let year = Number(yearStr);
  let month = Number(monthStr) - 1;

  if (month === 0) {
    month = 12;
    year -= 1;
  }

  const lastDay = daysInMonth(year, month);
  return {
    startDate: formatYMD(year, month, 1),
    endDate: formatYMD(year, month, lastDay),
    label: `${MONTH_NAMES[month - 1]} ${year}`,
  };
}

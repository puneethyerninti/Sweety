import { describe, expect, it } from 'vitest';
import {
  daysInMonth,
  getMonthToDateRange,
  getPreviousMonthRange,
  getTodayInTimezone,
  isLeapYear,
  isValidCalendarDate,
} from '../src/utils/dates.js';

describe('Date and calendar boundary utilities', () => {
  it('detects leap years accurately including century rules', () => {
    expect(isLeapYear(2024)).toBe(true);
    expect(isLeapYear(2000)).toBe(true);
    expect(isLeapYear(1900)).toBe(false);
    expect(isLeapYear(2026)).toBe(false);
  });

  it('computes days in month for leap and non-leap Februaries', () => {
    expect(daysInMonth(2024, 2)).toBe(29);
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2026, 9)).toBe(30);
    expect(daysInMonth(2025, 12)).toBe(31);
  });

  it('validates real calendar dates strictly', () => {
    expect(isValidCalendarDate('2024-02-29')).toBe(true);
    expect(isValidCalendarDate('2026-02-29')).toBe(false);
    expect(isValidCalendarDate('2026-04-31')).toBe(false);
    expect(isValidCalendarDate('2026-13-01')).toBe(false);
    expect(isValidCalendarDate('2026-10-15')).toBe(true);
    expect(isValidCalendarDate('15-10-2026')).toBe(false);
  });

  it('handles October 15 example ranges exactly', () => {
    expect(getMonthToDateRange('2026-10-15')).toEqual({
      startDate: '2026-10-01',
      endDate: '2026-10-15',
      label: 'October 2026 (to date)',
    });
    expect(getPreviousMonthRange('2026-10-15')).toEqual({
      startDate: '2026-09-01',
      endDate: '2026-09-30',
      label: 'September 2026',
    });
  });

  it('handles January-to-December year transition', () => {
    expect(getPreviousMonthRange('2026-01-12')).toEqual({
      startDate: '2025-12-01',
      endDate: '2025-12-31',
      label: 'December 2025',
    });
  });

  it('handles leap year March -> February transition', () => {
    expect(getPreviousMonthRange('2024-03-05')).toEqual({
      startDate: '2024-02-01',
      endDate: '2024-02-29',
      label: 'February 2024',
    });
    expect(getPreviousMonthRange('2026-03-05')).toEqual({
      startDate: '2026-02-01',
      endDate: '2026-02-28',
      label: 'February 2026',
    });
  });

  it('computes today in Asia/Kolkata independently of UTC', () => {
    // 2026-12-21T20:00:00Z is 2026-12-22 01:30 IST in Asia/Kolkata
    const instant = new Date('2026-12-21T20:00:00.000Z');
    expect(getTodayInTimezone('Asia/Kolkata', instant)).toBe('2026-12-22');
    expect(getTodayInTimezone('UTC', instant)).toBe('2026-12-21');
  });
});

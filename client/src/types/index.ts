export const SLOTS = [
  'morning',
  'after_breakfast',
  'after_lunch',
  'after_dinner',
] as const;

export type ReadingSlot = (typeof SLOTS)[number];

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface Reading {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  slot: ReadingSlot;
  value: number;
  createdAt: string;
  updatedAt: string;
}

export interface AggregateStats {
  highest: number | null;
  lowest: number | null;
  average: number | null;
  count: number;
}

export interface DailyReport extends AggregateStats {
  date: string;
  readings: Reading[];
}

export interface PeriodReport extends AggregateStats {
  startDate: string;
  endDate: string;
  label: string;
}

export interface DailyTrendPoint {
  date: string;
  average: number;
  count: number;
}

export interface SlotBreakdownItem extends AggregateStats {
  slot: ReadingSlot;
}

export interface ReportsResponse {
  selectedDate: string;
  timezone: string;
  daily: DailyReport;
  monthToDate: PeriodReport;
  monthly: PeriodReport;
  trend: DailyTrendPoint[];
  slotBreakdown?: SlotBreakdownItem[];
}

export interface ApiErrorPayload {
  error: {
    code: string;
    message: string;
    fieldErrors?: Record<string, string>;
  };
}

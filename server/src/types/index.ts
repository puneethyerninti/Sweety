export const SLOTS = [
  'morning',
  'after_breakfast',
  'after_lunch',
  'after_dinner',
] as const;

export type ReadingSlot = (typeof SLOTS)[number];

export const SLOT_LABELS: Record<ReadingSlot, string> = {
  morning: 'Morning (fasting)',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export const SLOT_SHORT_LABELS: Record<ReadingSlot, string> = {
  morning: 'Morning',
  after_breakfast: 'After breakfast',
  after_lunch: 'After lunch',
  after_dinner: 'After dinner',
};

export const SLOT_ORDER: Record<ReadingSlot, number> = {
  morning: 1,
  after_breakfast: 2,
  after_lunch: 3,
  after_dinner: 4,
};

export function duplicateSlotMessage(slot: ReadingSlot): string {
  const label = SLOT_LABELS[slot];
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  return `You already have ${article} ${label} reading for this date.`;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface ReadingDTO {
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
  readings: ReadingDTO[];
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
  slotBreakdown: SlotBreakdownItem[];
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        name: string;
      };
    }
  }
}

import type { ReadingSlot } from '../types';

export interface SlotMeta {
  key: ReadingSlot;
  label: string;
  shortLabel: string;
  windowHint: string;
  order: number;
}

export const SLOT_LIST: SlotMeta[] = [
  {
    key: 'morning',
    label: 'Morning (fasting)',
    shortLabel: 'Morning',
    windowHint: 'Before first meal',
    order: 1,
  },
  {
    key: 'after_breakfast',
    label: 'After breakfast',
    shortLabel: 'After breakfast',
    windowHint: 'Post-morning meal',
    order: 2,
  },
  {
    key: 'after_lunch',
    label: 'After lunch',
    shortLabel: 'After lunch',
    windowHint: 'Post-midday meal',
    order: 3,
  },
  {
    key: 'after_dinner',
    label: 'After dinner',
    shortLabel: 'After dinner',
    windowHint: 'Post-evening meal',
    order: 4,
  },
];

export const SLOT_META: Record<ReadingSlot, SlotMeta> = {
  morning: SLOT_LIST[0],
  after_breakfast: SLOT_LIST[1],
  after_lunch: SLOT_LIST[2],
  after_dinner: SLOT_LIST[3],
};

export function duplicateSlotMessage(slot: ReadingSlot): string {
  const label = SLOT_META[slot].label;
  const article = /^[aeiou]/i.test(label) ? 'an' : 'a';
  return `You already have ${article} ${label} reading for this date.`;
}

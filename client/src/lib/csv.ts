import { SLOT_META } from './constants';
import type { Reading, ReportsResponse } from '../types';

function escapeCsv(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerCsvDownload(filename: string, rows: Array<Array<string | number | null | undefined>>) {
  const csv = rows.map((row) => row.map(escapeCsv).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadReadingsCsv(readings: Reading[], filename = 'sweety-readings.csv') {
  const header = ['Date', 'Time Slot', 'Slot Key', 'Glucose (mg/dl)'];
  const rows = readings.map((r) => [r.date, SLOT_META[r.slot].label, r.slot, r.value]);
  triggerCsvDownload(filename, [header, ...rows]);
}

export function downloadReportCsv(report: ReportsResponse) {
  const rows: Array<Array<string | number | null | undefined>> = [
    ['Report Period', 'Range / Date', 'Count', 'Lowest (mg/dl)', 'Highest (mg/dl)', 'Average (mg/dl)'],
    [
      'Daily',
      report.daily.date,
      report.daily.count,
      report.daily.lowest,
      report.daily.highest,
      report.daily.average,
    ],
    [
      'Month-to-date',
      `${report.monthToDate.startDate} to ${report.monthToDate.endDate}`,
      report.monthToDate.count,
      report.monthToDate.lowest,
      report.monthToDate.highest,
      report.monthToDate.average,
    ],
    [
      `Monthly (${report.monthly.label})`,
      `${report.monthly.startDate} to ${report.monthly.endDate}`,
      report.monthly.count,
      report.monthly.lowest,
      report.monthly.highest,
      report.monthly.average,
    ],
    [],
    ['Daily Readings', 'Date', 'Time Slot', 'Glucose (mg/dl)'],
    ...report.daily.readings.map((r) => ['', r.date, SLOT_META[r.slot].label, r.value]),
  ];
  triggerCsvDownload(`sweety-report-${report.selectedDate}.csv`, rows);
}

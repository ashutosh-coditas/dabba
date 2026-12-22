import { addDays, weekdayOf, type BusinessDate } from '@modules/platform';

/** The Monday on or before `date`. */
export function weekStartOf(date: BusinessDate): BusinessDate {
  const offsets = { mon: 0, tue: 1, wed: 2, thu: 3, fri: 4, sat: 5, sun: 6 } as const;
  return addDays(date, -offsets[weekdayOf(date)]);
}

export function isMonday(date: BusinessDate): boolean {
  return weekdayOf(date) === 'mon';
}

/** The seven dates of the week starting `weekStart`. */
export function datesOfWeek(weekStart: BusinessDate): BusinessDate[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
}

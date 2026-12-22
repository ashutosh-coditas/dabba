/**
 * Business time helpers. Instants are stored in UTC; business rules (cutoffs, windows,
 * working days) are evaluated in the business time zone (Asia/Kolkata).
 * A "business date" is a plain calendar date string, YYYY-MM-DD, in that zone.
 */
export const BUSINESS_TIME_ZONE = 'Asia/Kolkata';

export type BusinessDate = string;
export type Weekday = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

const WEEKDAYS: readonly Weekday[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isBusinessDate(value: string): value is BusinessDate {
  const match = DATE_PATTERN.exec(value);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

function assertBusinessDate(value: string): void {
  if (!isBusinessDate(value)) throw new RangeError(`Invalid business date: ${value}`);
}

function utcMidnight(date: BusinessDate): Date {
  assertBusinessDate(date);
  return new Date(`${date}T00:00:00.000Z`);
}

/** The business date (in the given zone) that contains this instant. */
export function businessDateOf(instant: Date, timeZone: string = BUSINESS_TIME_ZONE): BusinessDate {
  // The en-CA locale formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(instant);
}

function zoneOffsetMs(instant: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(instant);
  const value = (type: string): number => Number(parts.find((part) => part.type === type)?.value);
  const asUtc = Date.UTC(
    value('year'),
    value('month') - 1,
    value('day'),
    value('hour'),
    value('minute'),
    value('second'),
  );
  return asUtc - Math.floor(instant.getTime() / 1000) * 1000;
}

/** The instant at which the wall clock in `timeZone` reads `date` `time` (HH:mm). */
export function instantAt(
  date: BusinessDate,
  time: string,
  timeZone: string = BUSINESS_TIME_ZONE,
): Date {
  assertBusinessDate(date);
  const timeMatch = TIME_PATTERN.exec(time);
  if (!timeMatch) throw new RangeError(`Invalid time of day: ${time}`);
  const wall = Date.UTC(
    Number(date.slice(0, 4)),
    Number(date.slice(5, 7)) - 1,
    Number(date.slice(8, 10)),
    Number(timeMatch[1]),
    Number(timeMatch[2]),
  );
  // Two passes handle zones whose offset differs between the guess and the answer.
  let instant = wall - zoneOffsetMs(new Date(wall), timeZone);
  instant = wall - zoneOffsetMs(new Date(instant), timeZone);
  return new Date(instant);
}

export function addDays(date: BusinessDate, days: number): BusinessDate {
  const moved = utcMidnight(date);
  moved.setUTCDate(moved.getUTCDate() + days);
  return moved.toISOString().slice(0, 10);
}

export function weekdayOf(date: BusinessDate): Weekday {
  const day = WEEKDAYS[utcMidnight(date).getUTCDay()];
  if (!day) throw new RangeError(`Invalid business date: ${date}`);
  return day;
}

/** Converts a business date to the value stored in a Postgres DATE column. */
export function toDbDate(date: BusinessDate): Date {
  return utcMidnight(date);
}

/** Converts a Postgres DATE value (read back as UTC midnight) to a business date. */
export function fromDbDate(value: Date): BusinessDate {
  return value.toISOString().slice(0, 10);
}

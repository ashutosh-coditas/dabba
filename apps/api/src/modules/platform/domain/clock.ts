/**
 * The only source of "now" for business code. Never call `Date.now()` or `new Date()` in
 * domain logic: inject a Clock so tests and the demo can control time.
 * An abstract class is used so it can be an injection token and a type at once.
 */
export abstract class Clock {
  abstract now(): Date;
}

import * as fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import {
  ALLERGENS,
  DIETS,
  conflictingAllergens,
  isDietCompatible,
  isSafeFor,
  normaliseAllergens,
  type DietaryNeeds,
  type DishTraits,
} from '../domain/diet';
import { datesOfWeek, isMonday, weekStartOf } from '../domain/week';

const dish = (
  diet: DishTraits['diet'],
  noOnionGarlic = false,
  allergens: string[] = [],
): DishTraits => ({
  diet,
  noOnionGarlic,
  allergens,
});
const needs = (
  diet: DietaryNeeds['diet'],
  noOnionGarlic = false,
  allergens: string[] = [],
): DietaryNeeds => ({ diet, noOnionGarlic, allergens });

describe('diet compatibility', () => {
  it('a customer with no restriction accepts every dish', () => {
    for (const d of DIETS) expect(isDietCompatible(dish(d), needs('non_veg'))).toBe(true);
  });

  it('a vegetarian accepts veg and jain, not non-veg', () => {
    expect(isDietCompatible(dish('veg'), needs('veg'))).toBe(true);
    expect(isDietCompatible(dish('jain'), needs('veg'))).toBe(true);
    expect(isDietCompatible(dish('non_veg'), needs('veg'))).toBe(false);
  });

  it('a Jain customer accepts only Jain dishes', () => {
    expect(isDietCompatible(dish('jain'), needs('jain'))).toBe(true);
    expect(isDietCompatible(dish('veg'), needs('jain'))).toBe(false);
    expect(isDietCompatible(dish('non_veg'), needs('jain'))).toBe(false);
  });

  it('no onion or garlic needs a tagged or Jain dish', () => {
    expect(isDietCompatible(dish('veg', false), needs('veg', true))).toBe(false);
    expect(isDietCompatible(dish('veg', true), needs('veg', true))).toBe(true);
    expect(isDietCompatible(dish('jain', false), needs('veg', true))).toBe(true);
    expect(isDietCompatible(dish('non_veg', true), needs('non_veg', true))).toBe(true);
    expect(isDietCompatible(dish('non_veg', false), needs('non_veg', true))).toBe(false);
  });

  it('a Jain dish satisfies every diet need; a non-veg dish satisfies only an open one (property)', () => {
    const anyNeeds = fc.record({
      diet: fc.constantFrom(...DIETS),
      noOnionGarlic: fc.boolean(),
      allergens: fc.constant<string[]>([]),
    });
    fc.assert(
      fc.property(anyNeeds, (n) => {
        expect(isDietCompatible(dish('jain'), n)).toBe(true);
        if (n.diet !== 'non_veg') expect(isDietCompatible(dish('non_veg', true), n)).toBe(false);
      }),
    );
  });
});

describe('allergens (a hard block, BR-020)', () => {
  it('finds the overlap, sorted and without duplicates', () => {
    expect(conflictingAllergens(['soy', 'peanut', 'peanut'], ['peanut', 'milk', 'soy'])).toEqual([
      'peanut',
      'soy',
    ]);
    expect(conflictingAllergens(['milk'], [])).toEqual([]);
    expect(conflictingAllergens([], ['peanut'])).toEqual([]);
  });

  it('a dish is safe only when diet fits and nothing overlaps', () => {
    expect(isSafeFor(dish('veg', false, ['milk']), needs('veg', false, ['peanut']))).toBe(true);
    expect(isSafeFor(dish('veg', false, ['peanut']), needs('veg', false, ['peanut']))).toBe(false);
    expect(isSafeFor(dish('non_veg', false, []), needs('veg', false, []))).toBe(false);
  });

  it('any overlap blocks, whatever the lists (property)', () => {
    const list = fc.array(fc.constantFrom(...ALLERGENS), { maxLength: 6 });
    fc.assert(
      fc.property(list, list, (dishAllergens, avoid) => {
        const overlap = dishAllergens.some((a) => avoid.includes(a));
        expect(isSafeFor(dish('veg', false, dishAllergens), needs('non_veg', false, avoid))).toBe(
          !overlap,
        );
      }),
    );
  });

  it('normalises: de-duplicates, sorts and drops unknown codes', () => {
    expect(normaliseAllergens(['soy', 'peanut', 'soy', 'bogus'])).toEqual(['peanut', 'soy']);
  });
});

describe('week helpers', () => {
  it('finds the Monday of any date', () => {
    expect(weekStartOf('2026-12-21')).toBe('2026-12-21'); // Monday
    expect(weekStartOf('2026-12-22')).toBe('2026-12-21');
    expect(weekStartOf('2026-12-27')).toBe('2026-12-21'); // Sunday
    expect(weekStartOf('2026-12-28')).toBe('2026-12-28');
    expect(weekStartOf('2027-01-01')).toBe('2026-12-28'); // across the year end
  });

  it('knows Mondays and lists the seven days', () => {
    expect(isMonday('2026-12-21')).toBe(true);
    expect(isMonday('2026-12-22')).toBe(false);
    expect(datesOfWeek('2026-12-28')).toEqual([
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
      '2027-01-03',
    ]);
  });
});

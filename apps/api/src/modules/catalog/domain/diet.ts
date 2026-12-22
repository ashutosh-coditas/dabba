/**
 * Diet and allergen rules shared by the catalog, subscriptions and meal orders.
 * Allergens are a hard block (BR-020): a dish that conflicts is never offered.
 */

/** From open to strict. A customer who eats `veg` accepts `veg` and `jain` dishes. */
export const DIETS = ['non_veg', 'veg', 'jain'] as const;
export type DietCategory = (typeof DIETS)[number];

/** Fixed list. The database checks the same list; a test keeps them in step. */
export const ALLERGENS = [
  'peanut',
  'tree_nut',
  'milk',
  'egg',
  'gluten',
  'soy',
  'fish',
  'shellfish',
  'sesame',
  'mustard',
] as const;
export type Allergen = (typeof ALLERGENS)[number];

export function isAllergen(value: string): value is Allergen {
  return (ALLERGENS as readonly string[]).includes(value);
}

export interface DishTraits {
  diet: DietCategory;
  noOnionGarlic: boolean;
  allergens: readonly string[];
}

export interface DietaryNeeds {
  /** `non_veg` means no restriction. */
  diet: DietCategory;
  noOnionGarlic: boolean;
  allergens: readonly string[];
}

/** Sorted, de-duplicated allergen codes (so equal sets compare equal). */
export function normaliseAllergens(allergens: readonly string[]): Allergen[] {
  return [...new Set(allergens)].filter(isAllergen).sort();
}

/** Whether the dish respects the customer's diet and onion and garlic preference. */
export function isDietCompatible(dish: DishTraits, needs: DietaryNeeds): boolean {
  if (needs.diet === 'veg' && dish.diet === 'non_veg') return false;
  if (needs.diet === 'jain' && dish.diet !== 'jain') return false;
  if (needs.noOnionGarlic && !(dish.noOnionGarlic || dish.diet === 'jain')) return false;
  return true;
}

/** The allergens in the dish that the customer must avoid. */
export function conflictingAllergens(
  dishAllergens: readonly string[],
  customerAllergens: readonly string[],
): string[] {
  const avoid = new Set(customerAllergens);
  return [...new Set(dishAllergens)].filter((allergen) => avoid.has(allergen)).sort();
}

/** True only when the diet fits and there is no allergen overlap. */
export function isSafeFor(dish: DishTraits, needs: DietaryNeeds): boolean {
  return (
    isDietCompatible(dish, needs) &&
    conflictingAllergens(dish.allergens, needs.allergens).length === 0
  );
}

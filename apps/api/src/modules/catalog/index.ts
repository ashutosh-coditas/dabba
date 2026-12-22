// Public interface of this module. Other modules import only from here (`@modules/catalog`).
export { CatalogModule } from './catalog.module';
export { AreaService } from './application/area.service';
export { CookService, type CookView } from './application/cook.service';
export { MenuService, type MenuItemView, type MenuView } from './application/menu.service';
export { CapacityService, type CapacityView } from './application/capacity.service';
export { DishService, type DishView } from './application/dish.service';
export {
  ALLERGENS,
  DIETS,
  conflictingAllergens,
  isAllergen,
  isDietCompatible,
  isSafeFor,
  normaliseAllergens,
  type Allergen,
  type DietCategory,
  type DietaryNeeds,
  type DishTraits,
} from './domain/diet';
export { CookCapacityMax, MaxDishPricePaise } from './domain/catalog-settings';
export { datesOfWeek, isMonday, weekStartOf } from './domain/week';

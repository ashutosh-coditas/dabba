import { Module } from '@nestjs/common';
import { SettingsRegistry } from '@modules/platform';
import { IdentityModule } from '@modules/identity';
import { CatalogController } from './api/catalog.controller';
import { CookStudioController } from './api/cook-studio.controller';
import { AreaService } from './application/area.service';
import { CapacityService } from './application/capacity.service';
import { CookService } from './application/cook.service';
import { DishService } from './application/dish.service';
import { MenuService } from './application/menu.service';
import { catalogSettings } from './domain/catalog-settings';

@Module({
  imports: [IdentityModule],
  controllers: [CatalogController, CookStudioController],
  providers: [AreaService, CookService, DishService, MenuService, CapacityService],
  exports: [AreaService, CookService, MenuService, CapacityService, DishService],
})
export class CatalogModule {
  constructor(registry: SettingsRegistry) {
    registry.registerAll(catalogSettings);
  }
}

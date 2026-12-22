-- CreateEnum
CREATE TYPE "cook_status" AS ENUM ('pending', 'active', 'suspended');

-- CreateEnum
CREATE TYPE "diet_category" AS ENUM ('non_veg', 'veg', 'jain');

-- CreateEnum
CREATE TYPE "menu_status" AS ENUM ('draft', 'published');

-- CreateTable
CREATE TABLE "kitchen_area" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kitchen_area_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cook" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "user_id" UUID NOT NULL,
    "kitchen_name" TEXT NOT NULL,
    "status" "cook_status" NOT NULL DEFAULT 'pending',
    "daily_capacity" INTEGER NOT NULL DEFAULT 20,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cook_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cook_area" (
    "cook_id" UUID NOT NULL,
    "area_id" UUID NOT NULL,

    CONSTRAINT "cook_area_pkey" PRIMARY KEY ("cook_id","area_id")
);

-- CreateTable
CREATE TABLE "dish" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cook_id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "diet" "diet_category" NOT NULL,
    "no_onion_garlic" BOOLEAN NOT NULL DEFAULT false,
    "allergens" TEXT[],
    "price_paise" INTEGER NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "dish_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "menu_week" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "cook_id" UUID NOT NULL,
    "week_start" DATE NOT NULL,
    "status" "menu_status" NOT NULL DEFAULT 'draft',
    "published_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "menu_week_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "menu_item" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "menu_week_id" UUID NOT NULL,
    "service_date" DATE NOT NULL,
    "dish_id" UUID NOT NULL,
    "dish_name" TEXT NOT NULL,
    "diet" "diet_category" NOT NULL,
    "no_onion_garlic" BOOLEAN NOT NULL,
    "allergens" TEXT[],
    "price_paise" INTEGER NOT NULL,

    CONSTRAINT "menu_item_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cook_capacity_day" (
    "cook_id" UUID NOT NULL,
    "service_date" DATE NOT NULL,
    "capacity" INTEGER NOT NULL,
    "reserved" INTEGER NOT NULL DEFAULT 0,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cook_capacity_day_pkey" PRIMARY KEY ("cook_id","service_date")
);

-- CreateIndex
CREATE UNIQUE INDEX "kitchen_area_code_key" ON "kitchen_area"("code");

-- CreateIndex
CREATE UNIQUE INDEX "cook_user_id_key" ON "cook"("user_id");

-- CreateIndex
CREATE INDEX "cook_area_area_id_idx" ON "cook_area"("area_id");

-- CreateIndex
CREATE INDEX "dish_cook_id_idx" ON "dish"("cook_id");

-- CreateIndex
CREATE UNIQUE INDEX "menu_week_cook_id_week_start_key" ON "menu_week"("cook_id", "week_start");

-- CreateIndex
CREATE INDEX "menu_item_dish_id_idx" ON "menu_item"("dish_id");

-- CreateIndex
CREATE UNIQUE INDEX "menu_item_menu_week_id_service_date_key" ON "menu_item"("menu_week_id", "service_date");

-- AddForeignKey
ALTER TABLE "cook" ADD CONSTRAINT "cook_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "app_user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cook_area" ADD CONSTRAINT "cook_area_cook_id_fkey" FOREIGN KEY ("cook_id") REFERENCES "cook"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cook_area" ADD CONSTRAINT "cook_area_area_id_fkey" FOREIGN KEY ("area_id") REFERENCES "kitchen_area"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dish" ADD CONSTRAINT "dish_cook_id_fkey" FOREIGN KEY ("cook_id") REFERENCES "cook"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menu_week" ADD CONSTRAINT "menu_week_cook_id_fkey" FOREIGN KEY ("cook_id") REFERENCES "cook"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menu_item" ADD CONSTRAINT "menu_item_menu_week_id_fkey" FOREIGN KEY ("menu_week_id") REFERENCES "menu_week"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "menu_item" ADD CONSTRAINT "menu_item_dish_id_fkey" FOREIGN KEY ("dish_id") REFERENCES "dish"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cook_capacity_day" ADD CONSTRAINT "cook_capacity_day_cook_id_fkey" FOREIGN KEY ("cook_id") REFERENCES "cook"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Fixed allergen list (kept in step with ALLERGENS in modules/catalog/domain/diet.ts; a test checks it).
ALTER TABLE "dish" ADD CONSTRAINT "dish_allergens_known" CHECK (
  allergens <@ ARRAY['peanut','tree_nut','milk','egg','gluten','soy','fish','shellfish','sesame','mustard']::text[]
);
ALTER TABLE "menu_item" ADD CONSTRAINT "menu_item_allergens_known" CHECK (
  allergens <@ ARRAY['peanut','tree_nut','milk','egg','gluten','soy','fish','shellfish','sesame','mustard']::text[]
);

-- Prices are whole paise and positive (CAT-003). Capacity is never negative or over-reserved (CAT-002).
ALTER TABLE "dish" ADD CONSTRAINT "dish_price_positive" CHECK (price_paise > 0);
ALTER TABLE "menu_item" ADD CONSTRAINT "menu_item_price_positive" CHECK (price_paise > 0);
ALTER TABLE "cook" ADD CONSTRAINT "cook_daily_capacity_positive" CHECK (daily_capacity >= 1);
ALTER TABLE "cook_capacity_day" ADD CONSTRAINT "cook_capacity_day_not_over_reserved"
  CHECK (reserved >= 0 AND capacity >= 0 AND reserved <= capacity);

-- A menu week starts on a Monday.
ALTER TABLE "menu_week" ADD CONSTRAINT "menu_week_starts_monday" CHECK (EXTRACT(ISODOW FROM week_start) = 1);

-- Published menus are frozen: customers and orders rely on what they saw.
CREATE FUNCTION guard_menu_item() RETURNS trigger AS $$
DECLARE
  week_row menu_week%ROWTYPE;
BEGIN
  IF TG_OP = 'INSERT' THEN
    SELECT * INTO week_row FROM menu_week WHERE id = NEW.menu_week_id;
    IF week_row.status = 'published' THEN
      RAISE EXCEPTION 'A published menu cannot be changed';
    END IF;
    IF NEW.service_date < week_row.week_start OR NEW.service_date > week_row.week_start + 6 THEN
      RAISE EXCEPTION 'Service date is outside the menu week';
    END IF;
    RETURN NEW;
  END IF;

  SELECT * INTO week_row FROM menu_week WHERE id = OLD.menu_week_id;
  IF week_row.status = 'published' THEN
    RAISE EXCEPTION 'A published menu cannot be changed';
  END IF;
  IF TG_OP = 'UPDATE' THEN
    IF NEW.service_date < week_row.week_start OR NEW.service_date > week_row.week_start + 6 THEN
      RAISE EXCEPTION 'Service date is outside the menu week';
    END IF;
    RETURN NEW;
  END IF;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER menu_item_guard
  BEFORE INSERT OR UPDATE OR DELETE ON "menu_item"
  FOR EACH ROW EXECUTE FUNCTION guard_menu_item();

CREATE FUNCTION guard_menu_week() RETURNS trigger AS $$
BEGIN
  IF OLD.status = 'published' THEN
    RAISE EXCEPTION 'A published menu cannot be changed';
  END IF;
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER menu_week_guard
  BEFORE UPDATE OR DELETE ON "menu_week"
  FOR EACH ROW EXECUTE FUNCTION guard_menu_week();

ALTER TABLE `activities` ADD `slug` text;--> statement-breakpoint
ALTER TABLE `activities` ADD `title` text;--> statement-breakpoint
CREATE UNIQUE INDEX `activities_slug_unique` ON `activities` (`slug`);--> statement-breakpoint
ALTER TABLE `destinations` ADD `slug` text;--> statement-breakpoint
ALTER TABLE `destinations` ADD `title` text;--> statement-breakpoint
CREATE UNIQUE INDEX `destinations_slug_unique` ON `destinations` (`slug`);--> statement-breakpoint
ALTER TABLE `package_types` ADD `slug` text;--> statement-breakpoint
ALTER TABLE `package_types` ADD `title` text;--> statement-breakpoint
CREATE UNIQUE INDEX `package_types_slug_unique` ON `package_types` (`slug`);--> statement-breakpoint
ALTER TABLE `pricing_categories` ADD `slug` text;--> statement-breakpoint
ALTER TABLE `pricing_categories` ADD `title` text;--> statement-breakpoint
CREATE UNIQUE INDEX `pricing_categories_slug_unique` ON `pricing_categories` (`slug`);--> statement-breakpoint
ALTER TABLE `services` ADD `slug` text;--> statement-breakpoint
ALTER TABLE `services` ADD `title` text;--> statement-breakpoint
CREATE UNIQUE INDEX `services_slug_unique` ON `services` (`slug`);
CREATE TABLE `wishlist_items` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`package_id` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`package_id`) REFERENCES `packages`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `wishlist_items_user_idx` ON `wishlist_items` (`user_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `wishlist_items_user_package_unique` ON `wishlist_items` (`user_id`,`package_id`);--> statement-breakpoint
ALTER TABLE `guides` ADD `slug` text;--> statement-breakpoint
CREATE UNIQUE INDEX `guides_slug_unique` ON `guides` (`slug`);
CREATE TABLE `vehicle_inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`vehicle_id` text NOT NULL,
	`customer_name` text NOT NULL,
	`customer_email` text NOT NULL,
	`customer_phone` text,
	`travel_date` text,
	`pax` integer,
	`message` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`vehicle_id`) REFERENCES `vehicles`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `vehicle_inquiries_vehicle_idx` ON `vehicle_inquiries` (`vehicle_id`);--> statement-breakpoint
ALTER TABLE `vehicles` ADD `slug` text;--> statement-breakpoint
ALTER TABLE `vehicles` ADD `cover_image_key` text;--> statement-breakpoint
ALTER TABLE `vehicles` ADD `description` text;--> statement-breakpoint
CREATE UNIQUE INDEX `vehicles_slug_unique` ON `vehicles` (`slug`);
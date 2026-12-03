CREATE TABLE `guide_inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`guide_id` text NOT NULL,
	`customer_name` text NOT NULL,
	`customer_email` text NOT NULL,
	`customer_phone` text,
	`trip_date` text,
	`message` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`guide_id`) REFERENCES `guides`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `guide_inquiries_guide_idx` ON `guide_inquiries` (`guide_id`);--> statement-breakpoint
CREATE TABLE `guides` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`bio` text NOT NULL,
	`languages` text NOT NULL,
	`expertise` text NOT NULL,
	`years_experience` integer,
	`photo_key` text,
	`contact_email` text NOT NULL,
	`contact_phone` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `guides_status_idx` ON `guides` (`status`);--> statement-breakpoint
ALTER TABLE `packages` ADD `subcategory` text;--> statement-breakpoint
ALTER TABLE `packages` ADD `highlights` text;--> statement-breakpoint
ALTER TABLE `packages` ADD `itinerary` text;--> statement-breakpoint
ALTER TABLE `packages` ADD `cost_includes` text;--> statement-breakpoint
ALTER TABLE `packages` ADD `cost_excludes` text;--> statement-breakpoint
CREATE INDEX `packages_subcategory_idx` ON `packages` (`subcategory`);
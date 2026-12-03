CREATE TABLE `vehicle_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`max_passengers` integer,
	`daily_rate_cents` integer,
	`half_day_rate_cents` integer,
	`monthly_rate_cents` integer,
	`overnight_rate_cents` integer,
	`description` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `vehicle_categories_name_unique` ON `vehicle_categories` (`name`);--> statement-breakpoint
CREATE TABLE `vehicles` (
	`id` text PRIMARY KEY NOT NULL,
	`category_id` text,
	`vehicle_type_label` text NOT NULL,
	`title` text NOT NULL,
	`trip_type` text DEFAULT 'transfer' NOT NULL,
	`from_location` text,
	`to_location` text,
	`distance_label` text,
	`price_cents` integer NOT NULL,
	`price_unit` text DEFAULT 'vehicle' NOT NULL,
	`is_from_price` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'published' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `vehicle_categories`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `vehicles_trip_type_idx` ON `vehicles` (`trip_type`);--> statement-breakpoint
CREATE INDEX `vehicles_category_idx` ON `vehicles` (`category_id`);--> statement-breakpoint
CREATE TABLE `journal_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`created_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `journal_categories_name_unique` ON `journal_categories` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `journal_categories_slug_unique` ON `journal_categories` (`slug`);--> statement-breakpoint
CREATE TABLE `journal_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`slug` text NOT NULL,
	`excerpt` text,
	`content` text,
	`featured_image_key` text,
	`category_id` text,
	`author_name` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`published_at` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `journal_categories`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `journal_posts_slug_unique` ON `journal_posts` (`slug`);--> statement-breakpoint
CREATE INDEX `journal_posts_status_idx` ON `journal_posts` (`status`);--> statement-breakpoint
CREATE INDEX `journal_posts_category_idx` ON `journal_posts` (`category_id`);--> statement-breakpoint
CREATE TABLE `hotel_inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`hotel_id` text NOT NULL,
	`customer_name` text NOT NULL,
	`customer_email` text NOT NULL,
	`customer_phone` text,
	`check_in` text,
	`check_out` text,
	`guests` integer,
	`message` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`hotel_id`) REFERENCES `hotels`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `hotel_inquiries_hotel_idx` ON `hotel_inquiries` (`hotel_id`);--> statement-breakpoint
CREATE TABLE `hotels` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`destination` text NOT NULL,
	`star_rating` integer,
	`description` text,
	`address` text,
	`amenities` text,
	`cover_image_key` text,
	`price_per_night_cents` integer NOT NULL,
	`currency` text DEFAULT 'USD' NOT NULL,
	`status` text DEFAULT 'draft' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `hotels_slug_unique` ON `hotels` (`slug`);--> statement-breakpoint
CREATE INDEX `hotels_destination_idx` ON `hotels` (`destination`);--> statement-breakpoint
CREATE INDEX `hotels_status_idx` ON `hotels` (`status`);
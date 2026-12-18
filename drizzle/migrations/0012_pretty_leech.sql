CREATE TABLE `flight_inquiries` (
	`id` text PRIMARY KEY NOT NULL,
	`route_id` text,
	`trip_type` text DEFAULT 'one_way' NOT NULL,
	`fare_type` text DEFAULT 'regular' NOT NULL,
	`from_city` text NOT NULL,
	`to_city` text NOT NULL,
	`departure_date` text,
	`return_date` text,
	`passengers` integer,
	`customer_name` text NOT NULL,
	`customer_email` text NOT NULL,
	`customer_phone` text,
	`message` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`route_id`) REFERENCES `flight_routes`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `flight_inquiries_route_idx` ON `flight_inquiries` (`route_id`);--> statement-breakpoint
CREATE TABLE `flight_routes` (
	`id` text PRIMARY KEY NOT NULL,
	`type` text NOT NULL,
	`airline` text NOT NULL,
	`from_city` text NOT NULL,
	`from_code` text,
	`to_city` text NOT NULL,
	`to_code` text,
	`to_country` text,
	`duration_label` text,
	`cover_image_key` text,
	`price_cents` integer NOT NULL,
	`currency` text DEFAULT 'USD' NOT NULL,
	`is_from_price` integer DEFAULT true NOT NULL,
	`status` text DEFAULT 'published' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `flight_routes_type_idx` ON `flight_routes` (`type`);--> statement-breakpoint
CREATE INDEX `flight_routes_status_idx` ON `flight_routes` (`status`);--> statement-breakpoint
CREATE INDEX `flight_routes_from_city_idx` ON `flight_routes` (`from_city`);--> statement-breakpoint
CREATE INDEX `flight_routes_to_city_idx` ON `flight_routes` (`to_city`);
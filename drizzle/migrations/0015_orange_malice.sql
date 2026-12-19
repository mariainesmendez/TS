CREATE TABLE `ai_trip_budget_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`category` text NOT NULL,
	`label` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`is_estimate` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`trip_id`) REFERENCES `ai_trips`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ai_trip_budget_entries_trip_idx` ON `ai_trip_budget_entries` (`trip_id`);--> statement-breakpoint
CREATE TABLE `ai_trip_days` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`day_number` integer NOT NULL,
	`date` integer,
	`destination` text NOT NULL,
	`title` text NOT NULL,
	`morning_activities_json` text NOT NULL,
	`afternoon_activities_json` text NOT NULL,
	`evening_activities_json` text NOT NULL,
	`recommended_transport` text,
	`travel_distance_km` integer,
	`estimated_travel_minutes` integer,
	`accommodation_recommendation` text,
	`daily_budget_cents` integer DEFAULT 0 NOT NULL,
	`travel_tips` text,
	`user_notes` text,
	`position` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`trip_id`) REFERENCES `ai_trips`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ai_trip_days_trip_idx` ON `ai_trip_days` (`trip_id`);--> statement-breakpoint
CREATE TABLE `ai_trip_messages` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`role` text NOT NULL,
	`content` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`trip_id`) REFERENCES `ai_trips`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ai_trip_messages_trip_idx` ON `ai_trip_messages` (`trip_id`);--> statement-breakpoint
CREATE TABLE `ai_trip_recommendations` (
	`id` text PRIMARY KEY NOT NULL,
	`trip_id` text NOT NULL,
	`day_id` text,
	`category` text NOT NULL,
	`listing_id` text NOT NULL,
	`title` text NOT NULL,
	`image_url` text,
	`price_cents` integer,
	`href` text NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`trip_id`) REFERENCES `ai_trips`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`day_id`) REFERENCES `ai_trip_days`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `ai_trip_recommendations_trip_idx` ON `ai_trip_recommendations` (`trip_id`);--> statement-breakpoint
CREATE INDEX `ai_trip_recommendations_day_idx` ON `ai_trip_recommendations` (`day_id`);--> statement-breakpoint
CREATE TABLE `ai_trips` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text,
	`share_slug` text,
	`title` text NOT NULL,
	`status` text DEFAULT 'generating' NOT NULL,
	`failure_reason` text,
	`destinations_json` text NOT NULL,
	`start_date` integer,
	`end_date` integer,
	`flexible_dates` integer DEFAULT false NOT NULL,
	`departure_city` text,
	`adults` integer DEFAULT 1 NOT NULL,
	`children` integer DEFAULT 0 NOT NULL,
	`traveler_type` text DEFAULT 'solo' NOT NULL,
	`budget_tier` text DEFAULT 'standard' NOT NULL,
	`budget_amount_cents` integer,
	`budget_currency` text DEFAULT 'NPR' NOT NULL,
	`budget_scope` text DEFAULT 'total' NOT NULL,
	`interests_json` text NOT NULL,
	`transport_preference` text,
	`accommodation_preference` text,
	`additional_preferences_json` text,
	`estimated_total_budget_cents` integer,
	`travel_style` text,
	`duration_days` integer,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `ai_trips_share_slug_unique` ON `ai_trips` (`share_slug`);--> statement-breakpoint
CREATE INDEX `ai_trips_user_idx` ON `ai_trips` (`user_id`);
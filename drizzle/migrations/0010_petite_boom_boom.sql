PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_guides` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text,
	`name` text NOT NULL,
	`type` text NOT NULL,
	`bio` text NOT NULL,
	`languages` text NOT NULL,
	`expertise` text NOT NULL,
	`years_experience` integer,
	`photo_key` text,
	`contact_email` text,
	`contact_phone` text,
	`status` text DEFAULT 'pending' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_guides`("id", "slug", "name", "type", "bio", "languages", "expertise", "years_experience", "photo_key", "contact_email", "contact_phone", "status", "created_at", "updated_at") SELECT "id", "slug", "name", "type", "bio", "languages", "expertise", "years_experience", "photo_key", "contact_email", "contact_phone", "status", "created_at", "updated_at" FROM `guides`;--> statement-breakpoint
DROP TABLE `guides`;--> statement-breakpoint
ALTER TABLE `__new_guides` RENAME TO `guides`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE UNIQUE INDEX `guides_slug_unique` ON `guides` (`slug`);--> statement-breakpoint
CREATE INDEX `guides_status_idx` ON `guides` (`status`);
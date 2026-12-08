ALTER TABLE `guides` ADD `category` text DEFAULT 'trekking_guide' NOT NULL;--> statement-breakpoint
ALTER TABLE `guides` ADD `gender` text DEFAULT 'male' NOT NULL;--> statement-breakpoint
CREATE INDEX `guides_category_gender_idx` ON `guides` (`category`,`gender`,`status`);
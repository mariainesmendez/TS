CREATE TABLE `community_posts` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`author_id` text NOT NULL,
	`title` text NOT NULL,
	`body` text NOT NULL,
	`category` text DEFAULT 'general' NOT NULL,
	`view_count` integer DEFAULT 0 NOT NULL,
	`answer_count` integer DEFAULT 0 NOT NULL,
	`upvote_count` integer DEFAULT 0 NOT NULL,
	`status` text DEFAULT 'published' NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `community_posts_slug_unique` ON `community_posts` (`slug`);--> statement-breakpoint
CREATE INDEX `community_posts_category_idx` ON `community_posts` (`category`);--> statement-breakpoint
CREATE INDEX `community_posts_status_idx` ON `community_posts` (`status`);--> statement-breakpoint
CREATE INDEX `community_posts_author_idx` ON `community_posts` (`author_id`);--> statement-breakpoint
CREATE TABLE `community_replies` (
	`id` text PRIMARY KEY NOT NULL,
	`post_id` text NOT NULL,
	`author_id` text NOT NULL,
	`body` text NOT NULL,
	`upvote_count` integer DEFAULT 0 NOT NULL,
	`is_best_answer` integer DEFAULT false NOT NULL,
	`status` text DEFAULT 'published' NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`post_id`) REFERENCES `community_posts`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`author_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `community_replies_post_idx` ON `community_replies` (`post_id`);--> statement-breakpoint
CREATE TABLE `community_votes` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`value` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `user`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `community_votes_target_idx` ON `community_votes` (`target_type`,`target_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `community_votes_user_target_unique` ON `community_votes` (`user_id`,`target_type`,`target_id`);
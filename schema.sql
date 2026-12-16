CREATE TABLE `parties` (
	`code` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`expires` integer NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `by_expiry` ON `parties` (`expires`);
--> statement-breakpoint
CREATE TABLE `performers` (
	`id` text PRIMARY KEY NOT NULL,
	`public_key` text NOT NULL,
	`counter` integer NOT NULL,
	`handle` text NOT NULL,
	`address_tag` text NOT NULL,
	`nickname` text NOT NULL,
	`avatar` integer NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `account_prompts` (
	`challenge` text PRIMARY KEY NOT NULL,
	`intent` text NOT NULL,
	`handle` text NOT NULL,
	`tag` text NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `prompts_expiry` ON `account_prompts` (`expires`);--> statement-breakpoint
CREATE TABLE `account_quotas` (
	`id` text PRIMARY KEY NOT NULL,
	`used` integer NOT NULL,
	`expires` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `quota_expiry` ON `account_quotas` (`expires`);

CREATE TABLE `parties` (
	`code` text PRIMARY KEY NOT NULL,
	`version` integer NOT NULL,
	`expires` integer NOT NULL,
	`data` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `by_expiry` ON `parties` (`expires`);
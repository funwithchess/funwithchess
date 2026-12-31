CREATE TYPE "public"."review_status" AS ENUM('queued', 'ready', 'failed');--> statement-breakpoint
CREATE TABLE "reviews" (
	"color" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"finished_at" timestamp with time zone,
	"id" text PRIMARY KEY NOT NULL,
	"moments" jsonb,
	"moves" text NOT NULL,
	"status" "review_status" DEFAULT 'queued' NOT NULL
);

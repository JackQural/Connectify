CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_at" timestamp (3) with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "settings" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
INSERT INTO "settings" ("key", "value") VALUES ('validated_min_people', '10'), ('validated_min_written', '3') ON CONFLICT ("key") DO NOTHING;

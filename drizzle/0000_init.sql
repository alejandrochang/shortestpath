CREATE TYPE "public"."activity_kind" AS ENUM('Note', 'Status change', 'Message sent', 'Reply received');--> statement-breakpoint
CREATE TYPE "public"."client_stage" AS ENUM('Prospect', 'Audit', 'Build', 'Run');--> statement-breakpoint
CREATE TYPE "public"."lead_source" AS ENUM('Network', 'Outbound', 'Partner', 'Content', 'Other');--> statement-breakpoint
CREATE TYPE "public"."lead_status" AS ENUM('To contact', 'Contacted', 'Replied', 'Not now', 'Became a client');--> statement-breakpoint
CREATE TYPE "public"."priority" AS ENUM('Urgent', 'High', 'Normal', 'Low');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('New', 'In progress', 'Waiting on client', 'Closed');--> statement-breakpoint
CREATE TABLE "activity" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid,
	"lead_id" uuid,
	"kind" "activity_kind" DEFAULT 'Note' NOT NULL,
	"body" text NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "activity_has_one_parent" CHECK (num_nonnulls("activity"."request_id", "activity"."lead_id") = 1)
);
--> statement-breakpoint
CREATE TABLE "clients" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company" text NOT NULL,
	"contact_name" text NOT NULL,
	"contact_role" text,
	"email" text NOT NULL,
	"industry" text,
	"employees" integer,
	"stage" "client_stage" DEFAULT 'Prospect' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "leads" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company" text NOT NULL,
	"city" text,
	"industry" text,
	"employees" integer,
	"contact_name" text,
	"contact_role" text,
	"email" text,
	"signal" text,
	"signal_url" text,
	"source" "lead_source" DEFAULT 'Outbound' NOT NULL,
	"opener" text,
	"status" "lead_status" DEFAULT 'To contact' NOT NULL,
	"next_step" text,
	"due_on" date,
	"last_contact_on" date,
	"follow_ups" integer DEFAULT 0 NOT NULL,
	"client_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" integer GENERATED ALWAYS AS IDENTITY (sequence name "requests_number_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 101 CACHE 1),
	"client_id" uuid NOT NULL,
	"title" text NOT NULL,
	"type" text NOT NULL,
	"team_size" text,
	"status" "request_status" DEFAULT 'New' NOT NULL,
	"priority" "priority" DEFAULT 'Normal' NOT NULL,
	"next_step" text,
	"due_on" date,
	"received_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "requests_number_unique" UNIQUE("number")
);
--> statement-breakpoint
ALTER TABLE "activity" ADD CONSTRAINT "activity_request_id_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "activity" ADD CONSTRAINT "activity_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "leads" ADD CONSTRAINT "leads_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "requests" ADD CONSTRAINT "requests_client_id_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "activity_request_id" ON "activity" USING btree ("request_id","created_at");--> statement-breakpoint
CREATE INDEX "activity_lead_id" ON "activity" USING btree ("lead_id","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "clients_email_unique" ON "clients" USING btree (lower("email"));--> statement-breakpoint
CREATE INDEX "leads_status_due_on" ON "leads" USING btree ("status","due_on");--> statement-breakpoint
CREATE INDEX "requests_client_id" ON "requests" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "requests_status_due_on" ON "requests" USING btree ("status","due_on");
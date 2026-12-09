CREATE TABLE "school_progress" (
	"user_id" text NOT NULL,
	"course" text NOT NULL,
	"module" integer NOT NULL,
	"done_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "school_progress_user_id_course_module_pk" PRIMARY KEY("user_id","course","module")
);

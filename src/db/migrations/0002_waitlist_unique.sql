-- One sign-up per person per list.
CREATE UNIQUE INDEX IF NOT EXISTS waitlist_signups_email_page ON waitlist_signups (lower(email), page);

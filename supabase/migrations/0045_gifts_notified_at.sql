-- Tracks whether the activation/re-target notification actually went out.
-- Stays null if Resend/Twilio failed (e.g. before secrets are configured,
-- or a transient provider error) so the failure is visible/auditable
-- instead of silently swallowed — the gift still activates correctly
-- either way, this column is purely informational.
alter table public.gifts
  add column notified_at timestamptz;

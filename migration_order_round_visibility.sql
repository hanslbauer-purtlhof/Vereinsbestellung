-- Einmalig im Supabase SQL Editor ausführen (für bestehende Projekte).
-- Speichert den tatsächlichen Zeitpunkt, an dem eine Bestellrunde geschlossen wurde.
alter table public.rounds add column if not exists closed_at timestamptz;
alter table public.rounds add column if not exists archived_at timestamptz;

-- Bestehende geschlossene Runden bekommen einen sinnvollen Startwert.
update public.rounds
set closed_at = coalesce(closed_at, created_at)
where status = 'closed' and closed_at is null;

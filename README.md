# VereinsBestellung – MVP

Eine mobile Web-App für Vereins-Essensbestellungen. Der erste Stand enthält:
- Restaurantverwaltung und je Restaurant eine Speisekarte
- Bestellrunden mit kurzem Einladungscode / Link
- mehrere Positionen pro Person, freie Sonderwünsche
- öffentliche Bestellübersicht für alle angemeldeten Teilnehmer
- automatische Gruppierung gleicher Gerichte inklusive Sonderwunsch
- Einzelpreise und Gesamtsumme
- Admin-Anmeldung und Pflege von Restaurants/Gerichten

## Wichtige Einschränkung dieses ersten Stands

Die Oberfläche und Datenbankanbindung sind vorbereitet. Die App ist erst dann wirklich gemeinsam nutzbar, wenn ein Supabase-Projekt eingerichtet und die Zugangsdaten in `config.js` eingetragen sind. Ohne diese Einrichtung speichert sie keine Bestellungen. Dies ist noch kein fertiger Live-Dienst.

## Einrichtung (kostenloser Einstieg)

1. Ein Supabase-Konto anlegen und ein neues Projekt erstellen.
2. Im Supabase SQL Editor den gesamten Inhalt von `schema.sql` ausführen.
3. Unter Authentication → Sign In / Providers die anonyme Anmeldung aktivieren. Zusätzlich E-Mail/Passwort-Anmeldung aktiviert lassen.
4. Unter Project Settings → API die Project URL und den `anon`/publishable Key kopieren.
5. Diese beiden Werte in `config.js` eintragen. Niemals den `service_role` Key in die Website schreiben.
6. Einen Admin-Benutzer in Authentication → Users anlegen (E-Mail/Passwort).
7. Die UUID dieses Benutzers in der SQL-Konsole eintragen:
   ```sql
   insert into public.app_admins (user_id)
   values ('HIER-DIE-USER-UUID');
   ```
8. Die Dateien auf einen statischen Webhoster (z. B. Cloudflare Pages) hochladen.

## Bedienung

- Admin meldet sich über „Admin“ an.
- Restaurants anlegen.
- Restaurant auswählen und Gerichte mit Preisen anlegen.
- Jedes Mitglied kann eine Bestellrunde starten und ein Restaurant auswählen.
- Teilnehmer öffnen den Einladungslink oder geben den Code ein.
- Alle angemeldeten Teilnehmer sehen die Bestellungen. Jeder kann seine eigenen Positionen hinzufügen. In diesem MVP kann jeder seine eigenen Positionen löschen.
- Der Ersteller der Bestellrunde kann sie schließen.

## Noch nicht enthalten / vor echtem Vereinsbetrieb zu ergänzen

- Bearbeiten bestehender Bestellpositionen (derzeit löschen und neu hinzufügen)
- sichere Admin-/Teilnehmer-Einrichtung und komfortable Mitgliedereinladung
- QR-Code-Erzeugung direkt in der App
- PDF-Export
- Verhindern von Bestellungen nach abgelaufenem Bestellschluss (aktuell wird nur der Status „geschlossen“ technisch erzwungen)
- Schutz gegen doppelte Klicks und robustere Fehler-/Ladezustände
- Echtzeit-Aktualisierung auf allen Geräten
- zusätzliche RLS-Prüfungen und Test der Rechte mit mehreren Testkonten
- rechtliche Prüfung von Datenschutz/Impressum, falls öffentlich eingesetzt

## Datenschutz

Die Bestellübersicht ist absichtlich für alle Teilnehmer sichtbar. Für einen echten Einsatz sollten nur notwendige Daten (Name, Gericht, Preis, Sonderwunsch) gespeichert und alte Bestellrunden nach einer festgelegten Frist gelöscht werden.

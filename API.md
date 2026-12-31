# Events module

Discovers and creates community events.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/events` | List events ordered by start time |
| GET | `/api/events/:id` | Get one event |
| POST | `/api/events` | Create an event (optional `capacity`, defaults to 20) |
| POST | `/api/events/:id/rsvp` | RSVP `{ "userId": "..." }`; returns 409 if already registered or full |

**Domain events:** emits `events.rsvp.created`; event host receives a core notification.

**Risky rules:** `endsAt` must be later than `startsAt`; capacity is between 1 and 10,000; duplicate RSVPs are rejected; the final seat cannot be oversold within one API process. Tests: `events.service.test.ts`, `events.contract.test.ts`, `events.e2e.test.ts`, `events.capacity.test.ts`.

**Storage warning:** event and RSVP records are currently in process memory and are lost when the API restarts. The last-seat rule is atomic only inside one Node process. Replace it with a database transaction and unique (event_id, user_id) constraint before production.

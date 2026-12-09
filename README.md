# Trove Solar System API

A small, keyless API for the Trove Solar System Explorer. It combines a local reference dataset and JPL's approximate Keplerian elements with live NASA/JPL Horizons and Small-Body Database (SBDB) data.

## Deployment

- Runtime: Vercel Node.js serverless function (single catch-all function for Hobby plan compatibility).
- Node.js: 20+
- Dependencies: none
- API keys / environment variables: none required.

## Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Service status and provider list |
| GET | `/api/bodies` | Reference facts for eight planets |
| GET | `/api/bodies/detail?slug=mars` | One planet's reference facts |
| GET | `/api/positions?date=2026-12-10` | Approximate heliocentric positions |
| GET | `/api/ephemeris?target=499&start=2026-12-10&stop=2026-12-15` | JPL Horizons state vectors |
| GET | `/api/small-bodies/search?q=Apophis` | Search JPL SBDB |
| GET | `/api/small-bodies/detail?designation=99942` | One small body's data |
| GET | `/api/small-bodies/query?neo=1&limit=10` | Filter small bodies |

## Data and accuracy

- Planetary positions use the JPL approximate Keplerian elements valid for 1800–2050. The API labels these as approximate and returns an accuracy note. For precision ephemerides, use the Horizons endpoint.
- Horizons returns the provider's raw structured response together with the query metadata. Default center is the Sun, reference plane is ecliptic, reference system is J2000, and vectors are in AU and AU/day.
- Planet facts are reference values intended for exploration, not mission planning.
- Small-body search/detail/query results are live responses from JPL SBDB.
- JPL services are best-effort public services; temporary upstream failures are surfaced as HTTP errors.

## Examples

```text
GET /api/health
GET /api/bodies
GET /api/bodies/detail?slug=earth
GET /api/positions?date=2026-12-10
GET /api/ephemeris?target=499&start=2026-12-10&stop=2026-12-15&step=1%20d
GET /api/small-bodies/search?q=Apophis
GET /api/small-bodies/detail?designation=99942
GET /api/small-bodies/query?neo=1&kind=asteroid&limit=10
```

## Local tests

Run `npm test`. Tests use Node's built-in test runner and do not require external API access.

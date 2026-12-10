# Backend endpoints

This document records the backend contract the MediaVault UI expects. It is a
reference for the backend implementation; the UI does not include a mock server.

## Authentication

All endpoints below expect the existing auth header:

```
Authorization: Bearer <token>
```

`token` is read from `localStorage` by `AuthContext` and attached to every
request.

## Media filters

### `GET /`

Returns the authenticated user's paginated media, optionally filtered. The
catalog builds the URL as `${VITE_URL}/?page=<n>` plus a raw query string.

#### Score comparison parameters

The UI score range is `0..5`; values are multiplied by 2 before being sent, so
the backend receives `0..10`. Send **at most one** score comparison parameter:

| UI operator | Query parameter | Meaning                         |
| ----------- | --------------- | ------------------------------- |
| `=`         | `score`         | Exact score.                    |
| `>`         | `scoreGt`       | Strictly greater than.          |
| `>=`        | `scoreG`        | Greater than or equal.          |
| `<`         | `scoreLt`       | Strictly less than.             |
| `<=`        | `scoreL`        | Less than or equal.             |

Omit all of them for no score filter. Other supported filters keep their
existing names: `mediaType`, `language`, `from`, `to`.

#### Example

```
GET /?page=1&scoreGt=8&mediaType=movie&language=english
```

An invalid score (non-numeric or outside `0..10`) returns `400`.

## Reports

### `GET /reports`

Returns the aggregated statistics used by the Reports page.

The full URL is built as `${VITE_URL}/reports`. `VITE_URL` is
`http://localhost:5000/api/v1` by default.

#### Query parameters

Use exactly one period mode:

| Parameter   | Required      | Description                                                        |
| ----------- | ------------- | ------------------------------------------------------------------ |
| `year`      | one of        | Four-digit year, for example `2026`. The server expands it to the full calendar year. |
| `from`      | with `to`     | Start date in `YYYY-MM-DD` format, inclusive.                      |
| `to`        | with `from`   | End date in `YYYY-MM-DD` format, inclusive.                        |
| `mediaType` | no            | One of `movie`, `serie`, `anime`, `videogame`, `book`. Omit for all types. |

Sending both `year` and `from`/`to`, or sending only one side of a range, must
return `400`.

#### Response `200 OK`

```json
{
  "range": { "from": "2026-01-01", "to": "2026-12-31" },
  "mediaType": null,
  "total": 42,
  "averageScore": 7.8,
  "periods": [
    { "period": "2026-01", "count": 3, "averageScore": 7.0 },
    { "period": "2026-02", "count": 0, "averageScore": null },
    { "period": "2026-03", "count": 12, "averageScore": 8.2 }
  ],
  "mostActive": {
    "granularity": "month",
    "value": "2026-03",
    "count": 12
  },
  "topRated": [
    {
      "_id": "65f1c2a9b1e4c3d2e1f0a123",
      "name": "Example title",
      "score": 10,
      "mediaType": "movie",
      "poster": "https://example.com/poster.jpg",
      "completedDate": "2026-03-14"
    }
  ],
  "byMediaType": [
    { "mediaType": "movie", "count": 20, "averageScore": 8.1 },
    { "mediaType": "serie", "count": 22, "averageScore": 7.5 }
  ]
}
```

#### Field semantics

- `range` echoes the resolved date range. For `year` requests this is
  January 1 through December 31 of that year.
- `mediaType` echoes the filter, or `null` when all types are included.
- `total` is the number of media whose `completedDate` falls inside the range,
  respecting `mediaType`.
- `averageScore` is the mean score of media with `score > 0` only. It is
  `null` when no media in the range are rated. Scores use the backend scale
  `0..10`; the UI divides by 2 when displaying stars.
- `periods` always contains every month in the range, in chronological order,
  including months with `count: 0`. `averageScore` is `null` for months with
  no rated media. This lets the chart render a stable set of bars.
- `mostActive` is a single object whose granularity depends on the request:
  - `year` requests return `granularity: "month"` and `value: "YYYY-MM"`.
  - `from`/`to` requests return `granularity: "day"` and `value: "YYYY-MM-DD"`.
  - It is `null` when `total` is `0`.
  - Ties resolve to the earliest period or day.
- `topRated` contains at most **3** items with `score > 0`, sorted by `score`
  descending and then `completedDate` descending. It respects the date range
  and `mediaType` filter. It is an empty array when nothing is rated.
- `byMediaType` contains one row per media type in the range, respecting the
  `mediaType` filter (so a filtered request returns a single row). It is
  ordered by `count` descending.

#### Examples

Current year, all types:

```
GET /reports?year=2026
```

Whole 2025, movies only:

```
GET /reports?year=2025&mediaType=movie
```

Custom range:

```
GET /reports?from=2026-01-01&to=2026-06-10
```

Custom range, anime only:

```
GET /reports?from=2026-01-01&to=2026-06-10&mediaType=anime
```

#### Errors

| Status | Meaning                                                                 |
| ------ | ----------------------------------------------------------------------- |
| `400`  | Invalid period (both modes sent, incomplete range, `from > to`) or invalid `mediaType`. |
| `401`  | Missing, expired, or invalid token. The UI logs the user out.           |
| `500`  | Unexpected server error. The UI shows a retryable error state.          |

Error bodies may include `{ "message": "..." }`; the UI falls back to generic
messages when they are absent.

#### Notes for the backend

- Treat `completedDate` as the source of truth for "media watched".
- Filter by the calendar date, ignoring the time component.
- Keep `periods` zero-filled and ordered; do not omit empty months.
- Cap `topRated` at 3 server-side.
- Return `mostActive` based on the same filtered data as `total`.

# Updating to the v6.4.0 snapshot

This refresh uses pinned upstream [`v6.4.0-export.1`](https://github.com/dr5hn/countries-states-cities-database/releases/tag/v6.4.0-export.1), published on 7 December 2026. The [data manifest](data-manifest.json) records the source files, checksums, counts and change from the previous npm snapshot, `v5.2.0-export.1`. Package versions and upstream data versions are independent.

## Additions and relationship changes

- 250 countries, 5,327 states and 172,355 cities: 16,186 additional city IDs, with no city IDs retired.
- Two existing cities move from the US/Puerto Rico path into Puerto Rico's own country/state paths. Their IDs and coordinates remain unchanged:

| City ID | Name | Previous country/state | New country/state |
|---|---|---|---|
| 143005 | Boquerón Cabo Rojo | US / PR | PR / 023 |
| 143190 | Río Piedras | US / PR | PR / SJ |

Refresh stored country/state relationships as well as city records. See the [upstream migration bundle](https://github.com/dr5hn/countries-states-cities-database/releases/download/v6.4.0-export.1/migrations-from-v5.2.0.tar.gz) for field changes; compare them with your installed snapshot before applying them.

The postcode asset was fetched from the same pinned release and verified. Its decompressed content is byte-identical to the prior snapshot: 728,556 postal records across 117 countries. Existing package projections and source-notice requirements still apply; this update adds no county or hierarchy APIs. The hosted API, SDK and CLI are unchanged.

## Review and automation

The city count grows from 156,169 to 172,355, or 10.36%. The normal 10% guard stopped generation. The repository owner approved this specific increase on 21 December 2026, following checksum, parent-link, duplicate-ID and coordinate validation. Generation used a one-time exception for this exact city-count pair after checking the reviewed source hashes and original baseline; the original validator was restored afterward.

No threshold, workflow or runtime code is changed in this refresh. Weekly automation continues to prepare ordinary updates, and changes exceeding 10% still require review. Merging a PR labeled `data-update` can trigger the existing release workflow; preparing this candidate does not publish packages.

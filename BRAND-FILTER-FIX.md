# Unified brand filter configuration

- All 11 distinct Arabic/English brand attribute headings map to `fabric_brand`.
- The storefront display title is `براند` / `Brand`, independent from the Salla source heading.
- The Versace brand accepts both `ڤيرزاتشي` and `فيرزاتشي`, as well as `Versace`.
- The original per-category visibility, ordering and image rules remain intact. Genuine fabric-name filters (`fabric_type`) remain separate.
- The dashboard repairs existing repeated brand-title mappings on migration using the corrected starter aliases; it warns editors to preserve Salla's field headings.
- Only the category-filter module changes in the published manifest. Old modules and uploaded images are retained.

## Deployment
1. Back up both repositories and check that there have been no newer edits since the supplied snapshot.
2. Merge the publish-ready JS package into the existing `ahmadalkaid/js` repository root, retaining any newer files. Commit the matching `all.js`, `admin-state.json`, and new module together. Confirm Pages deployment.
3. Update the dashboard repository with this source package. Sync the dashboard with the published settings.
4. Verify the Thobe categories in Arabic and English. No change to the Salla loader snippet is needed.

## Verification
Run `node --test tests/unit/*.test.js`. Includes actual published-module tests of all 11 brand headings with Arabic and English titles, both Arabic spellings and English Versace. Browser UI regression suite was not run because the test environment's Chromium executable is unavailable. The existing golden snapshots are from the earlier baseline; refresh and review them in a working browser test environment before treating the changed settings as the new baseline.

# Shared SEO Drift adoption

Reuse the existing verify command, including build, local HTTP checks, numeric and SEO tests. Scan built dist offline with the canonical shared audit. Findings and drift are advisory. Existing specialist checks remain unchanged. No new network request, schedule, dependency, runtime or release gate. No deployed response, actual crawler or indexing claim. Review the actual zero-error report before accepting a baseline; known warnings must remain visible. Shared audit blob 2c82bfcc8f7aae5fb52076f455874b04b3b45791; comparator blob c3f0305f0f68032219d16366d10373f8d3d65ca0, both copied verbatim.

## Explicit directory export review

Existing public canonical and sitemap specify extensionless directory routes (without trailing slash). Adopt merged Starter PR #22 audit blob 6250cbb3aa9c95822d256de7ce0bbaf54dee4623. No URL migration, no change to generated public content, default routing or network requests. Existing baseline uses physical directory identifiers with trailing slash; the review must retain the actual new report and record the scope change before merging. Do not treat unmatched identifiers as lost pages. Temporary evidence output/PR trigger must be removed before merge.

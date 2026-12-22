# Verification

## Passed

| Check | Method and result |
| --- | --- |
| JavaScript and project files | Node syntax validation, JSON parsing and structural checks of the Mini Program route manifest and WXML templates |
| Data and local API | Five Node tests covering IDs and references, grid bounds, filtering and marker lookup, catalogue and place responses, rejected methods and unknown routes, and local resources |
| Browser workflow | Chromium loaded the loopback API, drew the schematic map, filtered points, resolved a marker to a place, opened activities and services, created a draft preview and confirmed the preview was discarded when leaving the view |
| Browser layout and network | Desktop and 390-pixel mobile widths checked. Application requests observed during the interaction run stayed on the loopback origin. |
| Reproducibility | The browser and tests use the published fixture and server entry point. The server requires no package installation. |
| Release review | Reconciled exact file allowlist, checked credential and production-configuration patterns, inspected image structure and checked for private settings, nested repositories and archives. |

The PNG images in [the screenshot directory](images/) were captured from the Chromium workflow at desktop width. They show only the portfolio interface and fixture.

## Outside the verified environment

The WeChat Developer Tools compile, desktop simulator and physical device versions were not run in this environment. The Mini Program checks cover JavaScript, JSON, template structure and its shared place logic. The verified runtime is the browser preview. The original product, its servers, map provider, real user records and service integrations were not exercised.

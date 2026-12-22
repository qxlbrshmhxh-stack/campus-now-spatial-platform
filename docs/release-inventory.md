# Release inventory

| Included paths | Purpose |
| --- | --- |
| `README.md`, `.gitignore`, `package.json`, `project.config.json` | Review entry point, local commands and guest Mini Program settings |
| `miniprogram/app.*`, `miniprogram/lib/`, `miniprogram/pages/discover/`, `miniprogram/pages/place/` | Two guest Mini Program views, loopback request client and shared place logic |
| `demo-data/campus.json` | Synthetic campus, points of interest, activities and services |
| `demo-backend/server.cjs` | Dependency-free, read-only loopback API and browser file server |
| `web-demo/` | Browser preview, schematic map and local draft view |
| `tests/` | Syntax and route checks, API tests and Chromium interaction and capture script |
| `docs/`, `docs/images/` | Evidence, design, data governance, verification and five runtime screenshots |

The package uses no environment variables for the application, so there is no environment template. The only application host is IPv4 loopback. The Mini Program configuration uses the guest-mode identifier. The shared marker selection code is adapted from the original lookup pattern and works exclusively with the demo fixture.

The release uses a new Git history. Source integrity manifests and local audit scripts are retained outside the release. See the [governance notes](privacy-and-data-governance.md) for excluded content and asset rights.

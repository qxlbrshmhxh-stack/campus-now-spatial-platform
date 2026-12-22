# Campus Now
## A location-based campus services and social interaction platform

### Project overview

Campus Now began as a student-facing WeChat Mini Program, originally known as 同学拍一下. Its creator reports having released and operated the original product. This portfolio documents the source implementation and provides a separate **Portfolio Demo** on a fictional campus. The release and operating history are based on the creator’s account. See the [evidence register](docs/evidence.md) for the limits of verification.

### Motivation and problem statement

On a campus, finding a photography setting, arranging to meet after class and collecting something from a student society are tied to particular facilities and times. A list of posts can tell students what is happening. A place-based interface can also show where to go, what is at that location and which activities or services use it. A campus is a useful setting for designing this interaction because students repeatedly move among a small set of shared spaces with distinct uses.

### Location-based services and spatial context

The original map page turns photography spot coordinates into selectable markers. Marker selection resolves a spot record, and the detail page can hand its coordinates to the native WeChat location view. Publishing forms for activities and other posts offer a place picker. Travel-related buddy posts also have separate origin and destination pickers. These interactions make place an entry point into student content and a reference for arranging a meeting or handover.

### Implemented features

| Capability | Original source evidence | Portfolio Demo |
| --- | --- | --- |
| Photography places and maps | Place markers, place and content filtering, spot detail and location hand-off | Filter points of interest, select a marker and open linked details |
| Photography bookings and campus errands | Appointment screens and requests, errand listings and order interfaces | Read-only example service cards linked to a place |
| Activities and buddy matching | Activity publishing with a place picker, companion matching and messaging interfaces | Example activity cards and an in-memory, place-linked draft |
| Travel-related posts | A carpool category in buddy posting with trip place fields | — |
| Publishing and moderation | Posting forms, a report form and moderation-facing clients including an AI review interface | Local preview using fixed options |
| Data exchange | WeChat client calls HTTP endpoints and includes a Cloud Development SDK sample | Read-only loopback HTTP API backed by a synthetic JSON fixture |

Original end-to-end flows were assessed from source. Runtime checks apply to the portfolio copy. The [evidence register](docs/evidence.md) gives the status and scope for each capability.

### System architecture

The original WeChat client combines pages, native location capabilities and HTTP requests to a service whose server implementation could not be independently verified. The portfolio uses a Mini Program client and a browser preview with one local Node.js service. The browser preview makes the spatial workflow reproducible on a desktop. See the [architecture diagrams](docs/architecture.md).

### Spatial and business data model

The original client uses identifiers and latitude/longitude when rendering spots and presenting location-aware content. Some publishing forms carry a picked place name, address and coordinates with a record. The production database schema and coordinate reference system remain unverified.

In the demo, each point has a stable place ID, a separate marker ID, a category and coordinates in a fictional 800 × 460 metre campus grid. Activities and services reference the place ID. The display converts eastings and northings to percentages and flips the vertical axis so north appears at the top. This explicit reference makes it possible to start at either a place or a record and navigate to the other.

### Technology stack

- **Original client** uses JavaScript, WXML, WXSS, a JSON route manifest, the native WeChat map and location APIs, and HTTP requests. The tree includes a WeChat Cloud Development quickstart function with the cloud SDK.
- **Portfolio Demo** uses JavaScript, native Mini Program templates, HTML/CSS and Canvas for the browser, Node.js core HTTP and JSON fixture data. The browser and Mini Program share place filtering, marker lookup and coordinate projection.
- The original service runtime, framework, persistent storage engine and production use of Cloud Development remain unverified.

### Demonstration and screenshots

Captured from the running browser preview using the synthetic fixture.

![Campus map and place list](docs/images/01-campus-discovery.png)

[Place detail](docs/images/02-place-detail.png) · [Activities](docs/images/03-activities.png) · [Campus services](docs/images/04-services.png) · [Activity draft](docs/images/05-draft-preview.png)

### Development and product iteration

The project’s local history shows marker-related work and later use of the current Campus Now name. The original implementation spans a photography map, place-linked posts and campus services. Supporting those workflows in one client raised a practical data design question. A stored photography spot has a reusable identity, whereas a meeting location picked during publishing may be recorded as a one-off label and coordinates. For the portfolio, I make location reuse explicit through stable place IDs.

### Privacy and data governance

Campus location data can reveal aspects of a person’s routine when combined with account, time or content records. The demo uses a synthetic coordinate grid, fictional people and fixed records. It runs on the loopback interface and the draft exists only in the browser view. The [data governance notes](docs/privacy-and-data-governance.md) describe the selection and exclusions.

### My contributions and AI-assisted development

I conceived and planned the product around student needs, defined the place-based discovery and campus service workflows, and used AI assistance during implementation. I directed the requirements for the product and report having taken it through release and operation. Source code and local history substantiate the implemented workflows. They provide limited evidence for attributing individual changes or assessing operating outcomes. AI assistance is part of the development account.

### Limitations and future research

The original implementation demonstrates spatial interaction at the application level. The local map offers relative positions in a schematic campus. The project record does not establish geospatial inference, routing optimisation or a measured effect on campus mobility.

A next research question would be whether pedestrian-network distance predicts which facilities students choose as meeting places better than straight-line distance. An evaluation could compare both measures with opt-in, purpose-limited observations and publish results at an aggregation level that protects student routines.

### Local setup and reproducibility

Use Node.js 22 or newer. From the repository root, run:

```sh
node demo-backend/server.cjs
```

Open [the local portfolio demo](http://127.0.0.1:4173/). Try the Photography filter, open Library Steps, follow a linked activity and preview a draft. No dependency installation, environment variables or service credentials are needed.

For **WeChat Developer Tools**, import this repository using its guest-mode project configuration, keep the mock server on port 4173 and run the desktop simulator. If local URL validation is active, disable the simulator’s request-domain check for this guest project. This setup targets desktop loopback. The verification record gives the simulator and device validation status.

```sh
node tests/check.cjs
node --test tests/demo.test.cjs
node tests/browser.cjs
```

The browser test needs Chromium, Chrome or Edge. If it is installed outside the default paths, set `CAMPUS_BROWSER` to its executable. Run the browser test with `--screenshots` to regenerate the five PNGs. See [verification](docs/verification.md) and the [release inventory](docs/release-inventory.md).

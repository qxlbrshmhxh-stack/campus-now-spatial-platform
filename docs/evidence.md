# Evidence register

Source evidence was examined locally. The paths below are relative to the original project and serve as reading locators. No original repository history, data or configuration is included in the portfolio.

## Feature evidence

| Capability | Original evidence and scope | Verification status |
| --- | --- | --- |
| Photography locations and maps | `pages/spot/spot.js` and `spot.wxml` build and display markers and filter mapped content. `pages/spot-detail/spot-detail.js` uses the native location view. | Original source implementation reviewed. Demo filter, marker selection and detail verified in a browser. |
| Photography booking | `pages/appointment-list/appointment-list.js` requests appointment data. `pages/publish/publish.js` includes appointment publishing inputs. | Original client implementation reviewed. Booking completion unverified. Demo service example verified in a browser. |
| Location-based activity | `pages/publish-activity/publish-activity.js` uses a native place picker and constructs a publishing request. Activity list and detail routes are present. | Original client implementation reviewed. Demo activity and linked place verified in a browser. |
| Buddy matching | `pages/buddy-match/buddy-match.js` contains read and write requests for matching. Companion detail and conversation routes are present. | Original client implementation reviewed. Matching outcomes unverified. |
| Errands | `pages/errand-list/errand-list.js` fetches listings and handles place-related fields. Order and publishing routes are present. | Original client implementation reviewed. Order fulfilment unverified. Demo handover example verified in a browser. |
| Travel or carpool posts | `pages/publish-buddy/publish-buddy.js` provides a carpool category, origin and destination location choices and a submission path. | Original client implementation reviewed for travel posts. Dedicated rideshare matching, routing and trip fulfilment unverified. |
| User publishing | `pages/publish/publish.js` provides place selection and submission requests. Postcard publishing and map routes show a separate place-linked content flow. | Original client implementation reviewed. Demo draft preview verified in a browser. |
| Reporting and review | `pages/report/report.js` contains report-form handling. The route manifest includes review and appeal screens. | Original client elements reviewed. Submission, review decisions and enforcement unverified. |
| AI-assisted moderation | `pages/ai-moderation-review/ai-moderation-review.js` reads AI-labelled review records. | Review-facing client implementation reviewed. Inference provider, model and live moderation pipeline unverified. |
| Client/API and persistence | Multiple client pages use HTTP GET and POST. `app.js` initialises WeChat Cloud Development and `cloudfunctions/quickstartFunctions/index.js` uses the cloud database SDK. | HTTP integration code and a cloud database sample reviewed. Production storage, API implementation and deployed stack unverified. Demo loopback requests verified. |

Page locators in the table are under `miniprogram/`, except for the root `cloudfunctions/` directory. Branding was corroborated by the About page and local change history. The original README is a scaffold. Project configuration identifies the Mini Program structure.

## Release and attribution

- **Implemented and tested here** describes the portfolio’s read-only catalogue, place relationship, filtering, marker projection, linked records and in-memory draft interactions. The [verification record](verification.md) describes the test environment.
- **Implemented and untested here** describes the original client paths above. Production services were outside the test environment.
- **Historical release evidence** consists of the creator’s report that the original Mini Program went live and was operated. Local development history corroborates work on the product, with no independently verified release receipt, release date or operating metric.
- **Design and future work** includes evaluating pedestrian-network distance and studying access to shared facilities. The portfolio proposes these as research questions.
- **Unverified** includes end-to-end operation of production features, production deployment topology and database schema, server-side AI inference, and original operating outcomes. A read-only search of nearby projects and the available source tree did not establish a separate matching backend.

The creator describes independent product planning and AI-assisted implementation. Specific commit authorship, review cycles and feature-level responsibility were not inferred from file timestamps.

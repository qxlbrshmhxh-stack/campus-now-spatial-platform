# Privacy and data governance

## Spatial information in the demo

Alder Campus is fictional. Its points use a local metre grid with a south-west origin. Browser geometry is drawn from code. Example personas, activities, services and times were created for this demonstration. Place selection identifies an example facility within the fixture. The app requests no device position or account information.

The loopback server reads a bundled JSON fixture. It accepts GET requests and exposes only the catalogue, place details and the named browser resources. The activity draft accepts fixed synthetic choices and is constructed in memory. Leaving the view discards it. Credentials, uploads, transactions, messages, analytics and persistent storage are outside the demo.

## Selection and exclusions

The release uses a file allowlist. The shared marker lookup was adapted from the original spot workflow. The demo implementation, map geometry, fixture and screenshots were prepared independently of production data and assets.

- Original account records, identifiers, conversations, service or trip records, photos, exact coordinates, financial details and moderation records were excluded.
- Original developer settings, credentials, hosts, service integrations, moderation administration, database, payment and deployment artefacts, repository history, archives and local audit manifests were excluded.
- Original photos, icons, fonts, illustrations, map tiles and third-party components without documented redistribution rights were excluded. The demo draws its schematic locally and uses operating system fonts. There are no bundled third-party packages or copied map assets. No repository-wide open-source licence has been added.

## Implications for a future study

For research with real participant data, define the minimum granularity needed to answer the question, record consent and purpose, restrict raw access, and use retention limits. Stable place identifiers can support analysis of use across facilities. Combinations of time, account and location would need separate controls to limit disclosure of individual routines.

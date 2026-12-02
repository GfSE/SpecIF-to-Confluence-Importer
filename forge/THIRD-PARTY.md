# Libraries shipped with the app

The original carried the first eight in lib/. It ran AUI from Atlassian's CDN and jQuery from Google's, not from its own
copies; the port ships AUI from the project's own lib/aui (the same version, 6.0.6) and a downloaded jQuery 1.8.3,
because a Forge page may only run scripts it carries.

| Library | Licence | Where from |
|---|---|---|
| RequireJS | BSD-3-Clause or MIT | original lib/requirejs |
| purl | MIT | original lib/purl |
| vis (vis-network) | Apache-2.0 or MIT | original lib/vis |
| Ajv | MIT | original lib/ajv |
| Lo-Dash (compat build) | MIT | original lib/lodash |
| JSZip | MIT or GPL-3.0 (used under MIT) | original lib/jszip |
| JSZipUtils | MIT or GPL-3.0 (used under MIT) | original lib/jszip-utils |
| jQuery 1.8.3 | MIT | ajax.googleapis.com (was loaded from there at run time) |
| Atlassian User Interface (AUI) 6.0.6 | Apache-2.0 | original lib/aui (was loaded from aui-cdn.atlassian.com at run time) |
| @forge/bridge | Atlassian's licence for Forge SDK packages | npm, bundled as bridge.js |

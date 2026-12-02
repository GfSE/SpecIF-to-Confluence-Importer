# SpecIF-to-Confluence Importer, Forge port

A port of the SpecIF-to-Confluence Importer in this repository (as of commit ddd0747, 25 Nov 2020) from Atlassian
Connect to Atlassian Forge. The original was created by Marcus Bätz in 2017, sponsored by adesso AG, Berlin, and is
published by the Gesellschaft für Systems Engineering (GfSE) under the Apache License 2.0 (LICENSE.txt). The schema and
constraint checker (js/scheme/specif-check.js) is by enso managers gmbh, Berlin, Apache 2.0.

Changed for Forge on 2 Dec 2026 by Jy Kingston (each change is marked "Forge port" in the file):
- js/config.js, js/data.js, js/main.js, js/graph-main.js, js/plugin/host.js, js/plugin/ap-loader.js,
  js/plugin/controller.js, js/plugin/specIF-loader.js, js/plugin/graph.js
- index.html of each resource (from the project's index.html and graph.html)
- New: forge-ap.js, bridge.js (Atlassian's @forge/bridge, bundled), css/forge.css, the manifest and the build script.

Everything else is the project's own file, unchanged.

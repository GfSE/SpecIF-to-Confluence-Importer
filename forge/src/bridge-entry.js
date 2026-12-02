// Forge port: bundled by build.mjs into bridge.js. The three things the app needs from Atlassian's bridge, as a global,
// because the app's own code is loaded by require.js and plain script tags, not by a bundler.
import { requestConfluence, view, router } from '@forge/bridge';
window.ForgeBridge = { requestConfluence, view, router };

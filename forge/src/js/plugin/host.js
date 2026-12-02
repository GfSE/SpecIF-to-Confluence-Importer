// Forge port: Connect passed the site address in the iframe's query string (xdm_e, cp). Forge gives it in the context,
// which forge-ap.js has fetched before any module here runs.
define(function () {
    return {
        baseUrl: window.ForgeContext.siteUrl + "/wiki"
    }
});
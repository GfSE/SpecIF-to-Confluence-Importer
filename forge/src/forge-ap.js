/* Forge port. Stands in for Atlassian Connect's AP object (all.js), which a Forge page does not have.
   AP.request keeps the shape the app already calls it with (url, type, data, contentType, success, error), so js/data.js
   is unchanged: each call goes through Forge's bridge to Confluence as the person using the page.
   Apache-2.0, like the app it serves. */
(function () {
    var B = window.ForgeBridge;
    // the context (site address, page, macro settings) is fetched once; the entry scripts wait for it
    window.forgeReady = B.view.getContext().then(function (ctx) { window.ForgeContext = ctx; return ctx; });
    function path(url) {
        url = String(url).replace(/^https?:\/\/[^\/]+/, "");
        return url.indexOf("/wiki/") === 0 ? url : "/wiki" + url;
    }
    window.AP = {
        request: function (o) {
            var method = (o.type || "GET").toUpperCase(), headers = {Accept: "application/json"}, body;
            if (o.contentType === "multipart/form-data" && o.data && o.data.file) {
                body = new FormData();
                body.append("file", o.data.file, o.data.file.name);
                headers["X-Atlassian-Token"] = "no-check";
            } else if (o.data !== undefined) {
                body = o.data;
                headers["Content-Type"] = o.contentType || "application/json";
            }
            B.requestConfluence(path(o.url), {method: method, headers: headers, body: body})
                .then(function (res) {
                    return res.text().then(function (text) {
                        if (res.ok) { if (o.success) o.success(text); }
                        else if (o.error) o.error({status: res.status, statusText: res.statusText || ("HTTP " + res.status), responseText: text});
                    });
                })
                .catch(function (e) {
                    if (o.error) o.error({status: 0, statusText: String((e && e.message) || e), responseText: ""});
                });
        }
    };
    // links that Connect let open in a new tab go through the bridge
    document.addEventListener("click", function (ev) {
        var a = ev.target && ev.target.closest ? ev.target.closest("a[href][target=_blank]") : null;
        if (a && /^https?:/.test(a.href)) { ev.preventDefault(); B.router.open(a.href); }
    });
})();

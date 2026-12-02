/**
 * The app's calls to Confluence.
 *
 * Forge port: the original made these through Connect's AP.request against version 1 of Confluence's REST API
 * (/rest/api/space, /rest/api/content). Called from a Forge app, most of those answer "410 Gone: this deprecated
 * endpoint has been removed", so the calls for spaces and pages now go to version 2 (/api/v2/spaces, /api/v2/pages).
 * Each function still hands the controller the answer in the shape version 1 gave, as a JSON string, so controller.js
 * is unchanged. Deleting a space, following that deletion, moving a page and adding an attachment have no version 2
 * call and still use version 1, which still answers for them.
 */
define(function () {
    /** space key -> id, and page id -> parent id, remembered from the answers (version 2 addresses spaces by id) */
    let spaceIds = {};
    let parents = {};

    function request(type, url, data, callback, onError) {
        AP.request({
            url: url,
            type: type,
            contentType: data === undefined ? undefined : "application/json",
            data: data === undefined ? undefined : JSON.stringify(data),
            success: callback,
            error: onError
        });
    }

    /** a version 2 space, with its homepage's title, in the shape version 1 gave with expand=homepage */
    function oldSpace(space, callback, onError) {
        spaceIds[space.key] = space.id;
        request("GET", "/api/v2/pages/" + space.homepageId, undefined, function (response) {
            callback(JSON.stringify({
                id: space.id,
                key: space.key,
                name: space.name,
                homepage: {id: space.homepageId, title: JSON.parse(response).title},
                _links: {base: window.ForgeContext.siteUrl + "/wiki", webui: "/spaces/" + space.key}
            }))
        }, onError)
    }

    return {
        removeSpace: function (spaceKey, callback, onError) {
            AP.request({
                url: "/rest/api/space/" + spaceKey,
                type: "DELETE",
                success: callback,
                error: onError
            });
        },
        waitForCompleteDeletion: function (url, callback, onError) {
            AP.request({
                url: url,
                type: "GET",
                success: callback,
                error: onError
            });
        },
        addSpace: function (data, callback, onError) {
            request("POST", "/api/v2/spaces", {key: data.key, name: data.name}, function (response) {
                oldSpace(JSON.parse(response), callback, onError)
            }, onError);
        },
        getSpaces: function (callback, onError) {
            request("GET", "/api/v2/spaces?limit=250", undefined, callback, onError);
        },
        getSpace: function (key, callback, onError) {
            request("GET", "/api/v2/spaces?keys=" + encodeURIComponent(key), undefined, function (response) {
                let found = JSON.parse(response).results;
                if (found.length) oldSpace(found[0], callback, onError);
                else if (onError) onError({status: 404, statusText: "Not Found", responseText: ""})
            }, onError);
        },
        createPage: function (data, callback, onError) {
            let parent = data.ancestors[0].id;
            request("POST", "/api/v2/pages", {
                spaceId: spaceIds[data.space.key],
                status: "current",
                title: data.title,
                parentId: parent,
                body: {representation: "storage", value: data.body.storage.value}
            }, function (response) {
                let page = JSON.parse(response);
                parents[page.id] = parent;
                page.ancestors = [];
                callback(JSON.stringify(page))
            }, onError);
        },
        getPage: function (pageID, callback, onError) {
            request("GET", "/api/v2/pages/" + pageID, undefined, callback, onError);
        },
        getPageExpand: function (pageID, expand, callback) {
            // only used to find a page by its title ("?title=..."), for the graph's double click
            request("GET", "/api/v2/pages" + (pageID ? "/" + pageID : "") + expand, undefined, callback);
        },
        updatePage: function (pageID, data, callback, onError) {
            if (data.body) {
                request("PUT", "/api/v2/pages/" + pageID, {
                    id: pageID,
                    status: "current",
                    title: data.title,
                    version: {number: data.version.number},
                    body: {representation: "storage", value: data.body.storage.value}
                }, callback, onError);
            } else {
                // the controller asks for a position among the siblings; version 1 took that as extensions.position.
                // Pages are created in order, so putting each one last under its parent gives the same order.
                AP.request({
                    url: "/rest/api/content/" + pageID + "/move/append/" + parents[pageID],
                    type: "PUT",
                    success: callback,
                    error: onError
                });
            }
        },
        addAttachment: function (pageID, data, callback, onError) {
            AP.request({
                url: "/rest/api/content/" + pageID + "/child/attachment",
                type: "POST",
                data: data,
                contentType: "multipart/form-data",
                headers: {"X-Atlassian-Token": "no-check"},
                success: callback,
                error: onError
            });

        }
    }
});

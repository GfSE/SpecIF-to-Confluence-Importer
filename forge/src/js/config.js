/**
 * Created by Marcus Bätz on 13.04.2017.
 */
require.config({
    baseUrl: "js",   // Forge port: every path is relative, the app is not served from a site root
    paths: {
        "ajv": "../lib/ajv/dist/ajv.min",
        "specifCheck": "scheme/specif-check",
        "specIF-loader": "plugin/specIF-loader",
        "ap-loader": "plugin/ap-loader",
        "purl": "../lib/purl/purl",
        "vis": "../lib/vis/dist/vis-network.min",
        "jquery": "../lib/jquery-1.8.3/jquery.min",
        "lodash": "../lib/lodash/dist/lodash.compat.min",
        "controller": "plugin/controller",
        "host": "plugin/host",
        "jsZip": "../lib/jszip/dist/jszip.min",
        "jsZipUtils": "../lib/jszip-utils/dist/jszip-utils.min",
        "old-browser-helper": "old-browser-helper",
        "graph": "plugin/graph"
    },

    shim: {
        "jquery": {
            exports: "$"
        },

        "lodash": {
            exports: "_"
        }
    }
});
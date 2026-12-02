# Forge port of the importer

The importer in this repository is an Atlassian Connect app. Atlassian ends support for Connect on 31 January 2027.
This folder is the same app as a Forge app: the importer page and the graph macro, served by Atlassian, with no
server of its own and nothing loaded from a CDN.

The Connect app in the repository root is not touched. This folder only adds to it.

## What is in here

- `manifest.yml`: the Forge manifest. One global page (`specif-importer`) and one macro (`specif-graph`), the same
  keys as in `atlassian-connect.json`.
- `src/`: only the files that had to change for Forge, plus three new ones. Every change is marked `Forge port` in
  the file.
- `build.mjs`: puts the two resources together in `static/`. It takes the project's own files from the repository
  root (`css`, `js`, `localization`, `schema`, `menu.html`, `dialog.html`), lays `src/` over them, and adds the
  libraries from `lib/`.
- `NOTICE.md`, `THIRD-PARTY.md`: what was changed, and the libraries the app ships.
- `testfiles/bike-light.specifz`: a small SpecIF 0.9.2 test file made for this port (not exported from a modelling tool).

`static/`, `vendor/` and `node_modules/` are build output and are not in git.

## What changed, and why

- **Calls to Confluence** (`src/js/data.js`). The app called version 1 of Confluence's REST API. Through Forge the
  version 1 calls for spaces and pages answer "410 Gone", so those now use version 2 (`/api/v2/spaces`,
  `/api/v2/pages`). Each function still returns what version 1 returned, so `controller.js` did not need to know.
  Deleting a space, following that deletion, moving a page and adding an attachment have no version 2 call and still
  use version 1.
- **No `AP` object** (`src/forge-ap.js`, `src/bridge-entry.js`). A Forge page does not get Connect's `all.js`.
  `forge-ap.js` provides `AP.request` with the shape the app already uses and sends each call through Forge's bridge.
  `bridge-entry.js` is bundled by the build into `bridge.js` (Atlassian's `@forge/bridge`).
- **Nothing from a CDN** (`src/importer.html`, `src/graph.html`). A Forge page may only run scripts it carries. AUI
  now comes from `lib/aui`, the same 6.0.6 the app loaded from aui-cdn.atlassian.com. That CDN's files now open with
  a notice that it is deprecated and "will SHUT DOWN after 30 October 2026"; it still answered on 3 December 2026.
  The build downloads jQuery 1.8.3 once and ships it.
- **The graph macro's data** (`src/js/plugin/specIF-loader.js`, `src/js/plugin/graph.js`). The importer used to put a
  page's relations in a hidden paragraph for the macro to read. Now they are the macro's own setting. A page made by
  the Connect version will show an empty graph until the specification is imported again.
- **Reading the chosen file** (`src/js/plugin/controller.js`, `specIF-loader.js`). The file is read directly; a Forge
  page may not fetch a `blob:` address.
- **Start-up and paths** (`config.js`, `main.js`, `graph-main.js`, `host.js`, `ap-loader.js`). Paths are relative,
  and the app starts once Forge has handed over the context (site, page, macro setting).
- **Height** (`src/css/forge.css`). A Forge frame takes its height from its content, so the body gets a minimum
  height.

## Build

    cd forge
    npm install
    node build.mjs

It prints the size of the two resources (about 2.8 MB and 2.6 MB, 378 files) and stops with an error if a page still
points at an outside address.

## Register, deploy, install

The `app.id` in `manifest.yml` is a placeholder. `forge register` creates the app under your own Atlassian account
and writes the real id into the manifest. Until then the other Forge commands (`forge lint`, `forge deploy`) refuse the
placeholder.

    npm install -g @forge/cli      # the Forge CLI wants Node 22 or 24
    forge login
    forge register                 # once
    forge deploy
    forge install --site <your-site>.atlassian.net --product confluence

After that the importer is under **Apps** as "Confluence SpecIF-Importer", and "Confluence SpecIF-Graph" is in the
editor's macro list. After a later change, `forge deploy` again; if the scopes changed, also
`forge install --upgrade`.

## What it asks for

Connect asked for all of read, write and delete. The Forge version asks for eight named scopes:

| Scope | Used for |
|---|---|
| `read:space:confluence` | listing the spaces, finding the one to import into |
| `write:space:confluence` | creating the space |
| `delete:space:confluence` | "replace": deleting the old space first |
| `read:content.metadata:confluence` | following that deletion until it has finished |
| `read:page:confluence` | reading the home page; finding a page when a graph node is double-clicked |
| `write:page:confluence` | creating the pages and putting the chapters in order |
| `write:attachment:confluence` | attaching the pictures in the SpecIF file |
| `read:content-details:confluence` | Confluence requires it beside `write:attachment` for the same call |

The manifest also allows `unsafe-eval` for scripts (Lo-Dash templates and the Ajv schema checker compile code at
run time) and `unsafe-inline` for styles (AUI). Neither opens an outside address.

## Atlassian's adoption check

    npx @atlassian/connect-to-forge adoption-status -m manifest.yml

As committed it reports one error and one warning: the Connect key is absent (E003), and the app id is the
placeholder (W002). The warning goes away after `forge register`. The error goes away if you add the Connect key
under `app`, which is only needed if this is to succeed an installed copy of the Connect app:

    app:
      connect:
        key: confluence-specif-importer

With that added the check says the app is fully adopted on Forge.

## What was tested

On a Confluence Cloud test site, on 2 December 2026, with the data in `testfiles/bike-light.specifz` (the file here
has a tidier project id than the one used in the test; nothing else differs):

- import into a new space, over an existing space ("replace"), and as a clone into an existing space. Each made the
  numbered chapters, the pages in order and the attached picture.
- the graph macro on the created pages, in view and in the editor. A double click on a node opened that node's page.

## What was not

- a file exported by a real modelling tool, a large file, or pictures other than PNG
- SpecIF 1.x. The schema and the checker are still 0.9.2.
- "update space". It is an empty branch in the original and still does nothing.
- German, people who are not signed in, and Forge's production environment
- the same specification in two spaces: a double click looks the page up by title without the space, as the
  original does, so it can open the other space's page

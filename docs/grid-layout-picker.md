# Optional custom Grid layout picker

A local Universal Editor extension prototype for testing and further development.
It reads Grid layouts from the spreadsheet and displays selectable CSS thumbnails
instead of the standard dropdown.

**Main does not require this extension.** Main includes visual layout hints and
uses the standard dropdown. The prototype's source and custom field model are on
the [`grid-layout-picker` branch](https://github.com/msagolj/gridblock/tree/grid-layout-picker).
It is not installed environment-wide or production-ready.

![The standard layout dropdown on the left and the custom CSS thumbnail picker on the right](images/grid-layout-picker.png)

Standard dropdown (left) compared with the local thumbnail picker (right),
with Spotlight selected.

## Try it locally

Requirements: Node.js 20+, npm, OpenSSL, and access to an AEM Universal Editor page.
The browser must run on the machine serving the extension.

From a clone of this repository:

```sh
git fetch origin
git switch grid-layout-picker
npm --prefix tools/grid-layout-picker ci
npm --prefix tools/grid-layout-picker run dev
```

1. Open [https://localhost:9080](https://localhost:9080) and accept the local
   development certificate. This standalone view does not save AEM content.
2. In the same browser, open the
   [original POC in UE with the local picker](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-demo.html?ref=grid-layout-picker&devMode=true&ext=https%3A%2F%2Flocalhost%3A9080).
   This link requires access to the POC author environment.
3. Select a Grid. Its **Layout preset** field shows thumbnails from the spreadsheet.
4. Select a thumbnail to save the Grid's existing `classes` property.
5. After previewing spreadsheet changes, use **Refresh layouts** to reload the
   choices and canvas.

For your own site, make the prototype branch/model available in that site's code
repository and configure its spreadsheet URL:

```sh
GRID_CONFIG_URL=https://main--your-site--your-owner.aem.page/styles/grid.json \
  npm --prefix tools/grid-layout-picker run dev
```

In your page's **UE Location field**, add `ref=grid-layout-picker`,
`devMode=true`, and `ext=https://localhost:9080`, then hard-reload UE.
The `ext` parameter loads the extension for that browser session only; `ref`
selects the branch containing the custom field model.

If UE blocks the certificate, open localhost in the same tab, accept the
certificate, and return to UE. The integrated browser may keep exceptions per tab.
Keep the server running while using the picker. Restart it after editing extension
JavaScript; use Ctrl+C to stop it. `GRID_PICKER_PORT` can override port 9080.

**Saving in UE still writes to the connected AEM author environment**, even though
the extension runs locally. Use test content and restore any temporary changes.

## How it works

- The Grid model keeps `name: "classes"` and `valueType: "string"`, but uses
  `component: "grid-layout-picker"` instead of `select`.
- `@adobe/uix-guest` registers that field renderer and connects its iframe to UE.
- The field reads the current value and saves a slug through
  `host.field.onChange()`. The existing Grid renderer handles the content and layout.
- A local Node HTTPS server proxies the configured spreadsheet JSON, avoiding
  browser CORS restrictions. No Adobe I/O Runtime actions are deployed.
- The field reuses the site's template parser and colour helpers. CSS Grid draws
  the miniature layouts; there are no maintained screenshot assets.
- A refresh reloads both the choices and canvas because the site caches layout
  configuration once per page.

Other Grid properties remain normal UE fields and can be placed underneath the
picker in the component model.

### Source

All prototype files are under
[`tools/grid-layout-picker`](https://github.com/msagolj/gridblock/tree/grid-layout-picker/tools/grid-layout-picker):

| File | Purpose |
|---|---|
| [picker.js](https://github.com/msagolj/gridblock/blob/grid-layout-picker/tools/grid-layout-picker/picker.js) | SDK registration, field binding, spreadsheet validation, thumbnails, and selection |
| [picker.css](https://github.com/msagolj/gridblock/blob/grid-layout-picker/tools/grid-layout-picker/picker.css) | Thumbnail cards and keyboard-focus styling |
| [dev-server.mjs](https://github.com/msagolj/gridblock/blob/grid-layout-picker/tools/grid-layout-picker/dev-server.mjs) | Local HTTPS, SDK bundling, and spreadsheet proxy |
| [Grid model](https://github.com/msagolj/gridblock/blob/grid-layout-picker/blocks/grid/_grid.json#L248-L260) | Connects the layout property to the custom renderer |

The tool intentionally imports the site's helpers across the package boundary;
its local ESLint configuration allows this. Site RUM is disabled in the tool.
Certificates, private keys, dependencies, and generated bundles are ignored.
The tool directory is excluded from EDS delivery.

## What was verified

- Six real spreadsheet layouts displayed inside UE.
- Selecting a thumbnail saved the layout and updated the Grid; the test selection
  was restored with all eight items preserved.
- Refresh, keyboard selection, and visible fetch-error feedback worked.
- An extra layout was picked up using a synthetic browser response. No spreadsheet
  rows were changed for that test.

This version shows desktop thumbnails; the selected layout still uses the normal
responsive page renderer. Tablet/mobile thumbnails and an end-to-end test of a
newly authored spreadsheet row are follow-up work.

## Before production use

- Host the UI at a stable HTTPS URL, for example through App Builder or BYO hosting,
  and enable it for the intended environment through Extension Manager.
- Replace the localhost proxy with an appropriate production data-access solution,
  including authentication if the source is private. Do not assume AEM cookies
  are inherited by the extension.
- Configure the data source per site/environment rather than hardcoding this POC.
- Agree on fallback behaviour if the extension is unavailable or a layout is
  renamed or removed. Roll out the custom field model only when the extension
  is available.
- Complete accessibility, read-only/validation, larger-catalogue, and regression
  testing. Consider targeted cache invalidation instead of a full canvas reload.

A fully local model-loading workflow without a code branch remains unexplored.
An editable layout designer, explicit item-slot assignments, and automatic
prefilled component definitions are outside this prototype.

## Adobe documentation

- [Custom field renderers and field API](https://developer.adobe.com/uix/docs/services/aem-universal-editor/api/custom-data-types/)
- [Extension registration](https://developer.adobe.com/uix/docs/services/aem-universal-editor/api/commons/)
- [Local UE extension preview](https://experienceleague.adobe.com/en/docs/experience-manager-learn/sites/edge-delivery-services/developing/universal-editor/how-to/local-extension-preview)
- [Development workflow](https://developer.adobe.com/uix/docs/guides/development-flow/)
- [Local environment requirements](https://developer.adobe.com/uix/docs/guides/local-environment/)
- [Model and field definitions](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/developing/universal-editor/field-types)
- [Adobe Product Picker example](https://github.com/adobe/aem-uix-examples/tree/main/universal-editor-product-picker)
- [Extension Manager and BYO hosting](https://developer.adobe.com/uix/docs/extension-manager/feature-highlights/)

The SDK mechanisms are Adobe-documented. This picker is project-maintained custom
code, not an out-of-the-box Adobe layout-selector feature.

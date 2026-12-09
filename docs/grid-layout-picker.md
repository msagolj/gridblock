# Spreadsheet-driven Grid layout picker

Research notes, 9 December 2026.

Status: local prototype verified in UE on the `grid-layout-picker` branch. The model change is
isolated to that branch; the extension runs on localhost and is not installed
environment-wide. Main is unchanged.

## Run the local prototype

```sh
git switch grid-layout-picker
npm --prefix tools/grid-layout-picker ci
npm --prefix tools/grid-layout-picker run dev
```

1. Open `https://localhost:9080` and accept the local development certificate.
   This also shows a standalone thumbnail preview; selections there do not save
   AEM content.
2. Open the [UE prototype](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-demo.html?ref=grid-layout-picker&devMode=true&ext=https%3A%2F%2Flocalhost%3A9080).
3. If UE does not load the extension immediately, check those parameters in its
   Location field and hard-reload the editor.
4. Select a Grid. Its Layout preset field should show CSS thumbnails loaded from
   the spreadsheet. Selecting one saves the existing `classes` property.
5. After previewing spreadsheet changes, use **Refresh layouts** to reload the
   choices and the rendered page.

If the field is blocked by a certificate error, accept localhost in the same tab
used for UE, then return to the prototype URL. The integrated browser may keep
certificate exceptions per tab. Keep the local server running for the demo;
restart it after changing extension JavaScript.

Verified: six real spreadsheet layouts render as CSS thumbnails inside the UE
properties panel; selection saves the `classes` value and updates the Grid;
refresh reloads the canvas; keyboard selection and fetch-error feedback work.
The test layout change was restored to the author's preceding selection, with
all eight items preserved. A seventh layout was tested using a synthetic browser
response, not by modifying the AEM spreadsheet.

The local Node HTTPS server bundles the UIX SDK and proxies only the configured
spreadsheet JSON, avoiding browser CORS restrictions. No Adobe I/O Runtime actions
or App Builder deployment are used. `GRID_CONFIG_URL` can override the default
spreadsheet URL; `GRID_PICKER_PORT` can override port 9080.

The tool reuses the site's parser directly rather than copying it; its local
ESLint configuration permits that cross-package import. Site RUM is disabled in
the tool's HTML. Certificates, private keys, and generated bundles stay in an
ignored `.local` directory. The tool directory is also excluded from EDS delivery.

This first version shows desktop thumbnails; the selected layout still uses the
existing responsive renderer on the page. It is not a layout designer.

## Goal

Let authors add layouts in the AEM Grid spreadsheet and select them in Universal
Editor without a code change for each new layout. Show a CSS thumbnail for each
layout, similar to the original demo's layout gallery.

The proposed author workflow is:

1. Add a layout to the spreadsheet.
2. Preview the spreadsheet.
3. Refresh the available layouts in UE.
4. Choose a thumbnail to apply the layout to the selected Grid.

The extension and model integration would require a one-time implementation.
Subsequent layout additions would not require redeploying them.

## Current implementation on main

- The Grid's **Layout preset** field has six static options in
  [the Grid model](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/_grid.json#L248-L284).
- The [renderer](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/grid.js#L15-L33) already reads layout definitions from
  `/styles/grid.json`; layout names are not restricted to those six choices in
  the rendering code.
- The workbook contains `grid-styles` and `color-presets`.
- The renderer caches the workbook once per page. Refreshing the picker alone
  would not make a newly added layout available to an already loaded renderer.
- The current JSON endpoint returned no `Access-Control-Allow-Origin` header
  during inspection. An externally hosted extension cannot assume it can fetch
  that JSON directly from the browser.

## Preferred approach: a custom field

Replace only the Grid layout input with a dedicated UE custom field renderer.
Keep the saved property name `classes` and its string value: the selected layout
slug. Existing page content should not need migration.

The field would:

- Fetch the available layouts from the spreadsheet JSON.
- Render selectable cards with layout names and miniature CSS Grid thumbnails.
- Generate thumbnails from the template areas, including spanning cells and gaps;
  optionally apply the configured colours.
- Highlight the current selection and save changes through UE's field API.
- Offer a refresh action, loading/error states, and a clear message if a saved
  layout is no longer available.
- Support keyboard selection, accessible labels, and read-only state.

Use a dedicated component type rather than overriding every standard `select`
field in UE. Other Grid fields remain standard UE inputs and appear underneath
when placed after the custom field in the component model.

The custom UI runs in an iframe. Its height can be adjusted with `field.setHeight()`.
For a larger layout collection, search or a picker dialog may be preferable to
showing every card inline.

Reuse the parsing rules in [grid-overrides.js](https://github.com/msagolj/gridblock/blob/c6d8cd1/scripts/grid-overrides.js#L68-L113) so
thumbnails and the actual renderer interpret layouts consistently.

## What Adobe documents

The prototype uses these documented extension capabilities:

- Register an extension under `universal-editor/ui/1` using `@adobe/uix-guest`.
- Register a custom field through `canvas.getRenderers()`. Its `dataType` matches
  the field's `component` value in the model.
- Read the field model and current value through `field.getModel()` and
  `field.getValue()`.
- Write the selected value through `field.onChange()`.
- Read validation state and resize the field through the field API.

The standard Select field is documented as a list of predefined options. No
datasource-URL option was found in the reviewed documentation.

A separate **Grid layouts** right-rail panel is also possible and would more
closely resemble the original screenshot. It would need to track the selected Grid
and apply changes through `editorActions.update()`. The custom-field approach is
the preferred first step because UE already binds it to the relevant property.

## Local testing without extension installation

Adobe's UE-specific local-preview guide describes this workflow:

1. Serve the extension locally over HTTPS.
2. Accept the local development certificate in the browser.
3. Open the content page in UE.
4. In **UE's Location field**, append
   `devMode=true&ext=https://localhost:9080`, using the appropriate query separator.
5. Hard-reload UE. The extension is loaded for that browser session only.

These parameters are separate from `ref=placeholderitems`, which selects the
site's code branch.

Two qualifications matter:

- **Local UI does not necessarily mean no cloud deployment.** `aio app run` can
  deploy configured backend actions to Adobe I/O Runtime. Adobe documents
  `aio app run --local` for running those locally instead, with additional tooling.
  A frontend-only picker may not need Runtime actions.
- **The custom field model must also be loaded.** Adding `ext` alone does not
  change the Grid's existing Select field into our custom component type.
  For this prototype, the approved approach is a small model change on a separate
  code branch. A fully local model-loading workflow remains a separate question.

Even with the extension UI running locally, saving a field against the existing
cloud AEM connection would still modify AEM content. Use a disposable test item
or record and restore the original layout during validation.

## Remaining production questions

- How should the modified component model be supplied for a fully local test?
- The prototype proxies public JSON through localhost. What authentication and
  hosting should production use? Do not assume it inherits AEM login cookies.
- Is a full canvas reload acceptable after refreshing layouts, or should the
  renderer gain targeted cache invalidation?
- Which App Builder or BYO-extension permissions are available in the target org?
- What should authors see if the extension is unavailable or a layout slug has
  been renamed or removed? Avoid silently replacing the saved selection.

Keep the initial prototype limited to listing layouts, generating thumbnails,
and selecting a layout. A layout designer, explicit per-item slot assignments,
and automatic creation of new prefilled Add-menu definitions are separate work.

## Suggested validation

- All spreadsheet layouts appear without a hardcoded option list.
- A newly previewed layout appears after refresh and renders correctly on the page.
- Selecting a card persists the slug and updates the Grid without changing items.
- Existing selections, prefilled Grids, and fields beneath the picker still work.
- Thumbnails follow the renderer's desktop/tablet/mobile template rules.
- Keyboard interaction, read-only state, and failed data requests are handled.
- Test content is restored and no extension is enabled environment-wide.

## Documentation and references

- [UE custom field renderers](https://developer.adobe.com/uix/docs/services/aem-universal-editor/api/custom-data-types/)
- [UE extension registration and SDK connection](https://developer.adobe.com/uix/docs/services/aem-universal-editor/api/commons/)
- [Preview a local Universal Editor extension](https://experienceleague.adobe.com/en/docs/experience-manager-learn/sites/edge-delivery-services/developing/universal-editor/how-to/local-extension-preview)
- [UI extension development workflow](https://developer.adobe.com/uix/docs/guides/development-flow/)
- [Local environment and local Runtime requirements](https://developer.adobe.com/uix/docs/guides/local-environment/)
- [UE model and field definitions](https://experienceleague.adobe.com/en/docs/experience-manager-cloud-service/content/implementing/developing/universal-editor/field-types)
- [Adobe Product Picker reference implementation](https://github.com/adobe/aem-uix-examples/tree/main/universal-editor-product-picker)
- [Right-rail panels](https://developer.adobe.com/uix/docs/services/aem-universal-editor/api/properties-rails/)
- [Editor content actions](https://developer.adobe.com/uix/docs/services/aem-universal-editor/api/actions/)
- [Extension Manager, including BYO hosting](https://developer.adobe.com/uix/docs/extension-manager/feature-highlights/)

The extension points are Adobe-documented mechanisms. The proposed layout picker
would remain custom code maintained by the project, not an out-of-the-box Adobe
layout-selector feature.

# Grid POC demo overview

Quick reference for the customer demonstration. Scope: the Grid POC only;
the Download component is separate.

## 1. How it is implemented

### Spreadsheet configuration and rendering

- The [Grid spreadsheet in AEM](https://author-p130360-e1368254.adobeaemcloud.com/ui#/aem/editor.html/content/gridblock/styles/grid.html)
  defines layout and styling presets. `grid-styles` contains the responsive template
  areas, colour-preset selection, and overrides; `color-presets` contains colours
  and borders.
- Authors preview the spreadsheet to make its data available at
  [`/styles/grid.json`](https://main--gridblock--msagolj.aem.page/styles/grid.json).
- AEM delivers the authored content as semantic block HTML. The Grid JavaScript
  decorates that HTML and applies the selected spreadsheet layout using CSS Grid;
  it does not fetch the item content from the spreadsheet.
- Item order maps to named areas `a`, `b`, `c`, etc. Repeated area names create
  spanning cells. Switching layouts preserves content; extra items appear in rows
  below the template rather than being merged into the last cell.
- Templates can differ for desktop, tablet, and mobile. Without a mobile template,
  actual items stack in authored order.

### AEM authoring / Crosswalk

A **container block** fits this use case: one Grid holds editable child items with
optional presentation settings. It uses standard AEM components, not custom
backend components or nested blocks.

| Item type | Authoring options |
|---|---|
| Grid Content Item | Main and optional supporting rich text |
| Grid Fact | Label, required display value, description, and optional image; Fact only / Image above / Image below |
| Grid Image and Text | Image, alternative text, label, heading, and body; image above or below text |
| Grid Link List | Label, heading, introduction, and repeatable links; URL required, Link text optional |

Item types and optional presentation settings use AEM's native `classes` /
`classes_*` mechanism. AEM generates a first cell containing the normalized item
type and selected options. The Grid decorator applies these tokens as row classes
and removes that configuration cell, leaving the two content cells.

For example:

```text
Before decoration:
grid-fact, image-top | image | label, value, description

After decoration:
row with classes "grid-fact image-top"
    image | label, value, description
```

Fact image inputs appear only for image presentations. Switching to Fact only
retains the saved image. Without Link text, a link uses its URL as its label.

**Model reuse:** the same item model can also power a standalone block. **Link List**
in **Add > Blocks** references the existing `grid-link-list` model; only its component
definition and standalone styling differ. No duplicate content model is needed.

### Why offer item options?

- **Why:** reuse one item model for variations such as image above/below, rather than
  adding more component types.
- **Separation:** the spreadsheet controls the outer grid; item options control
  presentation within an item.
- **Trade-off:** the extra column contains metadata in the source HTML, even though
  JavaScript removes it during decoration.
- **Choice:** this is a modeling choice, not a Grid requirement. The team decides
  between fewer item variants and stricter content/layout separation.

### Authoring flexibility

The **Grid** group in UE's Add menu offers multiple definitions sharing the same
Grid model, child filter, and renderer:

| Definition | Initial content |
|---|---|
| Grid | Empty Grid, Default layout |
| Grid (Spotlight large) | Spotlight large layout; six Facts and one Link List |
| Grid (Facts right) | Facts right layout; one Content Item and four Facts |

The customer can choose how much freedom authors have:

- **Flexible:** start empty; change layouts and add, remove, or reorder items.
- **Prefilled:** start with a selected layout and placeholder items, but remain
  fully editable. Switching layouts does not reseed or delete content.
- **Restricted (possible follow-up):** one definition per layout, prefilled with
  a fixed structure; edit content without changing the layout or child count.
  These definitions could still share the same renderer.

The POC implements the first two. An empty child filter (`components: []`) limits
adding items, not deleting them; a fixed child count needs additional
[authoring governance](https://github.com/adobe-rnd/aem-boilerplate-xwalk/pull/81).

UE labels update dynamically: a Grid shows its selected layout, such as
`Grid: Spotlight large`; items show their label, heading, or fact value, such as
`Grid Fact: Sessions`. These are authoring labels, not changes to saved item names.

### Understanding and selecting the layout

| Approach | Status and purpose |
|---|---|
| Layout preset dropdown | Implemented on `main`. Selects among the six choices in the component model. |
| `placeholderitems` branch | Working experiment. Missing positions show dashed slots, empty items show an empty label, and overflow items have a red outline. Helpers are temporary and visible only in UE edit mode. |
| Custom layout field with thumbnails | Proposed, not implemented. Would read spreadsheet layouts dynamically and render CSS thumbnails inside the normal properties panel, with any additional Grid fields underneath. |

Adding a spreadsheet preset does **not yet** add a choice to the standard dropdown.
The custom field would remove that duplicated list. The local-testing workflow,
documented extension APIs, and remaining questions are recorded in
[the layout-picker research note](https://github.com/msagolj/gridblock/blob/main/docs/grid-layout-picker.md).

For the placeholder experiment, append `?ref=placeholderitems` to the canvas page URL
inside UE's hash route. Remove it to use main. Neither mode creates placeholder
components in AEM.

### Demo links

| Page | Purpose | Links |
|---|---|---|
| Layout gallery | All six layouts with workshop content | [UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-demo.html) / [Preview](https://main--gridblock--msagolj.aem.page/grid-demo) |
| Structured grid items | All item types and presentation variations | [UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-structured.html) / [Preview](https://main--gridblock--msagolj.aem.page/grid-structured) |
| Prefilled templates | Default content created by both prefilled definitions | [UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-prefilled.html) / [Preview](https://main--gridblock--msagolj.aem.page/grid-prefilled) |
| Standalone Link List | Reuses the Grid Link List model outside a Grid | [UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/link-list.html) / [Preview](https://main--gridblock--msagolj.aem.page/link-list) |
| Placeholder experiment | Same authored page, experimental authoring hints | [UE with branch override](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-demo.html?ref=placeholderitems) |

## 2. Implementation changes and files

### Shared renderer and Crosswalk integration on main

Source links highlight relevant code and are pinned to fixed revisions for the demo.

| File | Purpose of the change |
|---|---|
| [blocks/grid/grid.js](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/grid.js#L46-L70) | Added the spreadsheet-driven renderer: [loads layout/style data](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/grid.js#L15-L26), maps items to areas, handles responsive and overflow placement, consumes item options, and preserves content nodes and UE instrumentation. |
| [scripts/grid-overrides.js](https://github.com/msagolj/gridblock/blob/c6d8cd1/scripts/grid-overrides.js#L68-L113) | Added shared parsing and validation for template areas, colour presets, per-area overrides, borders, and fact font sizes. |
| [blocks/grid/grid.css](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/grid.css#L232-L270) | Added responsive Grid styling and structured-item presentations, including image placement, Facts, Link Lists, narrow-area wrapping, and [content-sized stacked text rows](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/grid.css#L35-L37). |
| [blocks/grid/_grid.json](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/_grid.json#L248-L284) | Added the Grid container model/filter, four item definitions and models, [item options and conditional Fact images](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/_grid.json#L388-L434), and [prefilled templates](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/_grid.json#L19-L177). [Link text is optional; URL remains required](https://github.com/msagolj/gridblock/blob/c6d8cd1/blocks/grid/_grid.json#L507-L527). |
| [blocks/link-list/_link-list.json](https://github.com/msagolj/gridblock/blob/5facb30/blocks/link-list/_link-list.json#L1-L22) | Registers a standalone Link List using the existing `grid-link-list` model. |
| [blocks/link-list/link-list.css](https://github.com/msagolj/gridblock/blob/5facb30/blocks/link-list/link-list.css#L1-L35) and [link-list.js](https://github.com/msagolj/gridblock/blob/5facb30/blocks/link-list/link-list.js#L1) | Adds scoped standalone styling. The JavaScript entry is empty because AEM already supplies the semantic heading, introduction, and link list; no DOM transformation is needed. |
| [models/_section.json](https://github.com/msagolj/gridblock/blob/c6d8cd1/models/_section.json#L54-L56) | Allowed sections to contain the empty Grid and both prefilled definitions; [also enables standalone Link List](https://github.com/msagolj/gridblock/blob/5facb30/models/_section.json#L57). |
| [models/_component-definition.json](https://github.com/msagolj/gridblock/blob/c6d8cd1/models/_component-definition.json#L30-L47) | Put all Grid definitions in their own Add-menu group, separate from other blocks. Existing filters determine which definitions appear when adding to a section or a Grid. |
| [scripts/editor-support.js](https://github.com/msagolj/gridblock/blob/c6d8cd1/scripts/editor-support.js#L15-L33) | Added dynamic Grid and item labels, initially and [after successful authoring updates](https://github.com/msagolj/gridblock/blob/c6d8cd1/scripts/editor-support.js#L130-L137). This code runs only in the authoring context. |
| [component-definition.json](https://github.com/msagolj/gridblock/blob/c6d8cd1/component-definition.json#L178-L198) | Generated registration of components, Add-menu grouping, and creation templates. |
| [component-models.json](https://github.com/msagolj/gridblock/blob/c6d8cd1/component-models.json#L210-L246) | Generated UE field definitions and options. |
| [component-filters.json](https://github.com/msagolj/gridblock/blob/c6d8cd1/component-filters.json#L46-L54) | Generated rules for which components can be added to sections and Grids. |
| [README.md](https://github.com/msagolj/gridblock/blob/c6d8cd1/README.md#L16-L43) | Replaced the boilerplate/developer overview with a concise authoring guide and example links. |

The three root component JSON files are generated from the partials using
`npm run build:json`; they are not edited manually.

### Placeholder experiment only

These additions are on `placeholderitems`, not main. The branch includes the latest
main changes, including the structured item models and options-column handling.

| Branch file | Purpose |
|---|---|
| [placeholderitems: grid.js](https://github.com/msagolj/gridblock/blob/3955643/blocks/grid/grid.js#L85-L108) | Adds temporary missing-slot elements, empty-item detection, overflow marking, and separate authoring placements. [Processes the current options cell before checking whether an item is empty](https://github.com/msagolj/gridblock/blob/3955643/blocks/grid/grid.js#L166-L195). |
| [placeholderitems: grid.css](https://github.com/msagolj/gridblock/blob/3955643/blocks/grid/grid.css#L288-L333) | Shows dashed slots, empty-item labels, and red overflow outlines only in UE edit mode. Preview uses the normal content layout. |
| [placeholderitems: README.md](https://github.com/msagolj/gridblock/blob/3955643/README.md#L75-L85) | Documents how to open and use the experiment. |

### Content and existing infrastructure

- The spreadsheet, demo pages, and selected images are authored in AEM, not stored
  as local content fixtures. The prefilled page intentionally retains template
  defaults; the gallery and structured-item page use workshop content.
- The project already enabled composite multifields in
  [xwalk.json](https://github.com/msagolj/gridblock/blob/c6d8cd1/xwalk.json#L2-L8); the Link List uses that existing setting.
- The boilerplate's [model aggregation](https://github.com/msagolj/gridblock/blob/c6d8cd1/models/_component-models.json#L20-L22) and
  [filter aggregation](https://github.com/msagolj/gridblock/blob/c6d8cd1/models/_component-filters.json#L11-L13) already discover block
  partials and did not need Grid-specific changes.
- No custom AEM backend component was added, and
  [scripts/aem.js](https://github.com/msagolj/gridblock/blob/c6d8cd1/scripts/aem.js) was not modified.

This is a POC using standard EDS and UE mechanisms, not a product-support or
roadmap commitment for the customer's final solution.

## 3. Suggested migration approach

1. **Inventory:** build on the customer's existing audit of Grid occurrences,
   layout patterns, item types, and responsive variations.
2. **Consolidate with an approved LLM:** provide the inventory and this proposed
   approach. Identify common patterns and propose the required reusable layouts
   and item models, with counts, a mapping for each occurrence, and exceptions.
   One observed pattern does not necessarily need its own block or model.
3. **Review with authors and developers:** confirm coverage, content/layout
   trade-offs, and how much authoring freedom the customer wants.
4. **Implement a pilot:** build the agreed presets and models, then migrate
   representative pages, including complex cases, and validate them in UE.
5. **Migrate in batches:** apply the approved mapping, handle exceptions, and check
   content, links, reading order, and responsive behaviour before rollout.

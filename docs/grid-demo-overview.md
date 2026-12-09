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

The Grid is a standard **container block** with editable block-item children,
not custom AEM backend components or nested blocks.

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

### Why offer item options?

The motivation is to reuse one item model for closely related presentations instead
of offering a separate component for every variation. For example, Image and Text
has the same content fields whether the image appears above or below the text.
A presentation option avoids duplicating that model and adding more item types to
the Add menu.

These settings control presentation within an item. The outer grid arrangement,
including tracks and spanning areas, remains in the spreadsheet.

There is a trade-off: the extra column puts type/presentation metadata into the
source block HTML alongside the content. Removing it during JavaScript decoration
does not make the original markup semantic-content-only. This differs from the
original demo's stricter separation of content and layout.

Per-item presentation options are a design choice, not a requirement of the
spreadsheet-driven Grid approach. All current item models emit the type/options
cell; "optional" does not mean that cell is automatically omitted. The project team
can instead choose to derive presentation from the spreadsheet, or use separate
item models where the distinction is meaningful. The final choice should reflect
the desired authoring experience and markup requirements.

### Empty and prefilled starting points

The **Grid** group in UE's Add menu offers multiple definitions sharing the same
Grid model, child filter, and renderer:

| Definition | Initial content |
|---|---|
| Grid | Empty Grid, Default layout |
| Grid (Spotlight large) | Spotlight large layout; six Facts and one Link List |
| Grid (Facts right) | Facts right layout; one Content Item and four Facts |

Prefilled definitions create real child items with editable placeholder content.
They do not lock the layout or item count. Switching layouts does not reseed or
delete items.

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
| Placeholder experiment | Same authored page, experimental authoring hints | [UE with branch override](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-demo.html?ref=placeholderitems) |

## 2. Implementation changes and files

### Shared renderer and Crosswalk integration on main

| File | Purpose of the change |
|---|---|
| [blocks/grid/grid.js](https://github.com/msagolj/gridblock/blob/main/blocks/grid/grid.js) | Added the spreadsheet-driven renderer: loads layout/style data, maps items to areas, handles responsive and overflow placement, consumes item options, and preserves content nodes and UE instrumentation. |
| [scripts/grid-overrides.js](https://github.com/msagolj/gridblock/blob/main/scripts/grid-overrides.js) | Added shared parsing and validation for template areas, colour presets, per-area overrides, borders, and fact font sizes. |
| [blocks/grid/grid.css](https://github.com/msagolj/gridblock/blob/main/blocks/grid/grid.css) | Added responsive Grid styling and structured-item presentations, including image placement, Facts, Link Lists, narrow-area wrapping, and content-sized stacked text rows. |
| [blocks/grid/_grid.json](https://github.com/msagolj/gridblock/blob/main/blocks/grid/_grid.json) | Added the Grid container model/filter, four item definitions and models, item presentation options, conditional Fact image fields, and both prefilled templates. Link text is optional; URL remains required. |
| [models/_section.json](https://github.com/msagolj/gridblock/blob/main/models/_section.json) | Allowed sections to contain the empty Grid and both prefilled definitions. |
| [models/_component-definition.json](https://github.com/msagolj/gridblock/blob/main/models/_component-definition.json) | Put all Grid definitions in their own Add-menu group, separate from other blocks. Existing filters determine which definitions appear when adding to a section or a Grid. |
| [scripts/editor-support.js](https://github.com/msagolj/gridblock/blob/main/scripts/editor-support.js) | Added dynamic Grid and item labels, initially and after successful authoring updates. This code runs only in the authoring context. |
| [component-definition.json](https://github.com/msagolj/gridblock/blob/main/component-definition.json) | Generated registration of components, Add-menu grouping, and creation templates. |
| [component-models.json](https://github.com/msagolj/gridblock/blob/main/component-models.json) | Generated UE field definitions and options. |
| [component-filters.json](https://github.com/msagolj/gridblock/blob/main/component-filters.json) | Generated rules for which components can be added to sections and Grids. |
| [README.md](https://github.com/msagolj/gridblock/blob/main/README.md) | Replaced the boilerplate/developer overview with a concise authoring guide and example links. |

The three root component JSON files are generated from the partials using
`npm run build:json`; they are not edited manually.

### Placeholder experiment only

These additions are on `placeholderitems`, not main. The branch includes the latest
main changes, including the structured item models and options-column handling.

| Branch file | Purpose |
|---|---|
| [placeholderitems: grid.js](https://github.com/msagolj/gridblock/blob/placeholderitems/blocks/grid/grid.js) | Adds temporary missing-slot elements, empty-item detection, overflow marking, and separate authoring placements. Processes the current options cell before checking whether an item is empty. |
| [placeholderitems: grid.css](https://github.com/msagolj/gridblock/blob/placeholderitems/blocks/grid/grid.css) | Shows dashed slots, empty-item labels, and red overflow outlines only in UE edit mode. Preview uses the normal content layout. |
| [placeholderitems: README.md](https://github.com/msagolj/gridblock/blob/placeholderitems/README.md) | Documents how to open and use the experiment. |

### Content and existing infrastructure

- The spreadsheet, demo pages, and selected images are authored in AEM, not stored
  as local content fixtures. The prefilled page intentionally retains template
  defaults; the gallery and structured-item page use workshop content.
- The project already enabled composite multifields in
  [xwalk.json](https://github.com/msagolj/gridblock/blob/main/xwalk.json); the Link List uses that existing setting.
- The boilerplate's [model aggregation](https://github.com/msagolj/gridblock/blob/main/models/_component-models.json) and
  [filter aggregation](https://github.com/msagolj/gridblock/blob/main/models/_component-filters.json) already discover block
  partials and did not need Grid-specific changes.
- No custom AEM backend component was added, and
  [scripts/aem.js](https://github.com/msagolj/gridblock/blob/main/scripts/aem.js) was not modified.

This is a POC using standard EDS and UE mechanisms, not a product-support or
roadmap commitment for the customer's final solution.

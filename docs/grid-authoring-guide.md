# Grid Authoring Guide

Use the Grid block in AEM's Universal Editor to arrange facts, images, text, and links.
Choose a layout, add items, and edit their content in the properties panel.

## Example pages

| Page | What it shows | Links |
|---|---|---|
| Layout gallery | All six layouts with workshop content | [Edit in UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-demo.html) / [Preview](https://main--gridblock--msagolj.aem.page/grid-demo) |
| Structured grid items | All four item types and their presentation options | [Edit in UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-structured.html) / [Preview](https://main--gridblock--msagolj.aem.page/grid-structured) |
| Prefilled grid block templates | The default content created by each prefilled Grid | [Edit in UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/grid-prefilled.html) / [Preview](https://main--gridblock--msagolj.aem.page/grid-prefilled) |
| Standalone Link List | The Grid Link List model reused outside a Grid | [Edit in UE](https://author-p130360-e1368254.adobeaemcloud.com/ui#/@sitesinternal/aem/universal-editor/canvas/author-p130360-e1368254.adobeaemcloud.com/content/gridblock/link-list.html) / [Preview](https://main--gridblock--msagolj.aem.page/link-list) |

Editing requires access to the AEM author environment.

![The Spotlight layout in Universal Editor with the Grid selected in the content tree](images/grid-example-editor.jpg)

The layout gallery shows authored content alongside UE's content tree.

## Add a grid

Select a section, open **Add**, select the **Grid** group on the left, and choose a starting point:

![The Add component dialog with the Grid group and its three starting points](images/grid-add-dialog.jpg)

| Component | Starting content |
|---|---|
| Grid | Empty grid with the Default layout |
| Grid (Spotlight large) | Spotlight large layout, six Facts, and one Link List |
| Grid (Facts right) | Facts right layout, one Content Item, and four Facts |

Prefilled grids create real, editable items. Replace the placeholder text, values,
and links, and choose images where needed. You can still add, remove, or reorder items
and change the layout. Switching layouts does not restore the starting content.

![A prefilled Spotlight large Grid with seven editable items and placeholder content](images/grid-prefilled-editor.jpg)

Spotlight large creates seven editable items, ready for your content.

## Add and edit items

Select the Grid and use **Add** to choose an item from the **Grid** group.
Select an item to edit its fields.

| Item | Content and options |
|---|---|
| Grid Fact | Required display value, such as `24`, `60+`, or `75%`; optional label and description. Choose **Fact only**, **Image above**, or **Image below**. |
| Grid Link List | Optional label, heading, and introduction, plus repeatable links. Each URL is required; Link text is optional and defaults to the URL. |
| Grid Image and Text | Image, alternative text, label, heading, and body text. Set **Image position** to **Above text** or **Below text**. |
| Grid Content Item | Main content and optional supporting content, both rich text. |

![A Grid Fact selected in the page, with Presentation, Label, Value, and Description fields open in Properties](images/grid-item-properties.jpg)

Select an item to open its fields in **Properties**.

For Facts, image fields appear only when an image presentation is selected.
Switching to **Fact only** hides the image without deleting it.
Choose images from AEM Assets, add descriptive alternative text, and wait for new
uploads to finish processing before checking the page.

To use the Link List outside a Grid, select a section and choose **Add > Blocks >
Link List**. It uses the same content model and fields as Grid Link List.

## Change the layout

Select the Grid, then choose **Layout preset** in the properties panel:
Default, Spotlight, Tiles, Spotlight 2, Facts right, or Spotlight large.

![The standard layout dropdown on the left and the optional custom thumbnail picker on the right](images/grid-layout-picker.png)

Standard dropdown (left); [optional custom thumbnail picker](grid-layout-picker.md) (right).

- Item order determines which layout position each item occupies. Reorder items to
  change their placement.
- Switching layouts preserves all items and their content.
- Extra items appear in additional rows below the defined layout, not inside the
  last item. Unfilled positions remain empty.
- Item presentation options, such as image position, are separate from the Grid layout.

The content tree helps identify components: Grids show their selected layout
(`Grid: Spotlight large`), and items show their label, heading, or fact value
(`Grid Fact: Sessions`). These labels update as you edit.

## Visual layout hints

UE edit mode shows the selected layout even before all items have been added:

- Dashed slots labelled **A**, **B**, **C**, etc. show missing layout positions.
- Added items render normally, without placeholder labels, even when empty.
- Red outlines identify items placed below the selected layout because they overflow.

Use **Add** to create real items. These hints are not saved content and disappear
in UE Preview and public pages. They are included on main; no branch override is needed.

![An empty Default Grid in Universal Editor with dashed positions labelled A through H](images/grid-empty-placeholders.jpg)

An empty Default Grid shows its eight positions before items are added.

## Preview your page

Use **Preview** to check the page without editing controls. Check mobile, tablet,
and desktop sizes, especially after changing layouts or adding items.

## Shared layout settings

Layouts and colours are stored in the [Grid spreadsheet](https://author-p130360-e1368254.adobeaemcloud.com/ui#/aem/editor.html/content/gridblock/styles/grid.html):
`grid-styles` holds layout presets; `color-presets` holds colours and borders.
Changing a preset affects every Grid that uses it. Preview the spreadsheet and reload
the page after editing. Ask a developer to add new choices to the Layout preset menu.

![The grid-styles spreadsheet sheet showing layout slugs and desktop, tablet, and mobile template columns](images/grid-spreadsheet.jpg)

The **grid-styles** sheet contains the responsive template definitions.

Based on the [original grid demo](https://main--abbvie-ie--aemsites.aem.page/science),
adapted for AEM authoring with Universal Editor.

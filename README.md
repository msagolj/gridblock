# AEM authoring proof of concept

A sample Edge Delivery Services project using AEM authoring and Universal Editor
(Crosswalk). It demonstrates spreadsheet-defined Grid layouts, reusable structured
items, empty and prefilled starting points, and visual hints for missing or
overflowing items while editing.

The project also includes a standalone Link List that shares its model with a Grid
item, plus a separate Download component.

## Documentation

- [Grid Authoring Guide](docs/grid-authoring-guide.md): adding content, choosing
  layouts, understanding visual hints, and opening the example pages.
- [Grid implementation](docs/implementation.md): architecture, source links,
  authoring trade-offs, and a suggested migration approach.
- [Optional custom Grid layout picker](docs/grid-layout-picker.md): a local UE
  extension prototype with spreadsheet-driven thumbnails to test, build on, or extend.

Main uses the standard layout dropdown. The custom picker remains optional on the
`grid-layout-picker` branch and is not installed environment-wide.

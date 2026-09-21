# Universal Editor: registering components

The Universal Editor is AEM's WYSIWYG editor, which allows editing content live and in context, with visual preview, in both headless and headful scenarios.

For a block to appear as an editable component, it needs to be declared in three JSON files at the repository root and instrumented in the DOM.

## component-definition.json

Defines what shows up in the author's component list.

```json
{
  "groups": [
    {
      "title": "Blocks",
      "id": "blocks",
      "components": [
        {
          "title": "Products",
          "id": "products",
          "plugins": {
            "xwalk": {
              "page": {
                "resourceType": "core/franklin/components/block/v1/block",
                "template": {
                  "name": "Products",
                  "model": "products",
                  "category": "all",
                  "limit": "12"
                }
              }
            }
          }
        }
      ]
    }
  ]
}
```

The `template` defines the initial values when the author inserts the component. The `model` points to the id in `component-models.json`.

## component-models.json

Defines the editable fields in the properties panel.

```json
[
  {
    "id": "products",
    "fields": [
      {
        "component": "text",
        "name": "category",
        "label": "Category",
        "valueType": "string"
      },
      {
        "component": "number",
        "name": "limit",
        "label": "Number of items",
        "valueType": "number"
      },
      {
        "component": "select",
        "name": "layout",
        "label": "Layout",
        "options": [
          { "name": "Grid", "value": "grid" },
          { "name": "List", "value": "list" }
        ]
      }
    ]
  }
]
```

Useful `component` types: `text`, `text-area`, `richtext`, `number`, `boolean`, `select`, `multiselect`, `reference` (for assets), `aem-content` (for pages), `date-time`.

## component-filters.json

Controls where each component can be inserted.

```json
[
  {
    "id": "section",
    "components": ["products", "hero", "cards"]
  }
]
```

Without an entry in the filter, the component exists but the author can't insert it anywhere. It's the number one cause of "I created the component and it doesn't show up."

## DOM instrumentation

For the editor to know what's editable, elements need `data-aue-*` attributes:

- `data-aue-resource` — the resource path in AEM
- `data-aue-type` — `component`, `text`, `richtext`, `media`, `container`
- `data-aue-prop` — the model property name
- `data-aue-label` — friendly label in the editor

In the boilerplate's standard flow, these attributes already come in the delivered HTML. If your `decorate` **replaces** the DOM instead of transforming it, the attributes are lost and the element stops being editable.

Rule of thumb: instead of `block.innerHTML = '...'` at the whole-block level, prefer moving the original elements into the new structure (`newContainer.append(originalElement)`), preserving the attributes. When you really need to clear things out, copy the `data-aue-*` attributes onto the new nodes.

## Debugging checklist

1. Component doesn't appear in the list → missing from `component-definition.json` or the JSON is invalid.
2. Appears but can't be inserted → missing from `component-filters.json`.
3. Inserts but the properties panel is empty → `model` doesn't match any id in `component-models.json`.
4. Text isn't editable in-place → `decorate` destroyed the `data-aue-*` attributes.
5. Nothing changes after a push → check you're on the `main` branch and that the Sidekick did a Preview.

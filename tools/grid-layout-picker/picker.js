import { attach, register } from '@adobe/uix-guest';
import {
  baseColorStyle, getColorStyle, indexColorStyles, mergeColorStyles, normalizeStyle,
  parseGridOverrides, parseTemplate,
} from '../../scripts/grid-overrides.js';

const EXTENSION_ID = 'grid-layout-picker';
const fieldset = document.getElementById('layouts');
const cards = document.getElementById('cards');
const status = document.getElementById('status');
const error = document.getElementById('error');
const refresh = document.getElementById('refresh');
const context = document.getElementById('context');
const selection = document.getElementById('selection');
let connection;
let currentValue = 'default';
let readOnly = false;
let height = 0;

function showError(failure) {
  error.textContent = failure.message;
  error.hidden = false;
  status.textContent = '';
}

function updateSelection() {
  cards.querySelectorAll('input').forEach((input) => {
    input.checked = input.value === currentValue;
  });
  const selected = [...cards.querySelectorAll('input')].find((input) => input.checked);
  selection.textContent = selected
    ? `Selected: ${selected.dataset.label}`
    : `The saved layout "${currentValue}" is not in this spreadsheet. Choose a replacement or refresh.`;
}

async function selectLayout(event) {
  const input = event.target;
  if (!input.matches('input[type="radio"]')) return;
  fieldset.disabled = true;
  refresh.disabled = true;
  error.hidden = true;
  status.textContent = 'Applying layout...';
  try {
    if (connection) await connection.host.field.onChange(input.value);
    currentValue = input.value;
    status.textContent = connection ? 'Layout selected.' : 'Preview selection only; no AEM content changed.';
  } catch (failure) {
    showError(failure);
  } finally {
    updateSelection();
    fieldset.disabled = readOnly;
    refresh.disabled = false;
  }
}

function createCard(row, colors) {
  if (typeof row.slug !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(row.slug)) {
    throw new Error('Each layout needs a unique, lowercase slug with optional hyphens.');
  }
  const layout = parseTemplate(row['template-areas']);
  if (!layout) throw new Error(`Invalid desktop template for "${row.slug}".`);
  const areas = [...layout.areas].filter((area) => area !== '.');
  const base = getColorStyle(colors, baseColorStyle(row));
  const overrides = parseGridOverrides(row.overrides);
  const label = row.name || row.slug.replace(/-/g, ' ').replace(/^./, (letter) => letter.toUpperCase());
  const card = document.createElement('label');
  card.className = 'layout-card';
  const title = document.createElement('span');
  title.className = 'layout-name';
  const input = document.createElement('input');
  input.type = 'radio';
  input.name = 'layout';
  input.value = row.slug;
  input.dataset.label = label;
  title.append(input, document.createTextNode(label));
  const thumbnail = document.createElement('span');
  thumbnail.className = 'thumbnail';
  thumbnail.setAttribute('aria-hidden', 'true');
  thumbnail.style.gridTemplateAreas = layout.template;
  thumbnail.style.gridTemplateColumns = `repeat(${layout.columns}, minmax(0, 1fr))`;
  thumbnail.style.gridTemplateRows = `repeat(${layout.rows}, minmax(0, 1fr))`;
  areas.forEach((area) => {
    const values = mergeColorStyles(base, getColorStyle(colors, overrides[area] || ''));
    if (Object.values(values).some((value) => value === null)) {
      throw new Error(`Invalid color settings for "${row.slug}", area ${area}.`);
    }
    const cell = document.createElement('span');
    cell.style.gridArea = area;
    if (values['cell-background-color']) cell.style.backgroundColor = values['cell-background-color'];
    if (values['foreground-color']) cell.style.color = values['foreground-color'];
    cell.textContent = area.toUpperCase();
    thumbnail.append(cell);
  });
  const meta = document.createElement('span');
  meta.className = 'layout-meta';
  meta.textContent = `${areas.length} positions`;
  card.append(title, thumbnail, meta);
  return card;
}

async function loadLayouts() {
  error.hidden = true;
  fieldset.disabled = true;
  refresh.disabled = true;
  status.textContent = 'Loading layouts...';
  try {
    const response = await fetch('/api/layouts', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Unable to load spreadsheet: HTTP ${response.status}`);
    const payload = await response.json();
    const rows = payload['grid-styles']?.data;
    const colorRows = payload['color-presets']?.data;
    if (!Array.isArray(rows) || !Array.isArray(colorRows) || !rows.length) {
      throw new Error('Expected non-empty grid-styles and color-presets sheets.');
    }
    const normalized = rows.map(normalizeStyle);
    if (new Set(normalized.map((row) => row.slug)).size !== normalized.length) {
      throw new Error('The spreadsheet contains duplicate layout slugs.');
    }
    const colors = indexColorStyles(colorRows);
    const elements = normalized.map((row) => createCard(row, colors));
    cards.replaceChildren(...elements);
    fieldset.hidden = false;
    fieldset.disabled = readOnly;
    updateSelection();
    status.textContent = `${rows.length} layouts available.`;
    return true;
  } catch (failure) {
    showError(failure);
    return false;
  } finally {
    refresh.disabled = false;
  }
}

async function renderField(standalone) {
  if (!standalone) {
    connection = await attach({ id: EXTENSION_ID });
    const [model, value, validationError] = await Promise.all([
      connection.host.field.getModel(),
      connection.host.field.getValue(),
      connection.host.field.getError(),
    ]);
    if (model.name !== 'classes') throw new Error('This renderer expects the Grid classes field.');
    readOnly = model.readOnly === true;
    if (value !== undefined && value !== null && typeof value !== 'string') {
      throw new Error('The layout value must be a string.');
    }
    currentValue = value || model.value || 'default';
    document.querySelector('h1').textContent = model.label;
    if (validationError) showError(new Error(String(validationError)));
  }
  context.textContent = standalone
    ? 'Local preview only. Open this extension in UE to edit a Grid.'
    : 'Desktop layout thumbnails. After previewing spreadsheet changes, refresh layouts and the page.';
  refresh.hidden = false;
  cards.addEventListener('change', selectLayout);
  refresh.addEventListener('click', async () => {
    const loaded = await loadLayouts();
    if (loaded && connection) {
      try {
        await connection.host.editorActions.refreshPage();
      } catch (failure) {
        showError(failure);
      }
    }
  });
  if (connection) {
    new ResizeObserver(() => {
      const next = Math.ceil(document.body.getBoundingClientRect().height + 16);
      if (next !== height) {
        height = next;
        connection.host.field.setHeight(next).catch(showError);
      }
    }).observe(document.body);
  }
  await loadLayouts();
}

async function start() {
  if (window.parent === window) {
    await renderField(true);
  } else if (window.location.hash === '#/field') {
    await renderField(false);
  } else {
    await register({
      id: EXTENSION_ID,
      methods: {
        canvas: {
          getRenderers() {
            return [{
              dataType: 'grid-layout-picker',
              url: '/index.html#/field',
            }];
          },
        },
      },
    });
    context.textContent = 'Grid layout picker registered.';
  }
}

start().catch(showError);

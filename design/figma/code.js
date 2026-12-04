// Creates the WeatherBuddy sign-in, registration, and current-weather mockups as editable Figma layers.
// Positions match the app at a 1440-pixel-wide desktop window.
const palette = {
  text: 'fdf3e7', muted: 'cfc1e3', sun: 'ffb84d', coral: 'ff7e5f', ink: '2a1408',
  cardInk: '4a1f2e', border: '9d8cbc', glass: '2a1e46', glassEdge: 'ffd6a0', inputFill: '0a0618',
};
const regular = { family: 'Inter', style: 'Regular' };
const semibold = { family: 'Inter', style: 'Semi Bold' };
const bold = { family: 'Inter', style: 'Bold' };
const extraBold = { family: 'Inter', style: 'Extra Bold' };

function rgb(hex) {
  return {
    r: parseInt(hex.slice(0, 2), 16) / 255,
    g: parseInt(hex.slice(2, 4), 16) / 255,
    b: parseInt(hex.slice(4, 6), 16) / 255,
  };
}

function solid(hex, opacity = 1) {
  return { type: 'SOLID', color: rgb(hex), opacity };
}

// stops: [hex, position, alpha?]. Transforms map the layer's unit square to gradient space.
function gradient(type, gradientTransform, stops) {
  return {
    type, gradientTransform,
    gradientStops: stops.map(([hex, position, a = 1]) => ({ color: { ...rgb(hex), a }, position })),
  };
}

const downward = [[0, 1, 0], [-1, 0, 1]];
const diagonal = [[0.5, 0.5, 0], [-0.5, 0.5, 0.5]];

// A radial glow centered at (cx, cy) with radii (rx, ry), all as fractions of the layer size.
function glow(cx, cy, rx, ry, stops) {
  return gradient('GRADIENT_RADIAL', [
    [1 / (2 * rx), 0, 0.5 - cx / (2 * rx)],
    [0, 1 / (2 * ry), 0.5 - cy / (2 * ry)],
  ], stops);
}

const sunButton = gradient('GRADIENT_LINEAR', diagonal, [['ffd27a', 0], [palette.sun, 0.5], ['ff9a5a', 1]]);

function shadow(hex, alpha, y, radius, spread = 0) {
  return {
    type: 'DROP_SHADOW', color: { ...rgb(hex), a: alpha }, offset: { x: 0, y }, radius, spread,
    visible: true, blendMode: 'NORMAL',
  };
}

// Shadows and blurs are decoration: if a Figma version rejects one, keep the layer without it.
function addEffects(node, effects) {
  try {
    node.effects = effects;
  } catch {
    node.effects = [];
  }
}

function frame(parent, name, x, y, width, height, fills, radius = 0) {
  const node = figma.createFrame();
  node.name = name;
  node.resize(width, height);
  node.fills = fills;
  node.cornerRadius = radius;
  parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

function outline(node, hex, opacity = 1, weight = 1) {
  node.strokes = [solid(hex, opacity)];
  node.strokeWeight = weight;
  node.strokeAlign = 'INSIDE';
}

function label(parent, value, x, y, size, color = palette.text, font = regular) {
  const node = figma.createText();
  node.fontName = font;
  node.fontSize = size;
  node.characters = value;
  node.fills = typeof color === 'string' ? [solid(color)] : [color];
  parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

// A pill whose only layer is its centered caption; the layer name matches the caption.
function pill(parent, value, x, y, width, height, fills, textColor, font, size = 16) {
  const node = frame(parent, value, x, y, width, height, fills, height / 2);
  const text = label(node, value, 0, Math.round((height - size * 1.21) / 2), size, textColor, font);
  text.textAlignHorizontal = 'CENTER';
  text.resize(width, text.height);
  return node;
}

function glass(parent, name, x, y, width, height, radius, extraFills = []) {
  const node = frame(parent, name, x, y, width, height, [solid(palette.glass, 0.72), ...extraFills], radius);
  outline(node, palette.glassEdge, 0.22);
  addEffects(node, [shadow('05020f', 0.55, 24, 60), { type: 'BACKGROUND_BLUR', radius: 14, visible: true }]);
  return node;
}

function input(parent, name, x, y, width, value) {
  const node = frame(parent, name, x, y, width, 48, [solid(palette.inputFill, 0.45)], 24);
  outline(node, palette.border, 1, 1.5);
  if (value) label(node, value, 19, 14, 16);
  return node;
}

function button(parent, value, x, y, width) {
  const node = pill(parent, value, x, y, width, 48, [sunButton], palette.ink, extraBold);
  addEffects(node, [shadow('ff8c46', 0.35, 6, 20)]);
  return node;
}

function screen(page, name, x, height) {
  const node = frame(page, name, x, 0, 1440, height, [
    gradient('GRADIENT_LINEAR', downward, [
      ['140f26', 0], ['2a1a45', 0.5], ['4d2350', 0.85], ['6b2c4c', 1],
    ]),
    glow(0.5, 1.05, 1.2, 0.45, [[palette.coral, 0, 0.45], [palette.coral, 0.7, 0]]),
  ]);

  const stars = [[0.12, 0.18], [0.28, 0.09], [0.47, 0.22], [0.66, 0.12], [0.83, 0.26], [0.92, 0.06], [0.06, 0.38]];
  stars.forEach(([left, top], index) => {
    frame(node, `Star ${index + 1}`, Math.round(left * 1440), Math.round(top * 900), 2, 2, [solid('ffffff', 0.8)], 1);
  });

  const header = frame(node, 'Header', 0, 0, 1440, 76, [solid('140f26', 0.55)]);
  frame(node, 'Header divider', 0, 76, 1440, 1, [solid(palette.glassEdge, 0.22)]);
  const sun = frame(header, 'Sun', 208, 27, 22, 22, [
    glow(0.35, 0.35, 0.75, 0.75, [['fff1c7', 0], [palette.sun, 0.55], [palette.coral, 1]]),
  ], 11);
  addEffects(sun, [shadow(palette.sun, 0.55, 0, 14, 3)]);
  label(header, 'WeatherBuddy', 240, 22, 24, gradient('GRADIENT_LINEAR', [[1, 0, 0], [0, 1, 0]], [
    ['ffd98a', 0], [palette.sun, 0.45], [palette.coral, 1],
  ]), extraBold);
  return { node, header };
}

function authCard(node, name, height, heading, description) {
  const card = glass(node, name, 496, 165, 448, height, 28, [
    glow(0.92, 0, 120 / 448, 120 / height, [[palette.sun, 0, 0.5], [palette.coral, 0.6, 0.16], [palette.coral, 1, 0]]),
  ]);
  label(card, heading, 37, 37, 36, palette.text, extraBold);
  label(card, description, 37, 93, 16, palette.muted);
  return card;
}

function field(card, name, x, y, width, value) {
  label(card, name, x, y, 16, palette.text, bold);
  input(card, `${name} field`, x, y + 28, width, value);
}

function switchLink(card, prompt, link, promptX, linkX, y) {
  label(card, prompt, promptX, y, 16, palette.muted);
  const text = label(card, link, linkX, y, 16, palette.sun, bold);
  text.textDecoration = 'UNDERLINE';
}

function makeLogin(page) {
  const { node } = screen(page, 'Sign in · Desktop', 0, 900);
  const card = authCard(node, 'Sign-in form', 476, 'Sign in', 'Look up current weather by U.S. ZIP code.');
  field(card, 'Email address', 37, 147, 374);
  field(card, 'Password', 37, 242, 374);
  button(card, 'Sign in', 37, 343, 374);
  switchLink(card, 'New to WeatherBuddy?', 'Create an account', 71, 242, 415);
}

function makeRegister(page) {
  const { node } = screen(page, 'Create an account · Desktop', 1512, 960);
  const card = authCard(node, 'Registration form', 740, 'Create an account',
    'Join WeatherBuddy to check current weather by U.S.\nZIP code.');
  field(card, 'First name', 37, 171, 179);
  field(card, 'Last name', 232, 171, 179);
  field(card, 'Email address', 37, 266, 374);
  field(card, 'Password', 37, 361, 374);
  label(card, 'Use at least 8 characters, an uppercase letter, a digit, and\na symbol such as ! or #.',
    45, 445, 14, palette.muted);
  field(card, 'Confirm password', 37, 506, 374);
  button(card, 'Create account', 37, 607, 374);
  switchLink(card, 'Already have an account?', 'Sign in', 106, 290, 680);
}

function makeWeather(page) {
  const { node, header } = screen(page, 'Current weather · Desktop', 3024, 900);
  label(header, 'Jordan Parker', 1020, 28, 16, palette.muted);
  const signOut = pill(header, 'Sign out', 1132, 16, 100, 44, [solid('ffffff', 0.06)], palette.sun, bold);
  outline(signOut, palette.glassEdge, 0.22);

  label(node, 'Current\nweather', 208, 129, 44, palette.text, extraBold);

  const zipPanel = glass(node, 'ZIP code form', 208, 250, 320, 181, 24);
  label(zipPanel, 'U.S. ZIP code', 23, 22, 16, palette.text, bold);
  input(zipPanel, 'ZIP code field', 23, 51, 275, '60601');
  button(zipPanel, 'Get weather', 23, 111, 275);

  const unitPanel = glass(node, 'Temperature unit', 208, 447, 320, 123, 24);
  label(unitPanel, 'Temperature unit', 23, 19, 16, palette.text, bold);
  const options = frame(unitPanel, 'Unit switch', 23, 49, 275, 52, [solid(palette.inputFill, 0.45)], 26);
  outline(options, palette.border, 1, 1.5);
  const selected = pill(options, '°F', 5, 6, 130, 40, [sunButton], palette.ink, extraBold, 17);
  addEffects(selected, [shadow('ff8c46', 0.35, 4, 14)]);
  pill(options, '°C', 139, 6, 130, 40, [], palette.muted, extraBold, 17);

  // These sample values illustrate the layout. The app shows live values.
  const card = frame(node, 'Current conditions', 576, 129, 656, 394, [
    gradient('GRADIENT_LINEAR', diagonal, [
      ['ffd27a', 0], [palette.sun, 0.35], [palette.coral, 0.75], ['e0607e', 1],
    ]),
    glow(0.95, 0.05, 112 / 656, 112 / 394, [['fff8dc', 0, 0.85], ['ffe6a0', 0.5, 0.35], ['ffe6a0', 1, 0]]),
  ], 32);
  addEffects(card, [shadow('ff6e50', 0.28, 24, 60)]);
  label(card, 'Chicago, IL', 36, 36, 30, palette.ink, extraBold);
  label(card, 'ZIP 60601 · Dec 3, 6:15 PM GMT-6', 36, 81, 16, palette.cardInk, semibold);
  label(card, '50°F', 36, 118, 88, palette.ink, extraBold);
  pill(card, 'Overcast', 36, 218, 104, 35, [solid(palette.ink, 0.12)], palette.ink, bold, 18);

  const metrics = [['FEELS LIKE', '46°F'], ['HUMIDITY', '88%'], ['WIND', '6 mph S']];
  metrics.forEach(([name, value], index) => {
    const tile = frame(card, name, 36 + index * 199, 281, 187, 77, [solid('ffffff', 0.3)], 16);
    outline(tile, 'ffffff', 0.4);
    const caption = label(tile, name, 17, 14, 13, palette.cardInk, bold);
    caption.letterSpacing = { value: 6, unit: 'PERCENT' };
    label(tile, value, 17, 36, 19, palette.ink, extraBold);
  });

  label(node, 'Weather data from', 1029, 539, 14, palette.muted);
  label(node, 'Open-Meteo.', 1150, 539, 14, palette.sun);
}

async function createScreens() {
  await Promise.all([regular, semibold, bold, extraBold].map((font) => figma.loadFontAsync(font)));
  const page = figma.createPage();
  page.name = 'WeatherBuddy · UI design';
  await figma.setCurrentPageAsync(page);
  makeLogin(page);
  makeRegister(page);
  makeWeather(page);
  figma.viewport.scrollAndZoomIntoView(page.children);
}

createScreens().then(
  () => figma.closePlugin('Created the sign-in, registration, and current-weather designs.'),
  (error) => figma.closePlugin(`Could not create the designs. ${error.message}`),
);

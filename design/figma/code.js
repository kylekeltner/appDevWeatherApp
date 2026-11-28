// Creates the login and current-weather mockups as editable Figma layers.
const palette = {
  sky: 'eef4fb', white: 'ffffff', ink: '13263e', muted: '475c74',
  blue: '1f56a8', border: '74879e', navy: '16345b', panelText: 'd9e8fb',
};
const regular = { family: 'Inter', style: 'Regular' };
const bold = { family: 'Inter', style: 'Bold' };

function fill(hex) {
  return [{ type: 'SOLID', color: {
    r: parseInt(hex.slice(0, 2), 16) / 255,
    g: parseInt(hex.slice(2, 4), 16) / 255,
    b: parseInt(hex.slice(4, 6), 16) / 255,
  } }];
}

function frame(parent, name, x, y, width, height, color, radius = 0) {
  const node = figma.createFrame();
  node.name = name;
  node.resize(width, height);
  node.fills = fill(color);
  node.cornerRadius = radius;
  parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

function label(parent, value, x, y, size, color = palette.ink, font = regular) {
  const node = figma.createText();
  node.fontName = font;
  node.fontSize = size;
  node.characters = value;
  node.fills = fill(color);
  parent.appendChild(node);
  node.x = x;
  node.y = y;
  return node;
}

function input(parent, name, x, y, width, value) {
  const node = frame(parent, name, x, y, width, 46, palette.white, 8);
  node.strokes = fill(palette.border);
  if (value) label(node, value, 12, 13, 16);
}

function button(parent, value, x, y, width) {
  const node = frame(parent, value, x, y, width, 46, palette.blue, 8);
  const text = label(node, value, 0, 13, 16, palette.white, bold);
  text.x = (width - text.width) / 2;
}

function screen(page, name, x) {
  const node = frame(page, name, x, 0, 1440, 900, palette.sky);
  const header = frame(node, 'Header', 0, 0, 1440, 72, palette.white);
  label(header, 'myWeather', 272, 23, 22, palette.ink, bold);
  return { node, header };
}

function makeLogin(page) {
  const { node } = screen(page, 'Login · Desktop', 0);
  const card = frame(node, 'Login form', 500, 159, 440, 446, palette.white, 18);
  label(card, 'Sign in', 32, 37, 32, palette.ink, bold);
  label(card, 'Look up current weather by U.S. ZIP code.', 32, 87, 16, palette.muted);
  label(card, 'Email address', 32, 139, 16, palette.ink, bold);
  input(card, 'Email address field', 32, 163, 376);
  label(card, 'Password', 32, 231, 16, palette.ink, bold);
  input(card, 'Password field', 32, 255, 376);
  label(card, 'Use at least 8 characters, an uppercase letter, a digit,\nand a symbol such as ! or #.', 32, 310, 14, palette.muted);
  button(card, 'Sign in', 32, 367, 376);
}

function makeWeather(page) {
  const { node, header } = screen(page, 'Current weather · Desktop', 1512);
  label(header, 'Jordan Parker', 989, 26, 16, palette.muted);
  label(header, 'Sign out', 1102, 26, 16, palette.blue, bold);
  label(node, 'Current weather', 272, 124, 42, palette.ink, bold);
  label(node, 'U.S. ZIP code', 272, 200, 16, palette.ink, bold);
  input(node, 'ZIP code field', 272, 226, 224, '60601');
  button(node, 'Get weather', 508, 226, 144);

  // These sample values illustrate the layout. The app uses live values.
  const card = frame(node, 'Current conditions', 272, 301, 896, 338, palette.navy, 18);
  label(card, 'Chicago, IL', 32, 32, 28, palette.white, bold);
  label(card, 'ZIP 60601 · Nov 27, 2:15 PM', 32, 72, 16, palette.panelText);
  label(card, '42°F', 32, 114, 64, palette.white, bold);
  label(card, 'Partly cloudy', 32, 196, 20, palette.white, bold);
  frame(card, 'Metric divider', 32, 242, 832, 1, '526b8b');
  const metrics = [
    ['Feels like', '36°F'], ['Humidity', '62%'], ['Wind', '11 mph NW'],
  ];
  metrics.forEach(([name, value], index) => {
    const x = 32 + index * 278;
    label(card, name, x, 252, 14, palette.panelText);
    label(card, value, x, 275, 18, palette.white, bold);
  });
  label(node, 'Weather data from Open-Meteo.', 272, 653, 14, palette.muted);
}

async function createScreens() {
  await Promise.all([figma.loadFontAsync(regular), figma.loadFontAsync(bold)]);
  const page = figma.createPage();
  page.name = 'myWeather · UI design';
  await figma.setCurrentPageAsync(page);
  makeLogin(page);
  makeWeather(page);
  figma.viewport.scrollAndZoomIntoView(page.children);
}

createScreens().then(
  () => figma.closePlugin('Created the login and current-weather designs.'),
  (error) => figma.closePlugin(`Could not create the designs. ${error.message}`),
);

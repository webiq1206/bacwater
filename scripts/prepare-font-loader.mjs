import assert from 'node:assert/strict';
import {createRequire} from 'node:module';

// Next now resolves extensionless Google Fonts files natively. Keep this
// regression check in postinstall without writing to installed dependencies.
const require = createRequire(import.meta.url);
const {findFontFilesInCss} = require('next/dist/compiled/@next/font/dist/google/find-font-files-in-css.js');
for (const [format,ext] of [['woff2','woff2'],['woff','woff'],['truetype','ttf'],['opentype','otf']]) {
  const [font] = findFontFilesInCss("/* latin */\n  src: url(https://fonts.gstatic.com/l/font?kit=check) format('" + format + "');", ['latin']);
  assert.equal(font.ext,ext);
  assert.equal(font.preloadFontFile,true);
}
console.log('PASS Next font discovery for extensionless font URLs.');

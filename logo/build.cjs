// Regenerates the static logo SVGs from ../js/brand.js.   Run: node logo/build.cjs
const fs = require('fs');
const path = require('path');
const DC = require('../js/brand.js');
const P = DC.PALETTE;
const out = (name, svg) => { fs.writeFileSync(path.join(__dirname, name), svg + '\n', 'utf8'); console.log('wrote', name); };

out('mark-on-light.svg', DC.markSVG({ size: 480, variant: 'light' }));
out('mark-on-dark.svg', DC.markSVG({ size: 480, variant: 'dark' }));
out('mark-flat.svg', DC.markSVG({ size: 480, variant: 'flat' }));
out('mark-mono-ink.svg', DC.markSVG({ size: 480, variant: 'mono', color: P.ink }));
out('mark-mono-paper.svg', DC.markSVG({ size: 480, variant: 'mono', color: P.paper }));
out('wordmark-ink.svg', DC.wordSVG('DREAM CITY', { color: P.ink }));
out('wordmark-paper.svg', DC.wordSVG('DREAM CITY', { color: P.paper }));
out('wordmark-multi.svg', DC.wordSVG('DREAM CITY', { color: 'multi' }));
out('lockup-horizontal-on-light.svg', DC.lockupSVG({ variant: 'light' }));
out('lockup-horizontal-on-dark.svg', DC.lockupSVG({ variant: 'dark' }));
out('lockup-stacked-on-light.svg', DC.lockupSVG({ variant: 'light', stacked: true }));
out('lockup-stacked-on-dark.svg', DC.lockupSVG({ variant: 'dark', stacked: true }));

const icon = (bg, variant) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="Dream City Studio">' +
  '<rect width="512" height="512" rx="116" fill="' + bg + '"/>' +
  '<g transform="translate(86 76) scale(1.8)">' + DC.markInner({ variant }) + '</g></svg>';
out('app-icon-night.svg', icon(P.night, 'dark'));
out('app-icon-paper.svg', icon(P.paper, 'light'));

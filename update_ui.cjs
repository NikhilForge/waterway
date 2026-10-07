const fs = require('fs');
const path = require('path');

const cssPath = path.join(__dirname, 'client/src/index.css');
let css = fs.readFileSync(cssPath, 'utf8');

// Replace green/teal theme with Uber-like black/white theme in CSS
const cssReplacements = [
  { from: /#f7f8f5/g, to: '#f6f6f6' },
  { from: /#1b2730/g, to: '#000000' },
  { from: /#112d3b/g, to: '#000000' },
  { from: /rgba\(49, 151, 146, \.28\)/g, to: 'rgba(0,0,0,0.2)' },
  { from: /#53b9ad/g, to: '#000000' },
  { from: /#0e3b43/g, to: '#ffffff' },
  { from: /#83a4a8/g, to: '#999999' },
  { from: /#6e9399/g, to: '#777777' },
  { from: /rgba\(131, 201, 193, \.13\)/g, to: '#f0f0f0' },
  { from: /#6ed4c6/g, to: '#000000' },
  { from: /#f3b558/g, to: '#000000' },
  { from: /#d9ece3/g, to: '#e2e2e2' },
  { from: /#1f5f62/g, to: '#000000' },
  { from: /#e8f3ef/g, to: '#000000' },
  { from: /#7ea2a4/g, to: '#666666' },
  { from: /#277e7e/g, to: '#000000' },
  { from: /#1f6b6d/g, to: '#333333' },
  { from: /#d6e2db/g, to: '#e2e2e2' },
  { from: /#3d6664/g, to: '#000000' },
  { from: /#edf5f0/g, to: '#f6f6f6' },
  { from: /#153640/g, to: '#000000' },
  { from: /#4a9088/g, to: '#000000' },
  { from: /#1c3035/g, to: '#000000' },
  { from: /#768581/g, to: '#666666' },
  { from: /#49b9a5/g, to: '#000000' },
  { from: /#e2e9e2/g, to: '#eeeeee' },
  { from: /#80918d/g, to: '#666666' },
  { from: /#1d3538/g, to: '#000000' },
  { from: /#a0aca6/g, to: '#999999' },
  { from: /#a66a4b/g, to: '#000000' },
  { from: /#3d9b83/g, to: '#000000' },
  { from: /#84938f/g, to: '#666666' },
  { from: /#8a9690/g, to: '#666666' },
  { from: /#bbc7c0/g, to: '#cccccc' },
  { from: /#43ab9e/g, to: '#000000' },
  { from: /#e7a45d/g, to: '#666666' },
  { from: /#448f89/g, to: '#000000' },
  { from: /#1d6969/g, to: '#333333' },
  { from: /border-radius: 11px 11px 11px 4px;/g, to: 'border-radius: 0;' },
  { from: /border-radius: 9px/g, to: 'border-radius: 4px' },
  { from: /border-radius: 12px/g, to: 'border-radius: 4px' },
  { from: /border-radius: 8px/g, to: 'border-radius: 4px' },
  { from: /border-radius: 10px/g, to: 'border-radius: 4px' },
  { from: /border-radius: 14px/g, to: 'border-radius: 4px' },
  { from: /border-radius: 16px/g, to: 'border-radius: 4px' },
];

cssReplacements.forEach(r => { css = css.replace(r.from, r.to); });
fs.writeFileSync(cssPath, css);

const appPath = path.join(__dirname, 'client/src/App.tsx');
let appTsx = fs.readFileSync(appPath, 'utf8');

// Replace colors in App.tsx
const tsxReplacements = [
  { from: /#f6f8f6/g, to: '#f6f6f6' },
  { from: /#16363c/g, to: '#000000' },
  { from: /#6e8e89/g, to: '#666666' },
  { from: /#edf4f1/g, to: '#eeeeee' },
  { from: /#1f6b65/g, to: '#000000' },
  { from: /#e2f3ee/g, to: '#f0f0f0' },
  { from: /#1e6b62/g, to: '#000000' },
  { from: /#f5f8f6/g, to: '#ffffff' },
  { from: /#8cd2c3/g, to: '#000000' },
  { from: /#d8e3dc/g, to: '#e2e2e2' },
  { from: /#165951/g, to: '#000000' },
  { from: /#3e5b54/g, to: '#666666' },
  { from: /#4f655f/g, to: '#000000' },
  { from: /#d5e0d9/g, to: '#cccccc' },
  { from: /#223d38/g, to: '#000000' },
  { from: /#edf7f3/g, to: '#f6f6f6' },
  { from: /#d3e8df/g, to: '#e2e2e2' },
  { from: /#216a60/g, to: '#000000' },
  { from: /#547e76/g, to: '#666666' },
  { from: /#047857/g, to: '#008a00' }, // Keep green for savings, but maybe adjust
  { from: /#059669/g, to: '#008a00' },
  { from: /#328577/g, to: '#000000' },
  { from: /#183637/g, to: '#000000' },
  { from: /#6a7e78/g, to: '#666666' },
  { from: /#61847c/g, to: '#666666' },
  { from: /border-radius: "8px"/g, to: 'borderRadius: "4px"' },
  { from: /border-radius: "9px"/g, to: 'borderRadius: "4px"' },
];

tsxReplacements.forEach(r => { appTsx = appTsx.replace(r.from, r.to); });
fs.writeFileSync(appPath, appTsx);
console.log("Updated colors for Uber theme.");

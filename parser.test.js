const assert = require('assert');
function getArchiveIdentifier(input) {
  const url = new URL(input);
  const parts = url.pathname.split('/').filter(Boolean);
  const detailsIndex = parts.indexOf('details');
  if (detailsIndex !== -1 && parts[detailsIndex + 1]) return parts[detailsIndex + 1];
  const downloadIndex = parts.indexOf('download');
  if (downloadIndex !== -1 && parts[downloadIndex + 1]) return parts[downloadIndex + 1];
  return '';
}
assert.strictEqual(getArchiveIdentifier('https://archive.org/download/operaomniainunum01deni/operaomniainunum01deni.pdf'), 'operaomniainunum01deni');
assert.strictEqual(getArchiveIdentifier('https://archive.org/details/doctorisecstatic25deni'), 'doctorisecstatic25deni');
console.log('Parser tests passed.');

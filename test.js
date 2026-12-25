const assert = require('assert');
const { check, checkList } = require('./cin.js').CIN;
const ok = check('L17110MH1973PLC019786');
// Foreign company categories
const flc = check('U62099DL2026FLC000001', 2026);
assert(flc.valid);
assert(/foreign/i.test(flc.type));
assert.strictEqual(flc.warnings.length, 0);

// Public Nidhi company
const pln = check('U62099DL2026PLN000001', 2026);
assert(pln.valid);
assert(/Nidhi/i.test(pln.type));

// New and specialised ROC codes
for (const code of ['DC', 'MR', 'ME', 'UW', 'WR', 'PN', 'TZ']) {
    const result = check(`U62099${code}2026PTC000001`, 2026);
    assert(result.valid, `${code} should be accepted`);
}
assert(ok.valid && ok.listed === 'Listed' && ok.state === 'Maharashtra' && ok.year === 1973);
assert(check(' aaa-1234 ').valid);
assert(/hyphen/.test(check('AAA1234').errors[0]));
assert(/letter O/.test(check('L1711OMH1973PLC019786').errors[0]));
assert.strictEqual(check('U12345XX2030ABC000001', 2026).errors.length, 3);
assert(/21 characters/.test(check('hello').errors[0]));
assert(check('U62011UW2026PTC200001', 2026).valid);
assert.strictEqual(checkList('\nAAA-1234,\n\n').length, 1);
console.log('All tests passed');

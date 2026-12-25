// Pure decoding logic: no DOM, so it runs in the browser and in Node tests.
(function (root) {
  const STATES = {
    AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh', AS:'Assam', BR:'Bihar',
    CH:'Chandigarh', CT:'Chhattisgarh', DN:'Dadra and Nagar Haveli', DD:'Daman and Diu', DL:'Delhi',
    DC:'Delhi (ROC Delhi-II)', GA:'Goa', GJ:'Gujarat', HR:'Haryana', HP:'Himachal Pradesh',
    JK:'Jammu and Kashmir', JH:'Jharkhand', KA:'Karnataka', KL:'Kerala', LH:'Ladakh', LD:'Lakshadweep',
    MP:'Madhya Pradesh', MH:'Maharashtra', PN:'Maharashtra (ROC Pune)', MR:'Maharashtra (ROC Mumbai-II)',
    ME:'Maharashtra (ROC Nagpur)', MN:'Manipur', ML:'Meghalaya', MZ:'Mizoram', NL:'Nagaland',
    OR:'Odisha', OD:'Odisha', PY:'Puducherry', PB:'Punjab', RJ:'Rajasthan', SK:'Sikkim', TN:'Tamil Nadu',
    TZ:'Tamil Nadu (ROC Coimbatore)', TG:'Telangana', TS:'Telangana', TR:'Tripura', UP:'Uttar Pradesh',
    UW:'Uttar Pradesh (ROC UP-II)', UR:'Uttarakhand', UT:'Uttarakhand', WB:'West Bengal',
    WR:'West Bengal (ROC Kolkata-II)'
  };
  const NEW_2026 = ['DC', 'MR', 'ME', 'UW', 'WR'];
  const TYPES = {
    PTC:'Private limited company', PLC:'Public limited company', OPC:'One Person Company',
    NPL:'Section 8 (not-for-profit) company', GOI:'Union government company', SGC:'State government company',
    FTC:'Private subsidiary of a foreign company', FLC: 'Public limited foreign company incorporated in India',
    GAP:'Public company limited by guarantee', GAT:'Private company limited by guarantee',
    ULL:'Public unlimited company', ULT:'Private unlimited company', PLN: 'Public Nidhi Company'
  };
  const PARTS = [
    { key:'listing', label:'Listing', from:0, to:1, re:/^[LU]$/, rule:'must be L (listed) or U (unlisted)' },
    { key:'industry', label:'Industry', from:1, to:6, re:/^\d{5}$/, rule:'must be 5 digits' },
    { key:'state', label:'State', from:6, to:8, re:/^[A-Z]{2}$/, rule:'must be a 2-letter state code' },
    { key:'year', label:'Year', from:8, to:12, re:/^\d{4}$/, rule:'must be a 4-digit year' },
    { key:'type', label:'Type', from:12, to:15, re:/^[A-Z]{3}$/, rule:'must be a 3-letter type code' },
    { key:'number', label:'Reg. no.', from:15, to:21, re:/^\d{6}$/, rule:'must be 6 digits' }
  ];

  function check(raw, now = new Date().getFullYear()) {
    const id = raw.toUpperCase().replace(/[\s\u200B]/g, '');
    const out = { raw: raw.trim(), id, valid: false, kind: null, errors: [], warnings: [], parts: [] };

    if (/^[A-Z]{3}-\d{4}$/.test(id)) return { ...out, valid: true, kind: 'LLP' };
    if (/^[A-Z]{3}\d{4}$/.test(id)) {
      out.kind = 'LLP';
      out.errors.push(`Missing hyphen. Did you mean ${id.slice(0, 3)}-${id.slice(3)}?`);
      return out;
    }
    if (/^F\d{5}$/.test(id)) {
      out.errors.push('This looks like a foreign company number (FCRN), not a CIN or LLPIN.');
      return out;
    }
    if (id.length < 12 && id.includes('-')) {
      out.kind = 'LLP';
      out.errors.push('An LLPIN is 3 letters, a hyphen, then 4 digits, like AAA-1234.');
      return out;
    }
    if ((raw.match(/[LU]\d{5}[A-Z]{2}\d{4}/gi) || []).length > 1) {
      out.errors.push('More than one CIN on this line. Put each on its own line.');
      return out;
    }
    if (id.length !== 21) {
      out.errors.push(`A CIN has 21 characters; this has ${id.length}. An LLPIN looks like AAA-1234.`);
      return out;
    }

    out.kind = 'Company';
    out.parts = PARTS.map(p => {
      const text = id.slice(p.from, p.to);
      let error = p.re.test(text) ? null : `${p.label} (characters ${p.from + 1}${p.to - p.from > 1 ? '–' + p.to : ''}) ${p.rule}; found “${text}”.`;
      if (!error && p.key === 'state' && !STATES[text]) error = `“${text}” is not a known state or ROC code.`;
      if (!error && p.key === 'type' && !TYPES[text]) error = `“${text}” is not a known company type code.`;
      if (!error && p.key === 'year' && (+text < 1850 || +text > now)) error = `Year ${text} is outside 1850–${now}.`;
      if (error && /\d/.test(p.rule) && /O/.test(text)) error += ' Check for a letter O typed instead of zero.';
      if (error) out.errors.push(error);
      return { ...p, text, error };
    });
    out.valid = out.errors.length === 0;
    if (!out.valid) return out;

    const [listing, , state, year, type] = out.parts.map(p => p.text);
    Object.assign(out, {
      listed: listing === 'L' ? 'Listed' : 'Unlisted',
      state: STATES[state], year: +year, type: TYPES[type]
    });
    if (listing === 'L' && ['PTC', 'OPC'].includes(type)) out.warnings.push('Marked listed, which is unusual for this company type. Verify on MCA.');
    if (NEW_2026.includes(state) && +year < 2026) out.warnings.push(`Code ${state} began in 2026 but the year is ${year}. Verify on MCA.`);
    return out;
  }

  const checkList = text => text.split(/\r?\n/).map((l, i) => ({ l: l.replace(/^[\s"',;]+|[\s"',;]+$/g, ''), line: i + 1 }))
    .filter(x => x.l).map(x => ({ ...check(x.l), line: x.line }));

  root.CIN = { check, checkList };
})(typeof window === 'undefined' ? module.exports : window);

#!/usr/bin/env node
'use strict';
/**
 * BoringToolsKit calculation-tests runner.
 *
 * Loads each published reference case and executes the matching pure
 * calculation module, asserting output within tolerance.
 *
 * The modules in src/ are the calculation logic ONLY — no templates, no
 * browser UI, no analytics. Tools whose original formula reads DOM inputs
 * run through the minimal shim below, which maps `[data-key="x"]` lookups
 * to the reference-case input object. The math is unchanged.
 */
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const CASES = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference-cases.json'), 'utf8'));
const REGISTRY = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'index.json'), 'utf8'));

/** Minimal DOM shim for tools whose formula reads inputs via the DOM. */
function makeDomShim(input) {
  const valueOf = (key) => {
    const v = input[key];
    return v === undefined || v === null ? '' : String(v);
  };
  return {
    querySelector(sel) {
      const m = /data-key=["']([^"']+)["']/.exec(sel);
      const key = m ? m[1] : null;
      return key ? { value: valueOf(key), checked: !!input[key], valueOf: () => valueOf(key) } : null;
    },
    querySelectorAll() { return []; },
    getElementById() { return null; },
    addEventListener() {},
  };
}

const close = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

/**
 * Per-tool result adapters.
 *
 * Some formula cores return formatted strings or rich HTML objects rather than
 * flat data objects. These adapters extract the same structured fields the
 * reference cases assert against. They mirror the site's result contract.
 */
const ADAPTERS = {
  'percentage-calc': (out) => {
    // "15% of 200.00 = 30.00" or "From 100.00 to 125.00 = 25.00% increase"
    const text = String(out);
    const m = /=\s*([-\d,.]+)%/.exec(text) || /=\s*([-\d,.]+)$/.exec(text);
    const num = m ? parseFloat(m[1].replace(/,/g, '')) : NaN;
    const isChange = /change|from/i.test(text);
    return isChange
      ? { percent_change: num, result: num, text }
      : { result: num, text };
  },
  'bmi-calc': (out) => {
    if (!out || typeof out !== 'object') return out;
    const text = out.html || out.text || '';
    // <strong class="result-hero-value">25.1</strong>
    const bm = /result-hero-value">([\d.]+)</.exec(text);
    // <span class="bmi-cat-chip" style="...">Overweight</span>
    const cat = /bmi-cat-chip[^>]*>([^<]+)</.exec(text);
    return { bmi: bm ? parseFloat(bm[1]) : NaN, category: cat ? cat[1].trim() : (out.category || '') };
  },
  'debt-payoff': (out) => {
    // Returns {html, data} normally; some paths return a plain-text summary.
    if (out && typeof out === 'object' && out.data) return out.data;
    if (typeof out === 'string' || (out && typeof out === 'object' && out.error)) {
      const text = typeof out === 'string' ? out : out.error;
      // "Payoff Time: 7 months" / "Payoff Time: 1 year" / "Total Interest: $40.11"
      const months = (s) => {
        const m = /([\d.]+)\s*months?/i.exec(s);
        if (m) return parseFloat(m[1]);
        const y = /([\d.]+)\s*years?/i.exec(s);
        return y ? parseFloat(y[1]) * 12 : NaN;
      };
      const payoff = /Payoff Time:\s*([^,\n]+)/i.exec(text);
      const interest = /Total Interest:\s*\$?([\d,.]+)/i.exec(text);
      const base = /Base Payment Payoff:\s*([^,\n]+)/i.exec(text);
      const saved = /Interest Saved With Extra Payment:\s*\$?([\d,.]+)/i.exec(text);
      const result = {};
      if (payoff) { const v = months(payoff[1]); if (!isNaN(v)) result.payoff_months = v; }
      if (base) { const v = months(base[1]); if (!isNaN(v)) result.base_payoff_months = v; }
      if (interest) result.total_interest = parseFloat(interest[1].replace(/,/g, ''));
      if (saved) { result.interest_saved_positive = parseFloat(saved[1].replace(/,/g, '')) > 0; }
      if (Object.keys(result).length) return result;
      return { error: text };
    }
    return out;
  },
};

function run() {
  const cases = CASES.cases || [];
  const bySlug = {};
  for (const c of cases) (bySlug[c.slug] = bySlug[c.slug] || []).push(c);

  let passed = 0;
  let failed = 0;
  const failures = [];

  for (const [slug, slugCases] of Object.entries(bySlug)) {
    const reg = REGISTRY[slug];
    if (!reg) {
      failed += slugCases.length;
      failures.push(`${slug}: no module in registry`);
      continue;
    }
    const modPath = path.join(ROOT, 'src', reg.file);
    // Install the DOM shim globally for the duration of this tool's cases.
    // Pattern B tools read document.querySelector at CALL time, so the shim
    // must stay installed through every case, not just during require().
    global.document = makeDomShim(slugCases[0].inputs);
    global.window = global;
    delete require.cache[require.resolve(modPath)];
    const mod = require(modPath);
    if (typeof mod.calculate !== 'function') {
      failed += slugCases.length;
      failures.push(`${slug}: module does not export calculate()`);
      continue;
    }
    for (const tc of slugCases) {
      // Pattern B tools read inputs via the DOM at call time: rebuild the shim
      // for THIS case's inputs so each case gets its own values.
      global.document = makeDomShim(tc.inputs);
      const rawResult = mod.calculate(tc.inputs);
      // Normalize: formulas that render rich HTML return {html, data:{...}}.
      // The reference cases assert against the flat .data object.
      let result = rawResult && rawResult.data ? rawResult.data : rawResult;
      // Apply the per-tool adapter when one exists (string/HTML -> structured).
      if (ADAPTERS[slug]) result = ADAPTERS[slug](result);
      if (tc.expected && tc.expected.error) {
        if (!result || result.error !== tc.expected.error) {
          failed++;
          failures.push(`${slug}/${tc.id}: expected error ${tc.expected.error}, got ${JSON.stringify(result)}`);
          continue;
        }
        passed++;
        continue;
      }
      if (!result || result.error) {
        failed++;
        failures.push(`${slug}/${tc.id}: unexpected error ${JSON.stringify(result)}`);
        continue;
      }
      let ok = true;
      for (const [key, expected] of Object.entries(tc.expected)) {
        // Case keys are snake_case; formula .data keys are camelCase.
        const camel = key.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
        const actual = result[key] !== undefined ? result[key] : result[camel];
        if (typeof expected === 'number') {
          if (!close(actual, expected)) { ok = false; failures.push(`${slug}/${tc.id}.${key}: expected ${expected}, got ${actual}`); }
        } else if (actual !== expected) {
          ok = false; failures.push(`${slug}/${tc.id}.${key}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
        }
      }
      const s = JSON.stringify(result);
      if (/NaN|Infinity/.test(s)) { ok = false; failures.push(`${slug}/${tc.id}: non-finite output`); }
      if (ok) passed++; else failed++;
    }
  }

  console.log(`\nBoringToolsKit calculation tests`);
  console.log(`  ${passed} passed, ${failed} failed, ${passed + failed} total\n`);
  if (failures.length) {
    console.log('Failures:');
    for (const f of failures.slice(0, 40)) console.log(`  - ${f}`);
    process.exit(1);
  }
  process.exit(0);
}

run();

// The rest of tests/side-rule.test.mjs: the Spires, the Tempest and the Gardens.
const { rules } = await import('./helpers/rule.mjs'); rules(N => N >= 2);

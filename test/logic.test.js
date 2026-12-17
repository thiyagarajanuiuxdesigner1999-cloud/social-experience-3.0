const test = require('node:test');
const assert = require('node:assert');
const L = require('../server/logic');

test('seed has your story with counted repeat views', () => {
  const s = L.seedState(Date.now());
  const mine = s.stories.filter((x) => x.owner === 'you');
  const ins = L.insights(s, 'you', [mine[0].id]);
  assert.equal(ins.frequency, true);
  assert.equal(ins.viewers[0].viewer, 'thiyagarajan');
  assert.equal(ins.viewers[0].count, 10);
  assert.equal(ins.unique, 7);
  assert.equal(ins.total, 32);
});

test('views count when on, notice shown, own views never count', () => {
  const s = L.seedState(); const st = s.stories.find((x) => x.owner === 'you');
  const t = Date.now() + 10000;
  assert.deepEqual(L.recordView(s, st.id, 'you', t), { counted: false, notice: false, own: true });
  const r = L.recordView(s, st.id, 'narmatha', t);
  assert.equal(r.counted, true); assert.equal(r.notice, true);
  assert.equal(L.recordView(s, st.id, 'narmatha', t + 1000).counted, false, 'dedupe within 3 s');
  assert.equal(L.recordView(s, st.id, 'narmatha', t + 5000).counted, true);
});

test('frequency off: no counting, no notice, counts hidden', () => {
  const s = L.seedState(); const st = s.stories.find((x) => x.owner === 'chandra');
  const t = Date.now() + 10000;
  const r1 = L.recordView(s, st.id, 'kowsi', t);
  assert.equal(r1.counted, true); assert.equal(r1.notice, false);
  assert.equal(L.recordView(s, st.id, 'kowsi', t + 10000).counted, false, 'only first view kept');
  const ins = L.insights(s, 'chandra', [st.id]);
  assert.equal(ins.frequency, false); assert.equal(ins.total, undefined); assert.ok(ins.viewers.every((v) => v.count === undefined));
  s.settings.you.frequency = false;
  const mine = s.stories.find((x) => x.owner === 'you');
  assert.equal(L.viewerDetail(s, 'you', [mine.id], 'thiyagarajan').frequency, false);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePeakVelocityPxPerSec,
  computeReelGeometry,
  DETENT_MAX_PX,
  evaluateDetentOvershootPx,
  evaluateWhipCurve,
  formatEdgeStamp,
  getWhipDurationMs,
  samplePlateIndices,
  sampleReelTimeline,
  trackCenterX,
} from './filmReelMath';

test('PC geometry scales cleanly across desktop and ultrawide viewports', () => {
  const g1280 = computeReelGeometry(1280, 720);
  assert.equal(g1280.gateScale, 0.67);
  assert.equal(g1280.frameW, 858);
  assert.equal(g1280.frameH, Math.round(858 * (720 / 1280)));
  assert.ok(g1280.railH >= 28 && g1280.railH <= 56);

  const g1440 = computeReelGeometry(1440, 900);
  assert.equal(g1440.gateScale, 0.67);
  assert.equal(g1440.frameW, 965);
  assert.equal(g1440.frameH, 603);
  assert.equal(g1440.centerOffsetX, (1440 - 965) / 2);

  const g1920 = computeReelGeometry(1920, 1080);
  assert.equal(g1920.gateScale, 0.64);
  assert.equal(g1920.frameW, 1229);

  const gWide = computeReelGeometry(2560, 1080);
  assert.equal(gWide.frameW, 1480); // clamped at 1480
});

test('trackCenterX centers frame 0 and shifts by exact stride', () => {
  const geom = computeReelGeometry(1440, 900);
  assert.equal(trackCenterX(0, geom), (geom.vw - geom.frameW) / 2);
  assert.equal(trackCenterX(1, geom) - trackCenterX(0, geom), -geom.stride);
  assert.equal(trackCenterX(8, geom), (geom.vw - geom.frameW) / 2 - 8 * geom.stride);
});

test('whip duration scales dynamically with frame count and speed preset', () => {
  assert.equal(getWhipDurationMs(5, 'cinema'), 1020);
  assert.equal(getWhipDurationMs(8, 'cinema'), 1190);
  assert.equal(getWhipDurationMs(10, 'cinema'), 1290);
  assert.ok(getWhipDurationMs(8, 'snappy') < getWhipDurationMs(8, 'cinema'));
  assert.ok(getWhipDurationMs(8, 'relaxed') > getWhipDurationMs(8, 'cinema'));
  // Higher frame count increases whip speed because stride distance grows faster than duration
  const geom = computeReelGeometry(1440, 900);
  assert.ok(
    computePeakVelocityPxPerSec(geom, 10, 'cinema') >
      computePeakVelocityPxPerSec(geom, 5, 'cinema'),
  );
});

test('samplePlateIndices distributes evenly and preserves first & last frames', () => {
  assert.deepEqual(samplePlateIndices(5), [0, 2, 5, 7, 9]);
  assert.deepEqual(samplePlateIndices(10), [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
  for (let n = 5; n <= 10; n++) {
    const indices = samplePlateIndices(n);
    assert.equal(indices.length, n);
    assert.equal(indices[0], 0);
    assert.equal(indices[n - 1], 9);
    for (let i = 1; i < indices.length; i++) {
      assert.ok(indices[i] > indices[i - 1], `non-increasing for n=${n}`);
    }
  }
});

test('evaluateWhipCurve starts at 0, ends at 1, and peaks near 62% split', () => {
  const start = evaluateWhipCurve(0);
  const mid = evaluateWhipCurve(0.62);
  const end = evaluateWhipCurve(1);
  assert.equal(start.s, 0);
  assert.equal(start.dsDu, 0);
  assert.ok(Math.abs(end.s - 1) < 1e-6);
  assert.equal(end.dsDu, 0);
  assert.ok(mid.dsDu > evaluateWhipCurve(0.2).dsDu);
  assert.ok(mid.dsDu > evaluateWhipCurve(0.9).dsDu);
});

test('detent overshoot stays strictly within +/-6px and returns to 0', () => {
  assert.equal(evaluateDetentOvershootPx(0, true), 0);
  assert.equal(evaluateDetentOvershootPx(1, true), 0);
  assert.equal(evaluateDetentOvershootPx(0.3, false), 0);
  let maxAbs = 0;
  for (let i = 0; i <= 50; i++) {
    maxAbs = Math.max(maxAbs, Math.abs(evaluateDetentOvershootPx(i / 50, true)));
  }
  assert.ok(maxAbs > 1 && maxAbs <= DETENT_MAX_PX);
});

test('sampleReelTimeline connects full-bleed Cover to full-bleed About with zero jump', () => {
  const geom = computeReelGeometry(1440, 900);
  const s0 = sampleReelTimeline(0, geom, 8, 'cinema', 'rtl', true, false);
  assert.equal(s0.phase, 0);
  assert.equal(s0.gateScale, 1);
  assert.equal(s0.chromeOpacity, 0);
  assert.equal(s0.frameProgress, 0);

  const sEnd = sampleReelTimeline(99999, geom, 8, 'cinema', 'rtl', true, false);
  assert.equal(sEnd.phase, 3);
  assert.equal(sEnd.gateScale, 1);
  assert.equal(sEnd.chromeOpacity, 0);
  assert.equal(sEnd.frameProgress, 9);

  // Reverse plays seamlessly back to Cover full-bleed
  const rEnd = sampleReelTimeline(99999, geom, 8, 'cinema', 'rtl', true, true);
  assert.equal(rEnd.frameProgress, 0);
  assert.equal(rEnd.gateScale, 1);

  // Zero ~500ms dead pause: expansion starts within <=130ms of whip deceleration end
  const whipEndMs = 240 + getWhipDurationMs(8, 'cinema');
  const soonAfterWhip = sampleReelTimeline(whipEndMs + 100, geom, 8, 'cinema', 'rtl', true, false);
  assert.equal(soonAfterWhip.phase, 3);
  assert.ok(soonAfterWhip.gateScale > geom.frameW / geom.vw);
});

test('formatEdgeStamp labels Cover 00A, intermediate 01..NN, landing END', () => {
  assert.equal(formatEdgeStamp(0, 10), '00A');
  assert.equal(formatEdgeStamp(1, 10), '01');
  assert.equal(formatEdgeStamp(8, 10), '08');
  assert.equal(formatEdgeStamp(9, 10), 'END');
});

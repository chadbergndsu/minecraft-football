import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  blastForce,
  chargedKickPower,
  clamp,
  formatClock,
  goalScorer,
  inGoalMouth,
  kickImpulse,
  matchResult,
  nearestTeammate,
  normalize,
  roleTarget,
  updateStamina,
} from '../lib/core.mjs';

describe('clamp / normalize', () => {
  it('clamps into range', () => {
    assert.equal(clamp(5, 0, 3), 3);
    assert.equal(clamp(-1, 0, 3), 0);
  });

  it('normalizes vectors', () => {
    const n = normalize(3, 4);
    assert.ok(Math.abs(n.x - 0.6) < 1e-9);
    assert.ok(Math.abs(n.y - 0.8) < 1e-9);
  });
});

describe('goals', () => {
  const field = { x: 40, w: 820 };
  const midY = 260;
  const goalH = 140;

  it('detects mouth', () => {
    assert.equal(inGoalMouth(midY, midY, goalH), true);
    assert.equal(inGoalMouth(midY - 80, midY, goalH), false);
  });

  it('scores red on left net', () => {
    assert.equal(
      goalScorer({
        sheepX: field.x - 5,
        sheepR: 16,
        fieldX: field.x,
        fieldW: field.w,
        sheepY: midY,
        midY,
        goalH,
      }),
      'red',
    );
  });

  it('scores blue on right net', () => {
    assert.equal(
      goalScorer({
        sheepX: field.x + field.w + 5,
        sheepR: 16,
        fieldX: field.x,
        fieldW: field.w,
        sheepY: midY,
        midY,
        goalH,
      }),
      'blue',
    );
  });

  it('ignores wide shots', () => {
    assert.equal(
      goalScorer({
        sheepX: field.x - 5,
        sheepR: 16,
        fieldX: field.x,
        fieldW: field.w,
        sheepY: midY - 90,
        midY,
        goalH,
      }),
      null,
    );
  });
});

describe('kick / blast', () => {
  it('kicks away from player', () => {
    const impulse = kickImpulse(
      { x: 120, y: 100, vx: 0, vy: 0 },
      { x: 100, y: 100, vx: 0, vy: 0 },
      500,
    );
    assert.ok(impulse.vx > 0);
    assert.equal(impulse.facing, 1);
  });

  it('blast falls off with distance', () => {
    assert.ok(blastForce(10, 100, 600) > blastForce(50, 100, 600));
    assert.equal(blastForce(100, 100, 600), 0);
  });

  it('charged kick rewards hold', () => {
    assert.ok(chargedKickPower(0.1) < chargedKickPower(0.8));
    assert.equal(chargedKickPower(2), chargedKickPower(0.85));
  });
});

describe('stamina / clock / match', () => {
  it('drains and regenerates stamina', () => {
    const drained = updateStamina(1, { sprinting: true, dt: 0.5 });
    assert.ok(drained < 1);
    const regen = updateStamina(0.2, { sprinting: false, dt: 0.5 });
    assert.ok(regen > 0.2);
  });

  it('formats clock', () => {
    assert.equal(formatClock(180), '3:00');
    assert.equal(formatClock(65.2), '1:06');
  });

  it('match result', () => {
    assert.equal(matchResult(2, 1), 'blue');
    assert.equal(matchResult(1, 2), 'red');
    assert.equal(matchResult(1, 1), 'draw');
  });
});

describe('teammates / roles', () => {
  it('finds nearest teammate', () => {
    const a = { team: 'blue', x: 0, y: 0 };
    const b = { team: 'blue', x: 10, y: 0 };
    const c = { team: 'blue', x: 50, y: 0 };
    const red = { team: 'red', x: 5, y: 0 };
    assert.equal(nearestTeammate(a, [a, b, c, red]), b);
  });

  it('keeper holds near own goal when safe', () => {
    const field = { x: 40, y: 30, w: 820, h: 460 };
    const sheep = { x: 400, y: 260 };
    const player = { x: 800, y: 200 };
    const t = roleTarget(player, sheep, field, 'keeper', -1);
    assert.ok(t.x > 700);
  });
});

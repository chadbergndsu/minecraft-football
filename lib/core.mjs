/**
 * Pure gameplay helpers for Minecraft Football.
 * Kept free of DOM / canvas so Node can unit-test them.
 */

export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function hypot(dx, dy) {
  return Math.hypot(dx, dy);
}

/** Normalize a vector; returns {x:0,y:0} when length is ~0. */
export function normalize(dx, dy, fallback = { x: 0, y: 0 }) {
  const len = Math.hypot(dx, dy);
  if (len < 1e-6) return { ...fallback };
  return { x: dx / len, y: dy / len, len };
}

/**
 * Goal mouth check: sheep Y must sit between posts (with margin).
 */
export function inGoalMouth(sheepY, midY, goalH, margin = 4) {
  const top = midY - goalH / 2;
  const bot = midY + goalH / 2;
  return sheepY >= top + margin && sheepY <= bot - margin;
}

/**
 * Which team scores if the sheep has crossed a goal line.
 * Returns 'blue' | 'red' | null.
 * Blue attacks right; red attacks left.
 */
export function goalScorer({
  sheepX,
  sheepR,
  fieldX,
  fieldW,
  sheepY,
  midY,
  goalH,
  lineSlack = 2,
}) {
  if (!inGoalMouth(sheepY, midY, goalH)) return null;
  if (sheepX < fieldX - lineSlack) return 'red';
  if (sheepX > fieldX + fieldW + lineSlack) return 'blue';
  return null;
}

/**
 * Kick impulse applied to the sheep from a player.
 */
export function kickImpulse(sheep, player, power, transfer = 0.35) {
  const dx = sheep.x - player.x;
  const dy = sheep.y - player.y;
  const dist = Math.hypot(dx, dy) || 1;
  return {
    vx: (dx / dist) * power + player.vx * transfer,
    vy: (dy / dist) * power + player.vy * transfer,
    facing: (dx / dist) * power + player.vx * transfer >= 0 ? 1 : -1,
  };
}

/**
 * Radial blast force (0 at edge, maxForce at center).
 */
export function blastForce(dist, radius, maxForce) {
  if (dist <= 0 || dist >= radius) return 0;
  return maxForce * (1 - dist / radius);
}

/**
 * Charge kick power from hold time (seconds).
 * Returns power in world units / sec.
 */
export function chargedKickPower(holdSec, {
  min = 380,
  max = 720,
  fullCharge = 0.85,
} = {}) {
  const t = clamp(holdSec / fullCharge, 0, 1);
  // ease-in so taps stay soft and holds feel rewarding
  const eased = t * t;
  return min + (max - min) * eased;
}

/**
 * Sprint stamina drain / regen.
 * Returns next stamina in [0, max].
 */
export function updateStamina(stamina, { sprinting, dt, max = 1, drain = 0.45, regen = 0.22 }) {
  if (sprinting) return clamp(stamina - drain * dt, 0, max);
  return clamp(stamina + regen * dt, 0, max);
}

/**
 * Format match clock mm:ss from remaining seconds.
 */
export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
}

/**
 * Pick nearest teammate to pass toward (excluding self).
 */
export function nearestTeammate(player, players) {
  let best = null;
  let bestD = Infinity;
  for (const other of players) {
    if (other === player || other.team !== player.team) continue;
    const d = Math.hypot(other.x - player.x, other.y - player.y);
    if (d < bestD) {
      bestD = d;
      best = other;
    }
  }
  return best;
}

/**
 * AI role target for red (or support blue) based on role + sheep.
 * Roles: 'striker' | 'mid' | 'keeper'
 */
export function roleTarget(player, sheep, field, role, attackDir) {
  const midY = field.y + field.h / 2;
  const ownGoalX = attackDir < 0 ? field.x + field.w : field.x;
  const theirGoalX = attackDir < 0 ? field.x : field.x + field.w;
  const threat = Math.hypot(ownGoalX - sheep.x, midY - sheep.y);

  if (role === 'keeper') {
    if (threat < 260) {
      return { x: sheep.x, y: sheep.y };
    }
    // Sit just in front of own goal (toward midfield), not behind the posts
    const slotX = ownGoalX + attackDir * 70;
    return {
      x: slotX,
      y: clamp(sheep.y, field.y + 60, field.y + field.h - 60),
    };
  }

  if (role === 'mid') {
    if (threat < 200) return { x: sheep.x, y: sheep.y };
    return {
      x: sheep.x + attackDir * -40,
      y: sheep.y + (player.y < midY ? -50 : 50),
    };
  }

  // striker
  if (Math.hypot(sheep.x - player.x, sheep.y - player.y) < 220 || threat < 180) {
    return { x: sheep.x, y: sheep.y };
  }
  return {
    x: (sheep.x + theirGoalX) / 2,
    y: clamp(sheep.y, field.y + 40, field.y + field.h - 40),
  };
}

/**
 * Match outcome label.
 */
export function matchResult(scoreBlue, scoreRed) {
  if (scoreBlue > scoreRed) return 'blue';
  if (scoreRed > scoreBlue) return 'red';
  return 'draw';
}

/**
 * Difficulty multipliers for AI speed / reaction.
 */
export const DIFFICULTY = {
  easy: { aiSpeed: 0.82, aiAccel: 0.75, humanSpeed: 1.08, chargeBonus: 1.1 },
  normal: { aiSpeed: 1, aiAccel: 1, humanSpeed: 1, chargeBonus: 1 },
  hard: { aiSpeed: 1.18, aiAccel: 1.2, humanSpeed: 0.96, chargeBonus: 0.95 },
};

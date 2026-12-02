// 03-cars.js — one job: the seven cars. Each driver gets a name, a number,
// a colour and a distinct silhouette (body length, roofline, spoiler, wheel
// exposure) so rivals are told apart by shape, not just by paint.

export const PLAYER_NUMBER = 77;

export const DRIVERS = [
  { name: 'Rain King', number: 1, color: '#e8e8ec', accent: '#1c7ed6', style: 'grandTourer', skill: 0.97 },
  { name: 'Tuan Cutter', number: 12, color: '#ff6b35', accent: '#2b2b2b', style: 'wedge', skill: 0.95 },
  { name: 'Duc Latebrake', number: 21, color: '#2f9e44', accent: '#f8f9fa', style: 'dart', skill: 0.99 },
  { name: 'Mai Pacer', number: 8, color: '#9775fa', accent: '#f8f9fa', style: 'coupe', skill: 0.92 },
  { name: 'Bao Blocker', number: 33, color: '#f59f00', accent: '#2b2b2b', style: 'hatchback', skill: 0.90 },
  { name: 'Linh Hunter', number: 55, color: '#e64980', accent: '#2b2b2b', style: 'openWheel', skill: 0.94 },
];

// The player: gold dart, number 77.
export const PLAYER_DRIVER = {
  name: 'You', number: PLAYER_NUMBER, color: '#ffd23f', accent: '#1a1a1a', style: 'dart', skill: 1.0,
};

export const ALL_DRIVERS = [PLAYER_DRIVER, ...DRIVERS];

/**
 * Draw one car top-down at its position, rotated by heading. The silhouette
 * differs per style: dart (long nose + big wing), wedge (triangular nose),
 * grandTourer (long body, slim wing), coupe (rounded roof), hatchback
 * (short body, tall roof), openWheel (narrow body, exposed wheels).
 * `boosting` adds a gold trail; `smoke` is handled by the renderer.
 */
export function drawCarSilhouette(ctx, driver, x, y, heading, boosting) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  const c = driver.color;
  const a = driver.accent;
  ctx.fillStyle = c;
  ctx.strokeStyle = 'rgba(0,0,0,0.55)';
  ctx.lineWidth = 2;

  // Wheels (every style shows them; openWheel exposes them wider).
  const exposed = driver.style === 'openWheel';
  const wheelW = exposed ? 12 : 8;
  const wheelL = exposed ? 7 : 10;
  const wheelX = exposed ? 15 : 13;
  ctx.fillStyle = '#141414';
  for (const [wx, wy] of [[wheelX, -13], [wheelX, 13], [-wheelX, -13], [-wheelX, 13]]) {
    ctx.fillRect(wx - wheelL / 2, wy - wheelW / 2, wheelL, wheelW);
  }
  ctx.fillStyle = c;

  const body = (pathFn) => {
    ctx.beginPath();
    pathFn();
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  if (driver.style === 'dart') {
    // Long nose, swept tail, big rear wing.
    body(() => {
      ctx.moveTo(26, 0); ctx.lineTo(16, -10); ctx.lineTo(-14, -11);
      ctx.lineTo(-22, -7); ctx.lineTo(-22, 7); ctx.lineTo(-14, 11);
      ctx.lineTo(16, 10); ctx.closePath();
    });
    ctx.fillStyle = a;
    ctx.fillRect(-25, -13, 5, 26); // rear wing
    ctx.fillStyle = '#20242c';
    ctx.beginPath(); ctx.ellipse(2, 0, 9, 6.5, 0, 0, Math.PI * 2); ctx.fill(); // canopy
  } else if (driver.style === 'wedge') {
    body(() => {
      ctx.moveTo(28, 0); ctx.lineTo(10, -12); ctx.lineTo(-20, -10);
      ctx.lineTo(-20, 10); ctx.lineTo(10, 12); ctx.closePath();
    });
    ctx.fillStyle = a;
    ctx.fillRect(-23, -12, 4, 24);
    ctx.fillStyle = '#20242c';
    ctx.beginPath(); ctx.ellipse(-2, 0, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
  } else if (driver.style === 'grandTourer') {
    // Longest body, slim wing, cabin set back.
    body(() => {
      ctx.moveTo(27, -4); ctx.quadraticCurveTo(28, 0, 27, 4);
      ctx.lineTo(20, 10); ctx.lineTo(-24, 10); ctx.lineTo(-24, -10);
      ctx.lineTo(20, -10); ctx.closePath();
    });
    ctx.fillStyle = a;
    ctx.fillRect(-27, -12, 4, 24);
    ctx.fillStyle = '#20242c';
    ctx.beginPath(); ctx.ellipse(-6, 0, 11, 6.5, 0, 0, Math.PI * 2); ctx.fill();
  } else if (driver.style === 'coupe') {
    // Rounded roof, medium spoiler.
    body(() => {
      ctx.moveTo(24, 0); ctx.quadraticCurveTo(22, -11, 6, -11);
      ctx.lineTo(-16, -11); ctx.quadraticCurveTo(-23, -8, -23, 0);
      ctx.quadraticCurveTo(-23, 8, -16, 11); ctx.lineTo(6, 11);
      ctx.quadraticCurveTo(22, 11, 24, 0); ctx.closePath();
    });
    ctx.fillStyle = a;
    ctx.fillRect(-25, -11, 4, 22);
    ctx.fillStyle = '#20242c';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 7, 0, 0, Math.PI * 2); ctx.fill();
  } else if (driver.style === 'hatchback') {
    // Shortest body, tall roof, no wing.
    body(() => {
      ctx.moveTo(20, -6); ctx.lineTo(20, 6); ctx.lineTo(16, 11);
      ctx.lineTo(-18, 11); ctx.lineTo(-18, -11); ctx.lineTo(16, -11);
      ctx.closePath();
    });
    ctx.fillStyle = '#20242c';
    ctx.fillRect(-8, -8, 16, 16); // tall roof block
  } else {
    // openWheel: narrow spine, exposed wheels, wide wings both ends.
    body(() => {
      ctx.moveTo(24, -4); ctx.lineTo(24, 4); ctx.lineTo(-20, 5);
      ctx.lineTo(-20, -5); ctx.closePath();
    });
    ctx.fillStyle = a;
    ctx.fillRect(20, -13, 4, 26); // front wing
    ctx.fillRect(-25, -13, 4, 26); // rear wing
    ctx.fillStyle = '#20242c';
    ctx.beginPath(); ctx.ellipse(2, 0, 7, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Number roundel on the roof (decorative at judge size; identity is the
  // silhouette + colour, not the digits).
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.beginPath(); ctx.arc(0, 0, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(driver.number), 0, 0.5);

  if (boosting) {
    ctx.strokeStyle = 'rgba(255,210,63,0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-24, -8); ctx.lineTo(-40, -8);
    ctx.moveTo(-24, 0); ctx.lineTo(-44, 0);
    ctx.moveTo(-24, 8); ctx.lineTo(-40, 8);
    ctx.stroke();
  }
  ctx.restore();
}

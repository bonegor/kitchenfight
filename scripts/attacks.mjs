// Run inside the same Vite page as validate.mjs. Use the real enemy clock,
// including freeze, recovery and a change of phase during a committed move.
export async function inspectSignals(problems) {
  const { Run } = await import('/src/game/run.ts');
  const { ENEMIES } = await import('/src/game/enemies.ts');
  const { STAGES } = await import('/src/game/stages.ts');
  const { CHARACTERS } = await import('/src/game/passives.ts');
  const { paintBossSignal } = await import('/src/gfx/warnings.ts');
  const canvas = document.createElement('canvas');
  canvas.width = 880;
  canvas.height = 600;
  const c = canvas.getContext('2d');
  c.translate(440, 300);
  const { CONTENDERS, CONTENDER_BY_ID } = await import('/src/game/bosses/cast.ts');
  const shapes = { rings: 'salvo', curtain: 'salvo', fan: 'fan', sweep: 'sweep',
    rush: 'dash', trail: 'dash', double: 'dash', strips: 'lash', cross: 'lash' };
  const cases = [
    ...CONTENDERS.flatMap(({ ingredient, figures }) => figures.filter(f => shapes[f]).map(f => [ingredient, f, shapes[f]])),
    ['ketchup', 'charge', 'dash'],
    ['scatolone', 'roll', 'dash'],
    ['campanile', 'dash', 'dash'],
    ['burro', 'slide', 'dash'],
    ['pepperoni', 'roll', 'dash'],
    ['bolognese', 'lash', 'lash'],
    ['cannolo', 'squirt', 'fan'],
    ['grattugiato', 'snow', 'fan'],
    ['frullatore', 'spray', 'sweep'],
  ];
  let count = 0;
  const near = (a, b) => Math.abs(a - b) < 1e-5;
  for (const [id, attack, kind] of cases)
    for (const phase of [0, 1])
      for (const hz of [24, 30, 60, 144]) {
        const guest = CONTENDER_BY_ID['b_' + id];
        const dt = 1 / hz;
        const label = id + '.' + attack + ' phase ' + (phase + 1) + ' @' + hz;
        const check = (ok, why) => {
          if (!ok && !problems.includes(label + ': ' + why)) problems.push(label + ': ' + why);
        };
        const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
        r.muted = true;
        r.time = 905;
        const flip = hz === 24 || hz === 60;
        const e = r.spawnEnemy(ENEMIES['b_' + id], (flip ? 1 : -1) * (id === 'scatolone' ? 100 : 270), 42);
        e.born = e.spawnT = e.bossT = 0;
        e.bossStep = 1;
        e.bossAttack = attack;
        e.hp = e.maxHp * (phase ? 0.4 : 1);
        const tick = () => {
          r.time += dt;
          r.updateEnemies(dt);
        };
        r.player.iframes = 20;
        tick();
        const first = e.signal;
        if (first?.kind !== kind) {
          check(false, 'missing attack plan');
          continue;
        }
        const start = e.bossT,
          time = e.telegraph;
        check(time > 0 && e.attackPose >= time, 'missing wind-up');
        const draw = () => {
          const covered = [];
          paintBossSignal(c, e, r.player.r, (...args) => covered.push(...args));
          const m = c.getTransform();
          check(covered.length > 0 && covered.every(Number.isFinite), 'no readable warning');
          check(
            m.a === 1 &&
              m.b === 0 &&
              m.c === 0 &&
              m.d === 1 &&
              m.e === 440 &&
              m.f === 300 &&
              c.getLineDash().length === 0 &&
              c.globalAlpha === 1,
            'leaked painter state',
          );
        };
        draw();
        e.freeze = 1;
        tick();
        draw();
        check(e.signal === first && e.telegraph === time && e.bossT === start, 'lost warning during freeze');
        e.freeze = 0;
        // A volley that enrages partway through must honour the original gaps.
        if (!phase && (kind === 'fan' || kind === 'sweep' || kind === 'salvo')) e.hp = e.maxHp * 0.4;
        let seen = null,
          plans = 0,
          expected = 0,
          traveled = 0;
        for (let k = 0; k < 7 * hz && e.bossAttack; k++) {
          const { x, y, ax, ay, signal } = e;
          if (!k || k === hz) {
            e.kx = 160;
            e.ky = -87;
          }
          if (seen !== signal && signal) {
            seen = signal;
            plans++;
            if (kind === 'dash') expected += signal.remaining;
            if (kind === 'lash') {
              if (!guest) {
                const aim = signal.lanes.map((l) => l.angle - e.ax);
                const target = plans === 1 ? [-0.5, 0, 0.5] : [-0.75, -0.25, 0.25, 0.75];
                check(target.length === aim.length && target.every((n, i) => near(aim[i], n)), 'lash missed a gap');
              } else {
                check(signal.lanes.length === (attack === 'cross' || !phase ? 2 : 3), 'wrong stripe count');
                if (attack === 'cross') check(near(signal.lanes[1].angle - signal.lanes[0].angle, Math.PI/2), 'bad cross');
              }
              // Aim just inside or just outside the long edge of a lane.
              const l = signal.lanes[1],
                dist = l.radius + (flip ? 0.1 : -0.1);
              r.player.iframes = 0;
              const along = guest ? 316 : 240;
              r.player.x = l.x + Math.cos(l.angle) * along - Math.sin(l.angle) * dist;
              r.player.y = l.y + Math.sin(l.angle) * along + Math.cos(l.angle) * dist;
            }
          }
          const hp = r.player.hp;
          tick();
          if (kind === 'dash') {
            const d = Math.hypot(e.x - x, e.y - y);
            traveled += d;
            check(
              d <= signal.speed * dt + 1e-6 && (d === 0 || seen.remaining === 0 || e.telegraph <= 0),
              'travel during wind-up or overshoot',
            );
            if (d > 0) check((e.x - x) * ax + (e.y - y) * ay > d * 0.99, 'unexpected turn during a charge');
          } else if (kind === 'lash' && signal) {
            check(hp > r.player.hp === (e.signal !== signal && !flip), 'damage outside strike time or lane');
          }
        }
        check(!e.bossAttack && e.signal === null, 'warning lingered after attack');
        check(!r.areas.some((a) => a.kind === 'warning'), 'orphaned ground circles');
        if (kind === 'dash' || kind === 'lash') {
          const double = phase && (attack === 'double' || ['burro', 'pepperoni', 'bolognese'].includes(id));
          check(plans === (double ? 2 : 1), 'wrong number of warnings');
          check(near(expected, traveled), 'charge missed its destination');
        }
        if (kind === 'salvo') {
          const lines = first.rows.flat();
          const n = attack === 'curtain' ? phase ? 12 : 10 : phase ? 14 : 11;
          check(first.rows.length === 2 && first.rows.every(row => row.length === n), 'unreadable salvo count');
          check(r.shots.length === lines.length, 'lost or added shots');
          r.shots.forEach((s, i) => {
            const l = lines[i];
            check(near(l.x,s.x) && near(l.y,s.y) && near(l.speed*Math.cos(l.angle),s.vx)
                && near(l.speed*Math.sin(l.angle),s.vy), 'a shot did not follow its arrow');
          });
          if (attack === 'curtain') {
            for (const row of first.rows) {
              const gaps = row.slice(1).map((p,i) => Math.hypot(p.x - row[i].x,p.y - row[i].y));
              check(gaps.filter(d => d > 65).length === 1 && row.every(p => p.angle === e.ax), 'missed safe opening');
            }
          }
        }
        if (kind === 'fan' || kind === 'sweep') {
          const expectedAngles = [];
          const speed = guest ? (phase ? 183 : 159) : kind === 'fan' ? 185 : 230;
          if (guest && kind === 'fan') {
            const n = phase ? 7 : 5;
            for (let k=0;k<(phase ? 3 : 2); k++) {
              const m = n+k%2;
              for (let i=0;i<m;i++) expectedAngles.push(e.ax + (i-(m-1)/2)*1.12/(n-1));
            }
          } else if (guest) {
            for (let i=0; i*.123 <= 1.53; i++) {
              const offset = first.side * .83 * Math.cos(i*.123/1.53*Math.PI);
              expectedAngles.push(e.ax+offset);
              if (phase) expectedAngles.push(e.ax-offset);
            }
          } else if (kind === 'fan') {
            const n = phase ? 9 : 7;
            for (let k = 0; k < (phase ? 4 : 3); k++) {
              const m = n + (k % 2);
              for (let i = 0; i < m; i++) expectedAngles.push(e.ax + (i - (m - 1) / 2) / (n - 1));
            }
          } else {
            for (let i = 0; i <= 26; i++) {
              const offset = first.side * 0.55 * Math.cos((i / 26) * Math.PI);
              expectedAngles.push(e.ax + offset);
              if (phase) expectedAngles.push(e.ax - offset);
            }
          }
          check(r.shots.length === expectedAngles.length, 'lost or added projectiles');
          r.shots.forEach((s, i) => {
            const u = Math.cos(expectedAngles[i]),
              v = Math.sin(expectedAngles[i]);
            const rim = guest ? e.r * .6 : id === 'grattugiato' ? e.r * 1.15 : 0;
            check(near(s.vx, speed * u) && near(s.vy, speed * v), 'fired outside indicated path');
            check(near(s.x, e.x + first.ox + u * rim) && near(s.y, e.y + first.oy + v * rim), 'missed the spout');
          });
        }
        // Put the actor back into the enemy pool halfway through a wind-up.
        e.signal = first;
        e.alive = false;
        r.compact();
        const next = r.spawnEnemy(ENEMIES.ketchup, 0, 0);
        check(next === e && next.signal === null, 'warning followed a recycled actor');
        count++;
      }

  // A slam uses a world-space ellipse. The moment of contact and area
  // must be independent of frame rate, outside pushes and vertical scale.
  const leaps = [
    ...CONTENDERS.flatMap(({ingredient, figures}) => figures.filter(f => ['hop','bounce'].includes(f)).map(f => [ingredient,f])),
    ['panettone', 'flip'],
    ['deepdish', 'slam'],
    ['cannolo', 'flop'],
    ['panna', 'leap'],
    ['aglio', 'leap'],
    ['grattugiato', 'flop'],
    ['alfredo', 'slam'],
    ['ananas', 'leap'],
    ['fusione', 'leap'],
  ];
  for (const [id, move] of leaps)
    for (const hz of [24, 30, 60, 144])
      for (const hit of [true, false]) {
        const label = id + ' landing @' + hz;
        const r = new Run(STAGES[0], CHARACTERS[0], structuredClone(window.__kf.save), {});
        r.time = 905;
        r.muted = true;
        const dt = 1 / hz;
        const e = r.spawnEnemy(ENEMIES['b_' + id], -262, -78);
        e.born = e.spawnT = e.bossT = 0;
        e.bossStep = 1;
        e.bossAttack = move;
        r.updateEnemies(dt);
        if (e.state !== 50 || !e.slamR || r.areas.some((a) => a.kind === 'warning')) {
          problems.push(label + ': missing slam or duplicate warning');
          continue;
        }
        const { x, y, ax, ay, leapDur } = e;
        const hp = r.player.hp;
        const angle = hz === 24 ? 0 : hz === 60 ? Math.PI / 2 : Math.PI * 0.265;
        const d = e.slamR + (hit ? -0.1 : 0.1);
        r.player.x = ax + Math.cos(angle) * d;
        r.player.y = ay + Math.sin(angle) * d * 0.8;
        e.kx = -165;
        e.ky = 215;
        e.freeze = 1;
        r.updateEnemies(dt);
        if (e.x !== x || e.y !== y || e.leapT !== leapDur) problems.push(label + ': drifted while frozen');
        e.freeze = 0;
        let apex = 0,
          steps = 0;
        while (e.state === 50 && steps < 2 * hz) {
          r.time += dt;
          r.updateEnemies(dt);
          steps++;
          apex = Math.max(apex, e.z);
          if (e.ax !== ax || e.ay !== ay || (e.state === 50 && hp !== r.player.hp)) {
            problems.push(label + ': the target moved or contact occurred before landing');
            break;
          }
        }
        if (
          !near(e.x, ax) ||
          !near(e.y, ay) ||
          e.z !== 0 ||
          apex < 119 ||
          apex > 120.01 ||
          steps !== Math.ceil(leapDur * hz - 1e-8) ||
          r.player.hp < hp !== hit ||
          (hit && r.lastAttacker !== e.def.id)
        )
          problems.push(label + ': bad impact point, arc, time, damage or attribution');
        count++;
      }
  return count;
}

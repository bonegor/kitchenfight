import { type Ctx, glaze, oval, arc, fade, rect, path, group, shadow, pin, sin, tau, stroke, cos } from './studio';

/** The blue pilot flame is visible under the pan only while it is on the heat. */
function burner(c: Ctx, t: number, heat: number) {
  oval(c, 117, 155, 72, 17, '#3b5162', 3.3);
  oval(c, 117, 152, 67, 13, '#212539', 2);
  fade(c, heat, () => {
    for (let i = -5; i <= 5; i++) {
      const k = sin(i * 1.22 + t * tau * 5);
      group(
        c,
        117 + i * 12,
        162 - 0.33 * i * i,
        k * 0.14,
        () => {
          path(c, 'M0 -21 Q0 -15 5 -10 C11 4 -11 4 -6 -10 L-3 -8Z', '#1098f0', 1.8, '#103a6c');
          path(c, 'M0 -14 Q0 -8 3 -5 C5 1 -4 1 -3 -5Z', '#b7fff8', 0);
        },
        0.98,
        1.08 + 0.31 * k,
      );
    }
  });
  for (const x of [60, 156]) rect(c, x, 155, 18, 12, 4, '#627b83');
}

/** Fixed well centred on 117,98. Higher ingredients can physically leave
 * the pan while its front edge still occludes the lower ones. */
export function pan(c: Ctx, t: number, contents: () => void, heat = 1, toss = 0) {
  shadow(c, 124, heat > 0 ? 164 : 152, 92, 10);
  if (heat > 0) burner(c, t, heat);
  const a = arc(toss, 0, 1);
  group(c, 117 + 5 * a, 98 - 12 * a, -0.09 * a, () => {
    c.translate(-117, -98);
    path(c, 'M181 76L230 48L238 64L194 96Z', '#c77c44', 3);
    group(c, 207, 72, -0.5, () => {
      rect(c, -3, -9, 50, 18, 8, '#3c3130', 3.4);
      rect(c, -4, -10, 11, 20, 5, glaze(c, -10, 10, ['#9e6135', '#ffe6ab', '#bc6034'], true), 2.3);
      stroke(
        c,
        [
          [13, -4],
          [30, -4],
        ],
        3.1,
        '#a78875',
      );
      pin(c, 38, 0, 4, '#faca7b');
    });
    path(c, 'M41 84Q10 80 10 101Q10 114 33 115L35 107Q16 108 18 98Q20 88 39 92Z', '#d58d54', 3);
    path(c, 'M28 98Q32 125 46 134Q117 169 188 134Q203 124 206 98Z', '#b45327', 3.3);
    oval(c, 117, 98, 89, 33, '#fcb565', 3.3);
    oval(c, 117, 98, 83, 29, glaze(c, 73, 125, ['#232133', '#56535a', '#383441'], true), 2.4);
    oval(c, 117, 102, 70, 21, '#37323c', 1.7, '#191826');
    path(c, 'M44 89Q61 76 103 74', null, 2.1, '#898583');
    pin(c, 181, 88, 3.8, '#c7bdaf');
    pin(c, 191, 95, 3.8, '#c7bdaf');
    contents();
    path(
      c,
      'M28 98C32 137 202 147 206 98Q203 124 188 134C163 155 71 155 46 134Q34 126 28 98Z',
      glaze(c, 30, 202, ['#aa5229', '#ffba5a', '#ffe8a4', '#f6993b', '#e37736', '#bc4923', '#813b2a', '#f7974a']),
      3,
    );
    path(c, 'M31 108C56 143 185 144 202 109', null, 2.8, '#f8b864');
    path(c, 'M42 126 C68 152 165 154 192 127', null, 2.4, '#792e23');
    path(c, 'M56 126Q66 130 78 132', null, 3.4, '#fff09c');
  });
}

export function bubbles(c: Ctx, t: number, x = 117, y = 99, rx = 61, ry = 17, n = 12) {
  for (let i = 0; i < n; i++) {
    const a = (t * 3 + i * 0.37413) % 1;
    const r = (2.8 + (i % 3) * 1.25) * sin(Math.PI * a);
    const dx = x + cos(3.1 * i + i * i) * rx,
      dy = y + sin(i * 5.2) * ry - 7 * a * a;
    oval(c, dx, dy, r, r * 0.75, '#fff8cf2b', 1.3, '#fffad3bd');
    oval(c, dx - 0.35 * r, dy - 0.3 * r, r * 0.28, r * 0.18, '#fffbd9');
  }
}

export function bowl(c: Ctx, inside: () => void, kind: 'majolica' | 'marble' | 'sieve' = 'majolica') {
  const marble = kind === 'marble',
    sieve = kind === 'sieve';
  shadow(c, 135, 156, 78, 10);
  oval(c, 130, 151, 46, 12, marble ? '#c1ae95' : '#1f5994', 3.3);
  if (marble) {
    for (const x of [25, 185]) rect(c, x, 81, 50, 22, 6, '#dad8cd', 3.3);
    for (const x of [29, 217])
      stroke(
        c,
        [
          [x, 88],
          [x + 14, 88],
        ],
        3.5,
        '#fffae8',
      );
  }
  path(c, 'M43 87 Q59 157 130 157 Q201 157 217 87Z', '#d9dccf', 3);
  oval(c, 130, 87, 87, 34, '#fffce6', 3.2);
  oval(
    c,
    130,
    87,
    80,
    28,
    glaze(c, 60, 106, marble ? ['#817e75', '#b9bcb0', '#9c9e8e'] : ['#859faa', '#d2e8e4', '#fbfaf0'], true),
    2.2,
    marble ? '#7d7569' : '#274868',
  );
  inside();
  const front = 'M43 87 C43 132 217 132 217 87 C204 180 56 180 43 87Z';
  path(
    c,
    front,
    glaze(
      c,
      48,
      210,
      marble ? ['#acada7', '#fffcef', '#efeee4', '#c7c7bd', '#91938e'] : ['#93b7c8', '#faffeb', '#fffbec', '#bfdce0', '#77a3b8'],
    ),
    3.4,
  );
  if (marble) {
    path(c, 'M46 96 Q60 114 99 118 L80 124L83 127L68 132 M164 119L161 129L144 137L139 150 M201 111L193 112L190 123', null, 2, '#acac9e');
    path(c, 'M68 131Q130 156 192 132 L183 142 Q130 165 77 142Z', '#aaa99c', 1.8, '#737472');
    path(c, 'M48 101C63 136 194 136 211 100', null, 3, '#797974');
  } else if (sieve) {
    c.save();
    c.clip(new Path2D(front));
    for (let x = 0; x < 270; x += 9) {
      stroke(
        c,
        [
          [x, 106],
          [x - 44, 164],
        ],
        1.3,
        '#577180',
      );
      stroke(
        c,
        [
          [x, 106],
          [x + 44, 164],
        ],
        1.3,
        '#577180',
      );
    }
    c.restore();
    path(c, 'M46 97 C65 138 194 133 214 97', null, 4.2, '#678599');
  } else {
    path(c, 'M46 98 C62 134 196 135 214 98', null, 4.8, '#1d5b9e');
    path(c, 'M49 105 C70 136 189 138 211 105', null, 2.5, '#efa634');
    path(c, 'M63 127C93 159 175 157 197 127', null, 5.4, '#255089');
    for (let i = -3; i <= 3; i++) {
      group(
        c,
        130 + 20 * i,
        141 - 1.6 * i * i,
        -0.126 * i,
        () => {
          path(c, 'M-8 0L0 -6L8 0L0 6Z', i % 2 ? '#158d91' : '#1b4e8e', 0.9, '#163475');
          oval(c, 0, 0, 2.8, 2.8, '#fff3ae');
        },
        1 - 0.022 * i * i,
      );
    }
  }
  path(c, 'M51 92Q56 105 85 111', null, 3.8, '#fffcec');
}

/** Model the mesh once so only liquid or powder hangs below the ring. */
export function sieve(c: Ctx, x: number, y: number, inside: () => void, k = 1) {
  group(
    c,
    x,
    y,
    0,
    () => {
      stroke(
        c,
        [
          [-57, 1],
          [-74, -3],
        ],
        6,
        '#a8b8ba',
        1.8,
      );
      stroke(
        c,
        [
          [53, -2],
          [101, -12],
        ],
        7,
        '#b3c2c7',
        2,
      );
      stroke(
        c,
        [
          [78, -7],
          [111, -14],
        ],
        10,
        '#b3392c',
        2,
      );
      const base = 'M-63 0C-49 61 48 61 63 0Z';
      path(c, base, '#b4c8ca', 2.8);
      oval(c, 0, 0, 63, 18, '#c7dee5', 3);
      oval(c, 0, 0, 59, 15, '#556971', 1.7);
      inside();
      const mesh = 'M-63 0 C-60 25 61 25 63 0C48 61 -49 61 -63 0Z';
      path(c, mesh, '#d7e5dfbd', 2.4, '#40526a');
      c.save();
      c.clip(new Path2D(mesh));
      for (let i = -14; i <= 14; i++) {
        stroke(
          c,
          [
            [i * 8, 0],
            [i * 8 + 32, 50],
          ],
          1.3,
          '#567282',
        );
        stroke(
          c,
          [
            [i * 8, 0],
            [i * 8 - 32, 50],
          ],
          1.3,
          '#567282',
        );
      }
      c.restore();
      path(c, 'M-63 -1 C-64 25 64 25 63 -1', null, 4.7, '#253143');
      path(c, 'M-62 -1 C-63 24 63 24 62 -1', null, 2.4, '#e1f4ec');
      oval(c, -39, 17, 5, 1.9, '#fffef1');
    },
    k,
  );
}

/** The tool points at the inside of a bowl. Its lower wires vanish into
 * the custard as they come forward. */
export function whisk(c: Ctx, x: number, y: number, tilt: number) {
  group(
    c,
    x,
    y,
    tilt,
    () => {
      for (const w of [18, 9, 2]) {
        for (const side of [-1, 1]) {
          c.beginPath();
          c.moveTo(0, -50);
          c.bezierCurveTo(w * side * 0.3, -37, w * side * 1.84, -5, 0, -1);
          c.strokeStyle = '#2d3353';
          c.lineWidth = 4;
          c.stroke();
          c.strokeStyle = '#ebffff';
          c.lineWidth = 1.75;
          c.stroke();
        }
      }
      rect(c, -6, -93, 12, 43, 6, '#bd352a', 2.6);
      rect(c, -7, -58, 14, 9, 3, '#fcd577', 2.2);
      stroke(
        c,
        [
          [-2, -68],
          [-2, -86],
        ],
        2.8,
        '#ffa462',
      );
      pin(c, 1, -85, 2.7, '#fff2bf', 1.4);
    },
    0.96,
  );
}

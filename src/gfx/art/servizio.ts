/** The hand-painted rim that runs along the leading edge of a Servizio! */
import { TAU } from '../../core/math';
import { defineSprite } from '../sprites';
import { type Ctx } from '../painter';

function rim(c: Ctx) {
  function circle(radius: number, colour: string, width: number) {
    c.beginPath();
    c.arc(0, 0, radius, 0, TAU);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke();
  }
  function dot(x: number, y: number, radius: number, colour: string) {
    c.fillStyle = colour;
    c.beginPath();
    c.arc(x, y, radius, 0, TAU);
    c.fill();
  }
  // A glazed plate with a translucent well. Threats stay visible through it.
  const body = c.createRadialGradient(0, 0, 65, 0, 0, 212);
  body.addColorStop(0, 'rgba(255,244,198,0.02)');
  body.addColorStop(0.8, 'rgba(255,226,137,0.19)');
  body.addColorStop(0.94, 'rgba(255,246,188,0.67)');
  body.addColorStop(1, 'rgba(255,248,214,0.33)');
  c.fillStyle = body;
  c.beginPath();
  c.arc(0, 0, 211, 0, TAU);
  c.fill();
  circle(222, '#bc6e24', 33);
  circle(222, '#fff3cd', 30);
  circle(237, '#ffde72', 4);
  circle(232, '#167989', 2);
  circle(211, '#295780', 2.5);
  circle(202, '#fff8d2', 4.5);
  circle(193, '#ffde72', 1.5);
  // A citrus blossom and two leaves, brushed in opposite directions.
  for (let i = 0; i < 24; i++) {
    c.save();
    c.rotate(TAU * i / 24);
    c.translate(0, -222);
    for (const dir of [-1, 1]) {
      c.save();
      c.scale(dir, 1);
      c.fillStyle = i % 2 ? '#0c7a61' : '#2a5e8a';
      c.beginPath(); c.moveTo(6, 3);
      c.quadraticCurveTo(13, -9, 23, -5);
      c.quadraticCurveTo(19, 5, 6, 3);
      c.fill();
      c.strokeStyle = '#ffeda9';
      c.lineWidth = 1.1;
      c.beginPath(); c.moveTo(9, 2); c.lineTo(19, -3); c.stroke();
      dot(21, 4, 1.6, '#bd7129');
      c.restore();
    }
    for (let j = 0; j < 5; j++) {
      const a = j * TAU / 5;
      dot(5 * Math.cos(a), 5 * Math.sin(a), 3.5, i % 2 ? '#275c90' : '#c74625');
    }
    dot(0, 0, 3.7, '#ffd358');
    dot(-0.88, -0.8, 1.55, '#ffffec');
    dot(29, 0, 2.7, '#245e86');
    c.restore();
  }
  for (let i = 0; i < 12; i++) {
    c.save();
    c.rotate(TAU * i / 12 + 0.13);
    c.translate(0, -239);
    c.fillStyle = '#fffceb';
    c.beginPath(); c.moveTo(0,-14); c.lineTo(2.5,-2); c.lineTo(13,0); c.lineTo(2,2);
    c.lineTo(0,11); c.lineTo(-2,2); c.lineTo(-12,0); c.lineTo(-2,-2); c.fill();
    c.restore();
  }
}

defineSprite({ id: 'fx.servizio', w: 512, h: 512, res: 1.25, draw: rim });

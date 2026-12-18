/** Shared seating for the pit orchestra. Gain is still written into
 * each score. Keep the centre clear for the chef and important cues. */
import { drums, type ChannelDef, type Part, type SectionDef } from '../../sequencer';

const pit: Record<string, [pan: number, send: number, humanize?: number]> = {
  violin: [-0.25, 0.25],
  strings: [-0.21, 0.29, 0.45],
  strStab: [-0.2, 0.22, 0.55],
  pizz: [-0.3, 0.14, 0.53],
  cello: [0.17, 0.23],
  contrabass: [0.05, 0.14, 0.48],
  uprightBass: [0.03, 0.12, 0.43],
  oboe: [-0.09, 0.21],
  clarinet: [0.16, 0.22],
  flute: [-0.14, 0.24],
  piccolo: [-0.11, 0.28],
  bassoon: [0.19, 0.2],
  horn: [-0.21, 0.3],
  trombone: [0.2, 0.23],
  trumpet: [0.07, 0.23],
  brass: [0.15, 0.26, 0.56],
  brassSoft: [-0.16, 0.27, 0.68],
  tuba: [0.04, 0.12, 0.48],
  guitar: [0.31, 0.13, 0.58],
  steelGuitar: [-0.3, 0.17, 0.7],
  mandolin: [-0.18, 0.21, 0.65],
  harp: [-0.36, 0.28, 0.6],
  accordion: [0.1, 0.2],
  accordionDry: [-0.18, 0.14],
  accChord: [0.24, 0.15, 0.65],
  piano: [-0.13, 0.15, 0.55],
  epiano: [-0.25, 0.12, 0.5],
  harpsi: [0.35, 0.17, 0.44],
  glock: [0.31, 0.27, 0.4],
  celesta: [0.25, 0.28, 0.55],
  vibes: [0.27, 0.25],
  xylophone: [-0.21, 0.15, 0.55],
  bell: [-0.32, 0.38, 0.45],
  choir: [-0.04, 0.32, 0.5],
  choirO: [0.09, 0.32, 0.5],
  organ: [-0.15, 0.32, 0.45],
  bassDrum: [0, 0.13, 0.27],
  kick: [0, 0.07, 0],
  synthBass: [0, 0.06, 0.12],
  timpani: [-0.05, 0.22, 0.4],
  snare: [0.21, 0.17, 0.43],
  shaker: [-0.35, 0.15, 0.63],
  tamb: [0.4, 0.15, 0.61],
  hatC: [0.29, 0.1, 0.25],
  hatO: [0.29, 0.15, 0.25],
  cymbal: [-0.37, 0.32, 0.5],
  triangle: [0.38, 0.29, 0.53],
  crash: [-0.35, 0.34, 0.39],
  tamtam: [0.19, 0.3, 0.38],
  woodblock: [-0.34, 0.17, 0.48],
  castanets: [-0.29, 0.17, 0.49],
  claves: [0.36, 0.16, 0.51],
  ratchet: [0.29, 0.17, 0.39],
  slapstick: [-0.15, 0.17, 0.7],
  panClang: [0.39, 0.18, 0.55],
  anvil: [0.36, 0.25, 0.49],
};

export function ensemble(mix: Record<string, number | ChannelDef>) {
  const channels: Record<string, ChannelDef> = {};
  for (const [inst, gain] of Object.entries(mix)) {
    if (typeof gain !== 'number') {
      channels[inst] = gain;
      continue;
    }
    const [pan, send, hum = 1] = pit[inst] ?? [0, 0.16];
    channels[inst] = { inst, gain, pan, send, hum };
  }
  return channels;
}

export const chamber = { rt60: 1.12, size: 0.83, damp: 0.49, predelay: 0.013, er: 0.35, hp: 255, lp: 8100, wet: 1.14 };
export const theatre = { rt60: 1.57, size: 1.13, damp: 0.46, predelay: 0.021, er: 0.41, hp: 195, lp: 7950, wet: 1.18 };

/** One bar per token. A plus splits the bar between chords. */
export function meter(steps: number) {
  return (harmony: string, ...parts: Part[]): SectionDef => {
    const bars = harmony.trim().split(/\s+/);
    const chords = bars
      .map((token) => {
        const pairs = token.split('+');
        return pairs.map((symbol) => symbol + ':' + steps / pairs.length).join(' ');
      })
      .join(' ');
    return { bars: bars.length, chords, parts };
  };
}

const strokes = { X: { v: 0.83 }, x: { v: 0.61 }, o: { v: 0.44 }, s: { v: 0.29 } };
export const play = (instrument: string, pattern: string, vel = 1, from = 0, to?: number) =>
  drums(instrument, pattern, strokes, { vel, from, to });

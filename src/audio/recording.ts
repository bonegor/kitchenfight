import type { MusicId } from './audio';
import { clamp, Slicer } from './dsp';
import { INSTRUMENT_CREDITS, MUSIC_PIECES } from './musiccredits';

export interface Recording {
  left: Float32Array;
  right: Float32Array;
  rate: number;
  frames: number;
  loop: boolean;
  sampled: boolean;
}

/** Write RIFF INFO tags, including attribution, in the file itself so a
 * recording can be heard and identified away from the game. */
function info(id: MusicId, sampled: boolean) {
  const song = MUSIC_PIECES.find(t => t.id === id)!;
  const encoder = new TextEncoder();
  const fields: Record<string, string> = {
    INAM: song.piece,
    IART: song.composer,
    IPRD: 'Kitchen Fight!',
    ISFT: 'Kitchen Fight! · Il giradischi',
    ICMT: [
      song.note ?? 'Instrumental arrangement for Kitchen Fight!',
      sampled ? 'Sampled instruments' : 'Synthesized instrument fallback',
      ...INSTRUMENT_CREDITS,
    ].join('\n'),
  };
  const chunks = [encoder.encode('INFO')];
  for (const [name, text] of Object.entries(fields)) {
    const bytes = encoder.encode(text);
    const size = bytes.length + 1; // NUL terminated, then aligned to two bytes
    const chunk = new Uint8Array(8 + size + (size & 1));
    chunk.set(encoder.encode(name));
    new DataView(chunk.buffer).setUint32(4, size, true);
    chunk.set(bytes, 8);
    chunks.push(chunk);
  }
  return new Blob(chunks);
}

/** Encode the unattenuated stereo score. No combat effects or changes to playback.
 * Loops get a short, smooth ending. One-shots already have their natural tails.
 * Work in small blocks even if the AudioBuffer is several minutes long. */
export async function encodeRecording(id: MusicId, recording: Recording): Promise<Blob> {
  const { left, right, rate, frames, loop, sampled } = recording;
  if (frames < 1 || frames > left.length || frames > right.length) throw Error('Invalid recording length');
  const meta = info(id, sampled);
  const bytes = frames * 4;
  const start = new DataView(new ArrayBuffer(44));
  const tag = (view: DataView, at: number, name: string) => {
    for (let i = 0; i < name.length; i++) view.setUint8(at + i, name.charCodeAt(i));
  };
  tag(start, 0, 'RIFF');
  start.setUint32(4, 36 + bytes + 8 + meta.size, true);
  tag(start, 8, 'WAVEfmt ');
  start.setUint32(16, 16, true);
  start.setUint16(20, 1, true); // linear PCM
  start.setUint16(22, 2, true);
  start.setUint32(24, rate, true);
  start.setUint32(28, rate * 4, true);
  start.setUint16(32, 4, true);
  start.setUint16(34, 16, true);
  tag(start, 36, 'data');
  start.setUint32(40, bytes, true);
  const list = new DataView(new ArrayBuffer(8));
  tag(list, 0, 'LIST');
  list.setUint32(4, meta.size, true);

  const parts: BlobPart[] = [start];
  const fade = loop ? Math.min(frames, Math.round(2.5 * rate)) : 0;
  const slice = new Slicer(8);
  // Deterministic triangular dither at one 16-bit step. No audible tones
  // on the fade or reverb tails, and no effect on the game's random sequence.
  let seed = 0x79a664d1;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
  const pcm = (n: number) => clamp(Math.round(n + random() - random()), -32768, 32767);
  for (let pos = 0; pos < frames; pos += 32768) {
    const count = Math.min(32768, frames - pos);
    const part = new DataView(new ArrayBuffer(count * 4));
    for (let i = 0; i < count; i++) {
      const k = pos + i;
      const remain = frames - 1 - k;
      const level = remain >= fade ? 32767 : 16383.5 * (1 - Math.cos(Math.PI * remain / fade));
      part.setInt16(i * 4, pcm(left[k] * level), true);
      part.setInt16(i * 4 + 2, pcm(right[k] * level), true);
    }
    parts.push(part);
    if (slice.due()) await slice.yield();
  }
  return new Blob([...parts, list, meta], { type: 'audio/wav' });
}

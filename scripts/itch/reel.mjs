/**
 * Cut the 60 fps gameplay captures to the arrangement in trailer.ts. One
 * conversion to BT.709, with a browser-friendly H.264 + AAC delivery file.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { edit } from './trailer.mjs';

const root = resolve(process.env.CUTS || 'dist-check/itch/cuts');
const output = resolve(process.argv[2] || 'dist-itch/page');
const file = join(output, 'Kitchen-Fight-Trailer.mp4');
const options = { cwd: root, windowsHide: true };
function probe(path) {
  return JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_packets', '-show_streams', '-of', 'json', path], options))
    .streams;
}

const seconds = edit.reduce((n, c) => n + c.length, 0);
function validateVideo(v, duration) {
  assert.equal(v.width, 1920);
  assert.equal(v.height, 1080);
  assert.equal(v.r_frame_rate, '60/1');
  assert.equal(+v.nb_read_packets, duration * 60, 'Wrong number of video frames');
}

function validateAudio(a) {
  assert.equal(a.channels, 2);
  assert.equal(+a.sample_rate, 48000);
  assert.ok(Math.abs(+a.duration - seconds) < 1 / 60, 'Audio length off by a frame or more');
}

for (const { id, length } of edit) {
  assert.match(id, /^\w+$/);
  const [v] = probe(id + '.mkv');
  validateVideo(v, length);
  assert.equal(v.pix_fmt, 'gbrp');
}
validateAudio(probe('mix.wav')[0]);
await fs.mkdir(output, { recursive: true });
await fs.writeFile(join(root, 'scenes.ffconcat'), 'ffconcat version 1.0\n' + edit.map(({ id }) => 'file ' + id + '.mkv\n').join(''));

execFileSync(
  'ffmpeg',
  [
    '-hide_banner',
    '-v',
    'warning',
    '-stats',
    '-y',
    '-threads',
    '3',
    '-f',
    'concat',
    '-safe',
    '1',
    '-i',
    'scenes.ffconcat',
    '-i',
    'mix.wav',
    '-map',
    '0:v:0',
    '-map',
    '1:a:0',
    '-filter_threads',
    '3',
    '-vf',
    'settb=expr=1/60,setpts=N,scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p',
    '-color_primaries',
    'bt709',
    '-color_trc',
    'bt709',
    '-colorspace',
    'bt709',
    '-color_range',
    'tv',
    '-c:v',
    'libx264',
    '-preset',
    'slow',
    '-crf',
    '16',
    '-profile:v',
    'high',
    '-level:v',
    '4.2',
    '-maxrate',
    '50M',
    '-bufsize',
    '60M',
    '-threads',
    '4',
    '-g',
    '120',
    '-r',
    '60',
    '-c:a',
    'aac',
    '-b:a',
    '256k',
    '-movflags',
    '+faststart',
    '-metadata',
    'title=Kitchen Fight! · Launch Trailer',
    '-metadata',
    'artist=Kitchen Fight!',
    '-metadata',
    'comment=Music · Un salto e via (trailer arrangement)',
    file,
  ],
  { ...options, stdio: 'inherit' },
);

const [video, audio] = probe(file);
validateVideo(video, seconds);
validateAudio(audio);
assert.equal(video.codec_name, 'h264');
assert.equal(video.pix_fmt, 'yuv420p');
assert.equal(video.color_space, 'bt709');
assert.equal(audio.codec_name, 'aac');
execFileSync('ffmpeg', ['-v', 'error', '-xerror', '-threads', '3', '-i', file, '-f', 'null', '-'], options);
console.log(
  video.nb_read_packets + ' frames · ' + seconds + ' s · ' + ((await fs.stat(file)).size / 1e6).toFixed(2) + ' MB · ' + file,
);

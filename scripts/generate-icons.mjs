import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

await mkdir('public/icons', { recursive: true });
const source = 'public/icon-source.svg';
const jobs = [
  ['public/icons/icon-192.png', 192],
  ['public/icons/icon-512.png', 512],
  ['public/icons/apple-touch-icon.png', 180]
];
for (const [output, size] of jobs) {
  await sharp(source).resize(size, size).png().toFile(output);
}
await sharp(source)
  .resize(384, 384)
  .extend({ top: 64, bottom: 64, left: 64, right: 64, background: '#0f766e' })
  .png()
  .toFile('public/icons/icon-maskable-512.png');
console.log('Generated PayPlan PWA icons.');

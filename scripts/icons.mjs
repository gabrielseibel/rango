import sharp from 'sharp'
const svg = 'public/icon.svg'
for (const [size, name] of [[192, 'icon-192.png'], [512, 'icon-512.png'], [180, 'apple-touch-icon.png']]) {
  await sharp(svg).resize(size, size).png().toFile(`public/${name}`)
}
// maskable: área segura com fundo cheio
await sharp({ create: { width: 512, height: 512, channels: 4, background: '#df4528' } })
  .composite([{ input: await sharp(svg).resize(400, 400).png().toBuffer(), gravity: 'center' }])
  .png().toFile('public/icon-maskable.png')
console.log('ok')

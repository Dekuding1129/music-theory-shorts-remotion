const sharp = require('sharp');
const fs = require('fs');

(async () => {
  const input = 'public/character-reference.png';
  const output = 'public/character.png';
  const {data, info} = await sharp(input)
    .extract({left: 45, top: 40, width: 285, height: 700})
    .ensureAlpha()
    .raw()
    .toBuffer({resolveWithObject: true});
  const bg = [data[0], data[1], data[2]];
  for (let i = 0; i < data.length; i += 4) {
    const d = Math.max(
      Math.abs(data[i] - bg[0]),
      Math.abs(data[i + 1] - bg[1]),
      Math.abs(data[i + 2] - bg[2]),
    );
    if (d < 20) data[i + 3] = 0;
  }
  await sharp(data, {raw: {width: info.width, height: info.height, channels: 4}})
    .png()
    .toFile(output);
  console.log(`created ${output} (${info.width}x${info.height}), background=${bg.join(',')}`);
})();

import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const rootDir = process.cwd();
const spotsPath = path.join(rootDir, 'src', 'data', 'spots.json');
const outputDir = path.join(rootDir, 'public', 'spot-aerials');
const force = process.argv.includes('--force');
const spots = JSON.parse(await readFile(spotsPath, 'utf8'));

await mkdir(outputDir, { recursive: true });

for (const [index, spot] of spots.entries()) {
  const imagePath = path.join(outputDir, `${spot.id}.jpg`);
  if (!force) {
    try {
      await stat(imagePath);
      console.log(`Skipping ${spot.id}: image already exists`);
      continue;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }

  const halfLat = 0.0042;
  const halfLon = halfLat * (640 / 360) / Math.cos((spot.lat * Math.PI) / 180);
  const bbox = `${spot.lon - halfLon},${spot.lat - halfLat},${spot.lon + halfLon},${spot.lat + halfLat}`;
  const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=${bbox}&bboxSR=4326&imageSR=3857&size=640,360&format=jpg&compressionQuality=82&f=image`;
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to download ${spot.id}: ${response.status} ${response.statusText}`);
  }

  await writeFile(imagePath, Buffer.from(await response.arrayBuffer()));
  console.log(`Downloaded ${spot.id}`);

  if (index < spots.length - 1) {
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
}

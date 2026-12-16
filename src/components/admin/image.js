// Phone photos are several megabytes, so shrink them in the browser before uploading.
const MAX_BYTES = 700_000;

async function encode(file, side, type, qualities) {
  const bitmap = await createImageBitmap(file).catch(() => {
    throw new Error('That file is not an image this browser can read. Please use a JPEG, PNG or WebP.');
  });
  const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext('2d');
  if (type === 'image/jpeg') { // JPEG has no transparency
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of qualities) {
    const blob = await new Promise((resolve) => { canvas.toBlob(resolve, type, quality); });
    if (blob?.type === type && blob.size <= MAX_BYTES) return blob;
  }
  return null;
}

const tooLarge = () => new Error('That image is too large even after shrinking. Please choose another one.');

// For product photos.
export async function toJpeg(file) {
  const blob = await encode(file, 1200, 'image/jpeg', [0.85, 0.7, 0.5, 0.3]);
  if (!blob) throw tooLarge();
  return blob;
}

// For website pictures: small files go up untouched, and WebP keeps transparency. Safari cannot write WebP.
export async function toWebPicture(file) {
  if (file.size <= MAX_BYTES && ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) return file;
  const blob = await encode(file, 2000, 'image/webp', [0.86, 0.75, 0.6]) ?? await encode(file, 2000, 'image/jpeg', [0.82, 0.65, 0.45]);
  if (!blob) throw tooLarge();
  return blob;
}

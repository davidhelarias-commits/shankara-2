const READ_ERR = 'That photo could not be read. Please pick a JPG, PNG or HEIC photo saved on your phone.'
const HEIC_ERR = 'This HEIC photo could not be converted. Open it in your Photos app, save a copy as JPG, and try again.'

export const isImageFile = (f) => (f.type || '').startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name || '')

// Opens a photo. iPhone HEIC photos are converted in the browser (only loaded when needed).
async function decode(file) {
  try { return await createImageBitmap(file) } catch { /* not natively readable: maybe HEIC */ }
  try {
    const { heicTo, isHeic } = await import('heic-to')
    if (await isHeic(file)) return await heicTo({ blob: file, type: 'bitmap' })
  } catch { throw new Error(HEIC_ERR) }
  throw new Error(READ_ERR)
}

// Shrinks photos in the browser before upload (faster, cheaper storage). Always returns a JPEG.
export async function compressImage(file, max = 1200, quality = 0.82) {
  const bmp = await decode(file)
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height))
  const c = document.createElement('canvas')
  c.width = Math.round(bmp.width * scale)
  c.height = Math.round(bmp.height * scale)
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error(READ_ERR))), 'image/jpeg', quality))
}
export const blobToDataUrl = (b) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(b) })

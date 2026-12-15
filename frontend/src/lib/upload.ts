const validTypes = ['image/jpeg', 'image/webp', 'image/png']
export const maxUpload = 8 * 1024 * 1024
// Resize and re-encode on-device. Keep the session small and omit photo metadata.
export async function readCover(file: File) {
  if (!validTypes.includes(file.type) || file.size > maxUpload) throw Error('format')
  const source = await createImageBitmap(file)
  try {
    if (!source.width || !source.height || source.width * source.height > 50_000_000)
      throw Error('dimensions')
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d', { alpha: false })
    if (!context) throw Error('canvas')
    for (const size of [1440, 1080, 800, 540]) {
      const ratio = Math.min(1, size / Math.max(source.width, source.height))
      canvas.width = Math.max(1, Math.round(source.width * ratio))
      canvas.height = Math.max(1, Math.round(source.height * ratio))
      context.fillStyle = '#fff'
      context.fillRect(0, 0, canvas.width, canvas.height)
      context.drawImage(source, 0, 0, canvas.width, canvas.height)
      const image = canvas.toDataURL('image/jpeg', 0.84)
      if (image.startsWith('data:image/jpeg;base64,') && image.length < 360000) return image
    }
    throw Error('size')
  } finally {
    source.close()
  }
}

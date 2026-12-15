export const covers: Record<string, { title: string; src: string }> = {
  bike: { title: 'Kerékpár', src: '/images/bike.webp' },
  wine: { title: 'Borvidék', src: '/images/wine.webp' },
  tihany: { title: 'Tihany', src: '/images/tihany.webp' },
  hike: { title: 'Túra', src: '/images/hike.webp' },
  spa: { title: 'Wellness', src: '/images/spa.webp' },
  kayak: { title: 'Kajak', src: '/images/kayak.webp' },
}
export const cover = (id: string, uploads?: Record<string, string>) =>
  uploads?.[id] ?? covers[id]?.src ?? covers.bike.src

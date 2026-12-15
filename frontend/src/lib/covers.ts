export const covers: Record<string, { title: string; src: string }> = {
  bike: { title: 'Kerékpár', src: `${import.meta.env.BASE_URL}images/bike.webp` },
  wine: { title: 'Borvidék', src: `${import.meta.env.BASE_URL}images/wine.webp` },
  tihany: { title: 'Tihany', src: `${import.meta.env.BASE_URL}images/tihany.webp` },
  hike: { title: 'Túra', src: `${import.meta.env.BASE_URL}images/hike.webp` },
  spa: { title: 'Wellness', src: `${import.meta.env.BASE_URL}images/spa.webp` },
  kayak: { title: 'Kajak', src: `${import.meta.env.BASE_URL}images/kayak.webp` },
}
export const cover = (id: string, uploads?: Record<string, string>) =>
  uploads?.[id] ?? covers[id]?.src ?? covers.bike.src

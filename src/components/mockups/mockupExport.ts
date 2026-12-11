import { MAX_PHOTO_EDGE } from './mockupEngine'

export type MockupExportQuality = 'detail' | 'original'
type Size = { width: number; height: number }

const DETAIL_EDGE = 4096
const MAX_SHEET_PIXELS = 24_000_000

export function mockupExportSize(photo: Size, quality: MockupExportQuality): Size {
  const scale = quality === 'detail' ? Math.max(1, DETAIL_EDGE / Math.max(photo.width, photo.height)) : 1
  return {
    width: Math.max(1, Math.round(photo.width * scale)),
    height: Math.max(1, Math.round(photo.height * scale)),
  }
}

export function mockupSheetLayout(photos: ReadonlyArray<Size>, maxColumns: number, quality: MockupExportQuality) {
  const pad = 32
  const gap = 24
  const columns = Math.min(maxColumns, photos.length)
  const rows = Math.ceil(photos.length / columns)
  const colWidths = Array.from({length: columns}, (_, col) =>
    Math.max(...photos.filter((_, i) => i % columns === col).map(photo => photo.width)))
  const rowHeights = Array.from({length: rows}, (_, row) =>
    Math.max(...photos.slice(row * columns, (row + 1) * columns).map(photo => photo.height)))
  const width = colWidths.reduce((a, b) => a + b, 0) + 2 * pad + gap * (columns - 1)
  const height = rowHeights.reduce((a, b) => a + b, 0) + 2 * pad + gap * (rows - 1)
  const photoEdge = Math.max(...photos.map(photo => Math.max(photo.width, photo.height)))
  const desiredScale = quality === 'detail' ? Math.max(1, DETAIL_EDGE / photoEdge) : 1
  const safeScale = Math.min(MAX_PHOTO_EDGE / width, MAX_PHOTO_EDGE / height, Math.sqrt(MAX_SHEET_PIXELS / (width * height)))
  const scale = Math.min(desiredScale, safeScale)
  const tiles = photos.map((photo, i) => {
    const col = i % columns
    const row = Math.floor(i / columns)
    return {
      x: Math.floor((pad + colWidths.slice(0, col).reduce((a, b) => a + b, 0) + col * gap) * scale),
      y: Math.floor((pad + rowHeights.slice(0, row).reduce((a, b) => a + b, 0) + row * gap) * scale),
      width: Math.max(1, Math.floor(photo.width * scale)),
      height: Math.max(1, Math.floor(photo.height * scale)),
    }
  })
  return {width: Math.floor(width * scale), height: Math.floor(height * scale), tiles, scale}
}

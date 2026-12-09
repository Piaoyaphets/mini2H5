import { CATALOG_VERSION, SEED_CARDS, type CardRecord } from '../data/cards'

const STORAGE_KEY = 'card-gallery.cards.v1'

function isSafeImage(image: string): boolean {
  const prefix = `${import.meta.env.BASE_URL}cards/`
  return image.startsWith(prefix) && !image.includes('..') && !image.includes('\\') && !image.includes(':')
}

function isCard(value: unknown): value is CardRecord {
  if (!value || typeof value !== 'object') return false
  const card = value as Record<string, unknown>
  return (
    typeof card.id === 'string' &&
    card.id.length > 0 &&
    typeof card.title === 'string' &&
    card.title.trim().length > 0 &&
    typeof card.caption === 'string' &&
    card.caption.trim().length > 0 &&
    typeof card.image === 'string' &&
    isSafeImage(card.image)
  )
}

function persist(cards: CardRecord[]) {
  const payload = JSON.stringify({ version: CATALOG_VERSION, cards })
  localStorage.setItem(STORAGE_KEY, payload)
}

export function loadCatalog(): CardRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (parsed && typeof parsed === 'object') {
        const stored = parsed as { version?: unknown; cards?: unknown }
        if (
          stored.version === CATALOG_VERSION &&
          Array.isArray(stored.cards) &&
          stored.cards.length === SEED_CARDS.length &&
          stored.cards.every(isCard)
        ) {
          return stored.cards
        }
      }
    }
  } catch {
    // 本地记录坏了就重新种下这六张。
  }

  persist(SEED_CARDS)
  return SEED_CARDS
}

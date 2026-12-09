export type CardRecord = {
  id: string
  title: string
  caption: string
  image: string
}

// 六个时刻。改完文案后把版本加一，浏览器会用新目录换掉本地保存的卡片。
const cardImage = (file: string) => `${import.meta.env.BASE_URL}cards/${file}`

export const CATALOG_VERSION = 4

/** 在一起的第一天。改这一天，进门胶囊上的天数会跟着变。 */
export const TOGETHER_SINCE = '2024-02-14'

export function daysTogether(now = new Date()): number {
  const [year, month, day] = TOGETHER_SINCE.split('-').map(Number)
  const start = new Date(year, month - 1, day)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Math.max(1, Math.round((today.getTime() - start.getTime()) / 86400000) + 1)
}

export const SEED_CARDS: CardRecord[] = [
  {
    id: 'salt',
    title: '2024.02.14',
    caption: '窗台上的海盐敞着，TA 说贴贴就从这一小撮开始。',
    image: cardImage('01.jpg'),
  },
  {
    id: 'plums',
    title: '2024.05.20',
    caption: '白碗里三颗青梅，TA 把最亮的那颗推到我这边。',
    image: cardImage('02.jpg'),
  },
  {
    id: 'paper',
    title: '2024.10.01',
    caption: '报纸只折过一次，两个人贴在一起，谁也没再翻。',
    image: cardImage('03.jpg'),
  },
  {
    id: 'tea',
    title: '2025.02.14',
    caption: '红茶凉了，勺还靠在杯沿，贴贴比说话更长。',
    image: cardImage('04.jpg'),
  },
  {
    id: 'persimmons',
    title: '2025.08.08',
    caption: '廊外两只柿子挂在晚光里，TA 拉我多站了一会儿。',
    image: cardImage('05.jpg'),
  },
  {
    id: 'lamp',
    title: '2026.11.17',
    caption: '台灯先亮了，窗外暗下去，人还贴在一起。',
    image: cardImage('06.jpg'),
  },
]

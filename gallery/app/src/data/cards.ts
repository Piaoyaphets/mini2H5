export type CardRecord = {
  id: string
  title: string
  caption: string
  image: string
}

// 这一廊固定六张。改完内容后把版本加一，浏览器会用新目录换掉本地保存的卡片。
const cardImage = (file: string) => `${import.meta.env.BASE_URL}cards/${file}`

export const CATALOG_VERSION = 2

export const SEED_CARDS: CardRecord[] = [
  {
    id: 'salt',
    title: '窗台海盐',
    caption: '窗台上的海盐罐敞着，沿边撒出来一点。',
    image: cardImage('01.jpg'),
  },
  {
    id: 'plums',
    title: '白碗青梅',
    caption: '白碗里浸着三颗青梅，水光很浅。',
    image: cardImage('02.jpg'),
  },
  {
    id: 'paper',
    title: '折过的报纸',
    caption: '报纸只折过一次，搁在椅子上没人再动。',
    image: cardImage('03.jpg'),
  },
  {
    id: 'tea',
    title: '凉掉的红茶',
    caption: '红茶凉了，勺还靠在杯沿上。',
    image: cardImage('04.jpg'),
  },
  {
    id: 'persimmons',
    title: '廊外柿子',
    caption: '廊外两只柿子挂在晚光里，叶子已经很少。',
    image: cardImage('05.jpg'),
  },
  {
    id: 'lamp',
    title: '夜前台灯',
    caption: '台灯先亮了，窗外的天色还在往下暗。',
    image: cardImage('06.jpg'),
  },
]

import { useCallback, useEffect, useState } from 'react'
import type { CardRecord } from './data/cards'
import { Gallery } from './gallery/Gallery'
import { loadCatalog } from './lib/catalog'
import { Detail } from './ui/Detail'
import { Gate } from './ui/Gate'

function lockLook() {
  document.querySelector('canvas')?.requestPointerLock()
}

export default function App() {
  const [cards] = useState(loadCatalog)
  const [entered, setEntered] = useState(false)
  const [locked, setLocked] = useState(false)
  const [selected, setSelected] = useState<CardRecord | null>(null)

  useEffect(() => {
    const sync = () => {
      setLocked(document.pointerLockElement instanceof HTMLCanvasElement)
    }
    document.addEventListener('pointerlockchange', sync)
    return () => document.removeEventListener('pointerlockchange', sync)
  }, [])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.code !== 'Escape') return
      if (document.pointerLockElement) document.exitPointerLock()
      setSelected(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const selectCard = useCallback((card: CardRecord) => {
    if (document.pointerLockElement) document.exitPointerLock()
    setSelected(card)
  }, [])

  const walking = entered && selected === null

  return (
    <div className="app">
      <Gallery cards={cards} enabled={walking} onSelect={selectCard} />
      {walking && (
        <div className="hud">
          <p className="brand">时间长廊</p>
          <p className="hint">{locked ? 'WASD 沿台阶走 · 鼠标转向 · 点开一个时刻' : 'WASD 沿台阶走 · 按住鼠标拖动 · 点开一个时刻'}</p>
          {locked && <div className="crosshair" />}
        </div>
      )}
      {!entered && (
        <Gate
          onEnter={() => {
            setEntered(true)
            lockLook()
          }}
        />
      )}
      {selected && (
        <Detail
          card={selected}
          onBack={() => {
            setSelected(null)
            lockLook()
          }}
        />
      )}
    </div>
  )
}

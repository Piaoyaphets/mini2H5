import { useEffect, useRef } from 'react'
import type { CardRecord } from '../data/cards'

export function Detail({ card, onBack }: { card: CardRecord; onBack: () => void }) {
  const backRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    backRef.current?.focus()
  }, [card.id])

  return (
    <div className="detail-backdrop" onClick={onBack}>
      <section
        className="detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-title"
        onClick={(event) => event.stopPropagation()}
      >
        <img src={card.image} alt={card.title} />
        <div className="detail-copy">
          <p className="eyebrow">这一张</p>
          <h2 id="detail-title">{card.title}</h2>
          <p className="caption">{card.caption}</p>
          <button ref={backRef} type="button" onClick={onBack}>
            返回
          </button>
        </div>
      </section>
    </div>
  )
}

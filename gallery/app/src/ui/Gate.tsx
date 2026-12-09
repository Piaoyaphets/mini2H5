import { daysTogether } from '../data/cards'

export function Gate({ onEnter }: { onEnter: () => void }) {
  const days = daysTogether()

  return (
    <div className="gate">
      <div className="gate-stack">
        <div className="capsule" aria-label={`在一起 ${days} 天`}>
          <span className="avatar me" aria-hidden="true">我</span>
          <svg className="heart" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 20.2s-6.7-4.2-9.2-8.2C1 9.2 2.1 6 5.3 5.2 7.2 4.7 9 5.5 12 8.2c3-2.7 4.8-3.5 6.7-3 3.2.8 4.3 4 2.5 6.8-2.5 4-9.2 8.2-9.2 8.2z"
            />
          </svg>
          <span className="avatar ta" aria-hidden="true">TA</span>
          <span className="days">在一起 {days} 天</span>
        </div>
        <section className="gate-card">
          <p className="eyebrow">六个时刻 · 万步台阶</p>
          <h1>时间长廊</h1>
          <p className="lede">沿台阶往上走，点开一个时间点，就是和 TA 贴贴的那一刻。</p>
          <button type="button" onClick={onEnter}>
            走上台阶
          </button>
        </section>
      </div>
    </div>
  )
}

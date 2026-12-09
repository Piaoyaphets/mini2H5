export function Gate({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="gate">
      <section className="gate-card">
        <p className="eyebrow">六张卡片 · 一条弧廊</p>
        <h1>弧形卡片廊</h1>
        <p className="lede">WASD 走动，鼠标转向。点开一张，看大图和一句说明。刷新之后，这六张还在。</p>
        <button type="button" onClick={onEnter}>
          进入画廊
        </button>
      </section>
    </div>
  )
}

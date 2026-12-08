/** A page of big level cards (same look as the other Fun Activities pages). */
export default function LevelPicker({ title, levels, onPick, onBack }) {
  return (
    <div className="fun-page">
      <div className="fun-topbar">
        <button type="button" className="fun-btn" onClick={onBack}>
          ← BACK
        </button>
      </div>
      <h1 className="fun-title">{title}</h1>
      <div className="fun-cards">
        {levels.map((l) => (
          <button
            key={l.id}
            type="button"
            className={`fun-card${l.ready === false ? ' fun-card--soon' : ''}`}
            disabled={l.ready === false}
            onClick={() => onPick(l)}
          >
            <span className="fun-card__icon">{l.ready === false ? '🔒' : l.icon}</span>
            <span className="fun-card__name">{l.label}</span>
            {l.sub && <span className="fun-card__sub">{l.sub}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

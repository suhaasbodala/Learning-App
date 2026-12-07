// Purple "← BACK" button, like the one in the Learning App.
export default function BackButton({ onClick, label = 'BACK' }) {
  return (
    <button type="button" className="robotics-btn robotics-btn--back" onClick={onClick}>
      <span aria-hidden="true">←</span> {label}
    </button>
  );
}

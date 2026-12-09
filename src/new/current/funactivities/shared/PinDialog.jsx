import { useEffect, useRef, useState } from 'react';

// Secret PIN that unlocks hints. Only the teacher should know it.
// To change it, edit this line.
export const HINT_PIN = '2222';

export default function PinDialog({ onUnlock, onClose }) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const submit = (e) => {
    e.preventDefault();
    if (pin === HINT_PIN) {
      onUnlock();
    } else {
      setError(true);
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <div className="fun-win" role="dialog" aria-label="Enter PIN">
      <form className="fun-win__card fun-pin" onSubmit={submit}>
        <div className="fun-win__emoji">🔒</div>
        <h2 className="fun-win__title">Teacher PIN</h2>
        <input
          ref={inputRef}
          className={`fun-pin__input${error ? ' fun-pin__input--error' : ''}`}
          type="password"
          inputMode="numeric"
          autoComplete="off"
          maxLength={8}
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, ''));
            setError(false);
          }}
          aria-label="PIN"
        />
        {error && <p className="fun-pin__error">Wrong PIN</p>}
        <div className="fun-win__buttons">
          <button type="submit" className="fun-btn fun-btn--green">
            Unlock hints
          </button>
          <button type="button" className="fun-btn fun-btn--light" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

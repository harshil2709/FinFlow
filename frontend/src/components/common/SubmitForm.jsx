import { useRef, useState } from 'react';

// Wraps an async submit handler so the button can show progress and double submits are ignored.
// The handler still receives the event and calls preventDefault itself.
export default function SubmitForm({ onSubmit, children, ...props }) {
  const [busy, setBusy] = useState(false);
  const inFlight = useRef(false);

  const handleSubmit = async (e) => {
    if (inFlight.current) {
      e.preventDefault();
      return;
    }
    inFlight.current = true;
    setBusy(true);
    try {
      await onSubmit(e);
    } finally {
      inFlight.current = false;
      setBusy(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} {...props}>
      {typeof children === 'function' ? children(busy) : children}
    </form>
  );
}

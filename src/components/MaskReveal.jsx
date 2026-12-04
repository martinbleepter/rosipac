import { useEffect, useState } from 'react';

export default function MaskReveal({ children }) {
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(true); }, []);
  return (
    <div className={`mask-reveal ${show ? 'animate-mask' : ''}`}>
      {children}
    </div>
  );
}

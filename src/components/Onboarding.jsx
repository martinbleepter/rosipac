import { useEffect, useState } from 'react';

const steps = [
  { selector: '#add-btn', text: 'Tap here to add a new inventory item.' },
  { selector: '#nav-history', text: 'View all past actions and edits here.' },
  { selector: '#nav-profile', text: 'Manage your account and log out here.' },
];

export default function Onboarding({ userId }) {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [rect, setRect] = useState(null);

  useEffect(() => {
    if (!userId) return;
    const key = `rosipac_onboarded_${userId}`;
    if (!localStorage.getItem(key)) setShow(true);
  }, [userId]);

  useEffect(() => {
    if (!show) return;
    const updateRect = () => {
      const el = document.querySelector(steps[step].selector);
      if (el) setRect(el.getBoundingClientRect());
    };
    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [step, show]);

  const finish = () => {
    localStorage.setItem(`rosipac_onboarded_${userId}`, '1');
    setShow(false);
  };

  if (!show || !rect) return null;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none">
      {/* Spotlight effect */}
      <div
        className="absolute rounded-2xl transition-all duration-300 ease-out"
        style={{
          top: rect.top - 8,
          left: rect.left - 8,
          width: rect.width + 16,
          height: rect.height + 16,
          boxShadow: '0 0 0 9999px rgba(14, 20, 40, 0.75)',
        }}
      />
      {/* Tooltip */}
      <div
        className="absolute bg-white p-4 rounded-2xl shadow-xl w-64 pointer-events-auto transition-all duration-300"
        style={{
          top: rect.top > window.innerHeight / 2 ? rect.top - 140 : rect.bottom + 20,
          left: Math.max(16, Math.min(window.innerWidth - 280, rect.left - 100)),
        }}
      >
        <p className="text-sm text-ink mb-4">{steps[step].text}</p>
        <div className="flex justify-between items-center">
          <span className="text-xs text-ink/40 font-medium">Step {step + 1} of {steps.length}</span>
          <button
            onClick={() => (step < steps.length - 1 ? setStep(step + 1) : finish())}
            className="bg-brand text-white text-xs font-medium px-4 py-2 rounded-xl"
          >
            {step < steps.length - 1 ? 'Next' : 'Got it'}
          </button>
        </div>
      </div>
    </div>
  );
}

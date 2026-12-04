import { useEffect, useState } from 'react';

const STEPS = [
  {
    icon: '📦',
    title: 'Welcome to ROSIPAC',
    text: 'Track every item you own, share with your team, and never lose count again.',
  },
  {
    icon: '➕',
    title: 'Add your first item',
    text: 'Tap the + button on the Inventory screen to snap a photo, give it a name, and set the quantity.',
  },
  {
    icon: '🔔',
    title: 'Stay in sync',
    text: 'Share items with others. Everyone gets notified when someone edits, and every change is logged in History.',
  },
];

export default function Onboarding({ userId }) {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    if (!userId) return;
    const key = `rosipac_onboarded_${userId}`;
    if (!localStorage.getItem(key)) setShow(true);
  }, [userId]);

  function finish() {
    setExiting(true);
    setTimeout(() => {
      localStorage.setItem(`rosipac_onboarded_${userId}`, '1');
      setShow(false);
    }, 500);
  }

  function next() {
    if (step < STEPS.length - 1) setStep(step + 1);
    else finish();
  }

  if (!show) return null;
  const s = STEPS[step];

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-center justify-center p-6 transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-md" onClick={finish} />

      <div
        key={step}
        className="relative w-full max-w-sm bg-white rounded-3xl p-6 shadow-2xl overflow-hidden"
      >
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-brand origin-left animate-mask-slide" />
        </div>

        <div className="relative">
          <div
            className="text-5xl mb-4 animate-fade-up"
            style={{ animationDelay: '150ms' }}
          >
            {s.icon}
          </div>
          <h2
            className="font-display text-2xl mb-2 animate-fade-up"
            style={{ animationDelay: '250ms' }}
          >
            {s.title}
          </h2>
          <p
            className="text-sm text-ink/70 mb-6 leading-relaxed animate-fade-up"
            style={{ animationDelay: '350ms' }}
          >
            {s.text}
          </p>

          <div
            className="flex items-center justify-between animate-fade-up"
            style={{ animationDelay: '450ms' }}
          >
            <div className="flex gap-1.5">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === step ? 'w-6 bg-brand' : 'w-1.5 bg-ink/20'
                  }`}
                />
              ))}
            </div>
            <div className="flex gap-2">
              {step < STEPS.length - 1 && (
                <button
                  onClick={finish}
                  className="px-3 py-2 text-sm text-ink/60"
                >
                  Skip
                </button>
              )}
              <button
                onClick={next}
                className="px-4 py-2 rounded-xl bg-brand text-white text-sm font-medium"
              >
                {step < STEPS.length - 1 ? 'Next' : 'Get Started'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

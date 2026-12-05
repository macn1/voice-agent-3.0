import { Link } from 'react-router-dom';
import { ArrowRight, Check, Clock } from 'lucide-react';
import { useOnboarding } from './OnboardingContext';

/** One timeline step. `state`: 'done' | 'current' | 'upcoming'. The whole card is the link. */
export function OnboardingStep({ step, index, total, state, lineDone }) {
  const Icon = step.icon;
  const { start } = useOnboarding();
  return (
    <li className={`ob-step is-${state}${lineDone ? ' line-done' : ''}`} aria-current={state === 'current' ? 'step' : undefined}>
      <span className="ob-node" aria-hidden="true">
        {state === 'done' ? <Check size={16} strokeWidth={3} /> : index + 1}
      </span>
      <Link to={step.to} className="ob-card" onClick={() => start(step, index, total)}>
        <span className="ob-icon" aria-hidden="true">
          <Icon size={18} />
        </span>
        <span className="ob-body">
          {state === 'current' && <span className="ob-badge">Up next</span>}
          <span className="ob-title">{step.title}</span>
          <span className="ob-text">{step.text}</span>
          <span className="ob-meta">
            <span className="ob-time">
              <Clock size={12} aria-hidden="true" /> {step.minutes} min
            </span>
            {state === 'done' && (
              <span className="ob-status">
                <Check size={12} aria-hidden="true" /> Completed
              </span>
            )}
          </span>
        </span>
        <span className="ob-action">
          {state === 'done' && <span className="ob-review">Review</span>}
          {state === 'current' && (
            <span className="btn primary ob-cta">
              {step.cta} <ArrowRight size={16} />
            </span>
          )}
          {state === 'upcoming' && (
            <span className="ob-start">
              Start <ArrowRight size={14} />
            </span>
          )}
        </span>
      </Link>
    </li>
  );
}

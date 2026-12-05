import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';

/** Shown when all steps are done: success message plus the finished steps, collapsed. */
export function OnboardingComplete({ steps }) {
  return (
    <section className="card ob-complete">
      <span className="ob-complete-check" aria-hidden="true">
        <Check size={26} strokeWidth={3} />
      </span>
      <h2>You&apos;re live</h2>
      <p>Your first campaign is set up and has taken a real call. Your dashboard shows how it&apos;s doing.</p>
      <Link to="/" className="btn primary lg">
        Go to dashboard <ArrowRight size={16} />
      </Link>
      <details className="ob-complete-list">
        <summary>Completed steps ({steps.length})</summary>
        <ul>
          {steps.map((s) => (
            <li key={s.title}>
              <Link to={s.to}>
                <Check size={14} aria-hidden="true" /> {s.title}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}

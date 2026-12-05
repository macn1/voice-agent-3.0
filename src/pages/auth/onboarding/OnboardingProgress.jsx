import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { Counter } from '../../../components/motion';
import { useOnboarding } from './OnboardingContext';

/** Neutral summary strip: completed, time left, up next, and one "Continue" button. */
export function OnboardingProgress({ steps, done, current }) {
  const { start } = useOnboarding();
  const total = steps.length;
  const next = current >= 0 ? steps[current] : null;
  const minutes = steps.filter((s) => !s.done).reduce((a, s) => a + s.minutes, 0);
  const NextIcon = next?.icon;
  return (
    <section className="card ob-summary" aria-label="Setup progress">
      <div className="ob-stat">
        <span className="ob-label">Completed</span>
        <span className="ob-value">
          <Counter to={done} duration={0.6} /> <span className="ob-value-muted">/ {total}</span>
          <span className="ob-dots" aria-hidden="true">
            {steps.map((s) => (
              <i key={s.id} className={s.done ? 'on' : ''} />
            ))}
          </span>
        </span>
      </div>
      {next ? (
        <>
          <div className="ob-stat">
            <span className="ob-label">Time left</span>
            <span className="ob-value">
              <Counter to={minutes} duration={0.6} format={(v) => `~${Math.round(v)} min`} />
            </span>
          </div>
          <div className="ob-stat ob-stat-next">
            <span className="ob-label">Up next</span>
            <span className="ob-value ob-value-next" title={next.title}>
              <NextIcon size={16} aria-hidden="true" />
              <span>{next.title}</span>
            </span>
          </div>
          <Link to={next.to} className="btn sm ob-continue" onClick={() => start(next, current, total)}>
            Continue
          </Link>
        </>
      ) : (
        <div className="ob-stat ob-stat-next">
          <span className="ob-label">Status</span>
          <span className="ob-value ob-value-next">
            <Check size={16} aria-hidden="true" />
            <span>All set</span>
          </span>
        </div>
      )}
    </section>
  );
}

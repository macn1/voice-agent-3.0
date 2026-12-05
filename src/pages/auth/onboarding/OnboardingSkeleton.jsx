import { Skeleton } from '../../../components/ui';

/** Loading placeholder shaped like the summary strip and the timeline. */
export function OnboardingSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading your setup progress">
      <div className="card ob-summary">
        {[0, 1, 2].map((i) => (
          <div key={i} className="ob-stat">
            <Skeleton h={10} w={70} />
            <Skeleton h={22} w={i === 2 ? '80%' : 90} style={{ marginTop: 10 }} />
          </div>
        ))}
      </div>
      <div className="ob-stepper">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} h={i === 1 ? 112 : 76} style={{ borderRadius: 16, marginBottom: 14, marginLeft: 48 }} />
        ))}
      </div>
    </div>
  );
}

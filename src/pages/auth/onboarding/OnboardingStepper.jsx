import { OnboardingStep } from './OnboardingStep';

/** Ordered vertical timeline. The first incomplete step is the current one. */
export function OnboardingStepper({ steps, current }) {
  return (
    <ol className="ob-stepper">
      {steps.map((s, i) => (
        <OnboardingStep
          key={s.title}
          step={s}
          index={i}
          total={steps.length}
          state={s.done ? 'done' : i === current ? 'current' : 'upcoming'}
          lineDone={s.done && !!steps[i + 1]?.done}
        />
      ))}
    </ol>
  );
}

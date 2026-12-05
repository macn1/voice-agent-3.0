import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';

/**
 * Wrap the app once. Loads only the animation feature set (smaller than the
 * full bundle) and makes Framer drop transform animation for users who
 * prefer reduced motion. Use the `m` components from framer-motion inside.
 */
export function MotionRoot({ children }) {
  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

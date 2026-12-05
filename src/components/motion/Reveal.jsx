import { m, useReducedMotion } from 'framer-motion';
import { duration, ease, stagger } from './tokens';

const tag = (as) => m[as] ?? m.div;

/** Fade-up when scrolled into view. Transform + opacity only. */
export function Reveal({ children, delay = 0, y = 24, className, as = 'div', once = true, ...rest }) {
  const Comp = tag(as);
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: '-70px' }}
      transition={{ duration: duration.reveal, delay, ease: ease.reveal }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/**
 * Staggered group: children are <StaggerItem>. `gap` is the stagger step,
 * `y` the travel. Use small y (10-14) on dense product screens.
 */
export function Stagger({ children, className, as = 'div', gap = stagger.group, y = 22, once = true, ...rest }) {
  const Comp = tag(as);
  return (
    <Comp
      className={className}
      variants={{ hidden: {}, show: { transition: { staggerChildren: gap } } }}
      initial="hidden"
      whileInView="show"
      viewport={{ once, margin: '-60px' }}
      custom={y}
      {...rest}
    >
      {children}
    </Comp>
  );
}

export function StaggerItem({ children, className, as = 'div', y = 22, ...rest }) {
  const Comp = tag(as);
  return (
    <Comp
      className={className}
      variants={{
        hidden: { opacity: 0, y },
        show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: ease.reveal } },
      }}
      {...rest}
    >
      {children}
    </Comp>
  );
}

/**
 * Headline reveal: each line slides up out of a mask. `text` is an array of
 * lines or a string split on "|". Fixed relative to the website: the viewport
 * trigger sits on the heading itself, so wrapped headings still appear.
 */
export function TextReveal({ text, className, as: Tag = 'h2', delay = 0, immediate = false }) {
  const reduce = useReducedMotion();
  const lines = Array.isArray(text) ? text : String(text).split('|');
  const Comp = m[Tag] ?? m.h2;
  const trigger = immediate ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, margin: '-60px' } };
  return (
    <Comp className={className} initial="hidden" {...trigger}>
      {lines.map((l, i) => (
        <span key={i} className="tr-line">
          <m.span
            className="tr-inner"
            variants={{
              hidden: reduce ? { y: 0 } : { y: '105%' },
              show: { y: 0, transition: { duration: reduce ? 0 : duration.hero, delay: delay + i * stagger.lines, ease: ease.outExpo } },
            }}
          >
            {l}
          </m.span>
        </span>
      ))}
    </Comp>
  );
}

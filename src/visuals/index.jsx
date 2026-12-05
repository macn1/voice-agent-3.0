import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useMediaQuery, useReducedMotion } from '../components/motion';
import { useTier } from './quality';

// Everything heavy (three, r3f, drei, the wave shader) lives behind this import.
const loadHeroArt = () => import('./HeroArt').then((m) => ({ default: m.HeroArt }));
const HeroArtChunk = lazy(loadHeroArt);

function StaticArt({ assetBase = '/hero', fallbackSrc, noImage, alt = '', className = '', priority }) {
  if (noImage) return <div className={`hero-art-static ${className}`} />;
  return (
    <div className={`hero-art-static ${className}`}>
      <img src={fallbackSrc ?? `${assetBase}/hero-art-v6.jpg`} alt={alt} fetchPriority={priority ? 'high' : 'auto'} decoding="async" draggable={false} />
    </div>
  );
}

/**
 * Hero art with animated waves (and optionally a live 3D sphere).
 * Always paints the static picture first. The animated layers load only when:
 *   - the user has not asked for reduced motion,
 *   - the device is not on the low tier or a phone-sized viewport,
 *   - the element is within 300px of the viewport.
 * `use3d` additionally mounts the R3F sphere on the high tier only.
 */
export function HeroArt({ use3d = false, allowMedium = false, ...props }) {
  const reduce = useReducedMotion();
  const tier = useTier();
  const phone = useMediaQuery('(max-width: 767px)');
  const [near, setNear] = useState(false);
  const ref = useRef(null);
  const animated = !reduce && tier !== 'low' && !phone;

  useEffect(() => {
    if (!animated || near) return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '300px' });
    io.observe(el);
    return () => io.disconnect();
  }, [animated, near]);

  // With the live scene on its way there is no picture to flash; otherwise keep the picture.
  const { noImage, ...rest } = props;
  const fallback = <StaticArt {...rest} noImage={noImage && animated} />;
  return (
    <div ref={ref} className="hero-art-slot">
      {animated && near ? (
        <Suspense fallback={fallback}>
          <HeroArtChunk noImage={noImage} use3d={use3d && (tier === 'high' || ((allowMedium || props.variant === 'dark') && tier !== 'low'))} {...rest} />
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}

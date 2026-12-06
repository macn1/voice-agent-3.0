import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, AudioLines, Eye, EyeOff, Mail } from 'lucide-react';
import { m } from 'framer-motion';
import { loginErrorMessage, useAuth } from '../../lib/auth';
import { Button, Input } from '../../components/ui';
import { ThemeToggle } from '../../components/Shell';
import { useTheme } from '../../lib/theme';
import { Reveal } from '../../components/motion';
import { ease } from '../../components/motion/tokens';
import { HeroArt as LiveHeroArt } from '../../visuals';
import { VoiceOrbLazy } from '../../components/visuals/voice-orb';
import { HeroArt, LogoMark, Wordmark } from '../../components/Logo';
import './login-v2.css';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthLayout({ children }) {
  return (
    <div className="auth">
      <div className="auth-form-side">
        <div className="row" style={{ gap: 12 }}>
          <LogoMark size={34} />
          <Wordmark height={10} />
        </div>
        {children}
        <div className="muted small">© {new Date().getFullYear()} Aurlynn · Voice agents for India</div>
      </div>
      <div className="auth-art" aria-hidden>
        <HeroArt />
        <div className="quote">
          <div className="eyebrow">Voice AI platform</div>
          <div className="quote-title">
            Turn conversations into <span className="text-muted">real outcomes.</span>
          </div>
          <div className="muted small" style={{ marginTop: 8 }}>
            Create, deploy and scale voice agents with natural, multilingual conversations.
          </div>
        </div>
      </div>
    </div>
  );
}

function LoginBackdrop() {
  return <div className="login-v2-backdrop" aria-hidden="true" />;
}

/** Two-column brand frame shared by sign-in and sign-up; `children` is the card. */
export function BrandAuthLayout({ title, soft, lead, badge, variant, children }) {
  const { theme } = useTheme();

  if (variant === 'login') {
    const hasAccentPeriod = typeof soft === 'string' && soft.endsWith('.');
    const softBody = hasAccentPeriod ? soft.slice(0, -1) : soft;
    const headingLabel = `${title} ${soft}`;

    return (
      <div className="login login--v2">
        <LoginBackdrop />

        <div className="login-theme">
          <ThemeToggle />
        </div>

        <section className="login-v2-intro">
          <div className="login-brand">
            <LogoMark size={44} />
            <Wordmark height={11} />
          </div>

          <div className="login-v2-copy">
            {badge && (
              <m.div
                className="login-v2-badge"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: ease.reveal, delay: 0 }}
              >
                <span className="login-v2-badge-icon" aria-hidden="true">
                  <AudioLines size={15} strokeWidth={2.2} />
                </span>
                <span>{badge}</span>
              </m.div>
            )}

            <m.h1
              aria-label={headingLabel}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: ease.reveal, delay: 0.08 }}
            >
              {title} <span className="soft">{softBody}</span>
              {hasAccentPeriod && <span className="accent-dot" aria-hidden="true" />}
            </m.h1>

            <m.p
              className="login-v2-lead"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: ease.reveal, delay: 0.16 }}
            >
              {lead}
            </m.p>
          </div>

          <div className="login-v2-foot">© 2026 Aurlynn · Voice agents for India</div>
        </section>

        <div className="login-v2-orb-wrap">
          <VoiceOrbLazy variant="login" />
        </div>

        <section className="login-v2-panel">{children}</section>
      </div>
    );
  }

  return (
    <div className="login">
      {theme === 'dark' ? (
        <div className="login-art login-art-live" aria-hidden="true">
          <LiveHeroArt use3d variant="dark" noImage fallbackSrc="/dark.png" />
        </div>
      ) : (
        <div className="login-art login-art-live" aria-hidden="true">
          <LiveHeroArt use3d />
        </div>
      )}
      <section className="login-intro">
        <div className="login-brand">
          <LogoMark size={44} />
          <Wordmark height={11} />
        </div>
        <div className="login-copy">
          <Reveal as="h1" y={18}>
            {title} <span className="soft">{soft}</span>
          </Reveal>
          <Reveal as="p" className="lead" y={12} delay={0.15}>
            {lead}
          </Reveal>
        </div>
        <div className="muted small login-foot">© {new Date().getFullYear()} Aurlynn · Voice agents for India</div>
      </section>

      <section className="login-panel">
        <div className="login-theme">
          <ThemeToggle />
        </div>
        {children}
      </section>
    </div>
  );
}

export function LoginPage() {
  const { realm, status, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [touched, setTouched] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  // One page for both sessions: /login signs in a customer, /admin/login the
  // platform console. Self-serve links only exist for customers.
  const isAdmin = realm === 'admin';
  const home = isAdmin ? '/admin' : '/';
  const from = location.state?.from;
  const notice = location.state?.notice;

  if (status === 'signed-in') return <Navigate to={from ?? home} replace />;

  const emailErr = touched && !EMAIL_RE.test(email) ? 'Enter a valid email address' : null;
  const pwErr = touched && !password ? 'Enter your password' : null;

  const submit = async (e) => {
    e.preventDefault();
    setTouched(true);
    if (!EMAIL_RE.test(email) || !password) return;
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
      navigate(from ?? home, { replace: true });
    } catch (err) {
      setError(loginErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <BrandAuthLayout
      variant="login"
      badge="Voice Intelligence Platform"
      title="Welcome"
      soft="back."
      lead="Sign in to continue building and managing your voice agents."
    >
      <form className="login-card" onSubmit={submit} noValidate>
        <h2 className="login-title">Sign in to Aurlynn</h2>
        <p className="login-subline">Use your work email and password.</p>

        <div className="login-v2-fields">
          {notice && !error && (
            <div className="banner info" style={{ margin: 0 }}>
              {notice}
            </div>
          )}
          {error && (
            <div className="alert-inline" role="alert">
              {error}
            </div>
          )}
          <div className="field">
            <label htmlFor="login-email">Email</label>
            <div className="login-v2-input-wrap has-leading">
              <span className="login-v2-leading-icon" aria-hidden="true">
                <Mail size={17} strokeWidth={1.8} />
              </span>
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="you@company.com"
                value={email}
                invalid={!!emailErr}
                aria-invalid={!!emailErr}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            {emailErr && <span className="error-text">{emailErr}</span>}
          </div>
          <div className="field">
            <div className="row between">
              <label htmlFor="login-password" className="field-label">
                Password
              </label>
              {!isAdmin && (
                <Link to="/forgot-password" className="small login-link">
                  Forgot password?
                </Link>
              )}
            </div>
            <div className="input-wrap login-v2-input-wrap has-trailing">
              <Input
                id="login-password"
                type={show ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                invalid={!!pwErr}
                aria-invalid={!!pwErr}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="input-icon"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {pwErr && <span className="error-text">{pwErr}</span>}
          </div>
          <Button type="submit" variant="primary" size="lg" block loading={busy} className="login-v2-submit">
            Sign in <ArrowRight size={17} />
          </Button>
        </div>

        {!isAdmin && (
          <>
            <div className="login-divider">
              <span>OR</span>
            </div>
            <p className="login-v2-signup-note">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="login-link">
                Create account
              </Link>
            </p>
          </>
        )}
      </form>
    </BrandAuthLayout>
  );
}

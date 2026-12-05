import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AudioLines } from 'lucide-react';
import { errMsg, useToast } from '../../components/ui';
import { useTheme } from '../../lib/theme';
import { HeroArt } from '../../visuals';
import { useLazyListCampaignsQuery } from '../../store/api/flowApi';
import { AgentPromptBox, UseCaseGallery } from './AgentStarter';
import { HomeDashboard } from './HomeDashboard';
import { CallLog } from './calls/CallLog';

export function HomePage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [loadLiveCampaigns] = useLazyListCampaignsQuery();
  const { theme } = useTheme();

  // Coming back from /review (or any dashboard link): return to the same spot.
  useEffect(() => {
    const y = Number(sessionStorage.getItem('homeScrollY'));
    if (!y) return;
    sessionStorage.removeItem('homeScrollY');
    const t = setTimeout(() => window.scrollTo({ top: y }), 150);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      <div className="hero-image hero-image-live" aria-hidden="true">
        {theme === 'dark' ? (
          <HeroArt use3d variant="dark" noImage fallbackSrc="/dark.png" />
        ) : (
          <HeroArt use3d />
        )}
      </div>
      <section className="hero">
        <div className="eyebrow">
          Welcome to <b>Aurlynn</b>
        </div>
        <h1>
          Turn conversations
          <br />
          into <span className="soft">real outcomes.</span>
        </h1>
        <p className="lead">Create, deploy and scale voice agents for India — with natural, multilingual conversations.</p>

        <AgentPromptBox />
      </section>

      <UseCaseGallery />

      <HomeDashboard />

      <CallLog />

      <button
        className="fab"
        onClick={async () => {
          try {
            const list = await loadLiveCampaigns({ status: 'live', limit: 1 }).unwrap();
            const first = list.items[0];
            if (first) navigate(`/campaigns/${first.id}?test=voice`);
            else navigate('/campaigns/new');
          } catch (e) {
            toast(errMsg(e), 'error');
          }
        }}
      >
        <AudioLines />
        <span>Talk to AURLYNN</span>
      </button>
    </>
  );
}

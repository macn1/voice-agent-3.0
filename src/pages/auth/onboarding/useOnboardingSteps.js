import { Building2, FlaskConical, Megaphone, Phone, PhoneCall } from 'lucide-react';
import { useListCampaignsQuery, useGetCompanyProfileQuery } from '../../../store/api/flowApi';
import { useListCallsQuery, useListNumbersQuery } from '../../../store/api/callsApi';

/**
 * The five onboarding steps and whether each is done (CUS-09.4). Shared by the Get started
 * page and the floating setup pill. `routes` lists the screens a step happens on, so the pill
 * can hide itself once the user leaves them.
 */
export function useOnboardingSteps() {
  const prof = useGetCompanyProfileQuery();
  const ag = useListCampaignsQuery({ limit: 50 });
  const nums = useListNumbersQuery();
  const cl = useListCallsQuery({ limit: 1, range: '90d' });
  const agentList = ag.data?.items ?? [];
  const p = {
    profile: !!prof.data?.about?.description,
    agent: agentList.length > 0,
    tested: agentList.some((a) => a.published_version_id || a.last_published_at),
    number: !!nums.data?.some((n) => n.campaign_id),
    call: (cl.data?.total ?? 0) > 0,
    firstAgent: agentList[0]?.id,
  };
  const steps = [
    {
      id: 'profile',
      done: p?.profile,
      title: 'Fill in your company profile',
      text: 'Business facts every agent answers from.',
      to: '/company',
      routes: ['/company'],
      icon: Building2,
      minutes: 3,
      cta: 'Fill in profile',
    },
    {
      id: 'campaign',
      done: p?.agent,
      title: 'Create your first campaign',
      text: 'Start from a template and pick the agent who speaks — it takes a minute.',
      to: '/campaigns/new',
      routes: ['/campaigns'],
      icon: Megaphone,
      minutes: 2,
      cta: 'Create campaign',
    },
    {
      id: 'test',
      done: p?.tested,
      title: 'Test it and publish',
      text: 'Chat with the draft, then make it live.',
      to: p?.firstAgent ? `/campaigns/${p.firstAgent}` : '/campaigns',
      routes: ['/campaigns'],
      icon: FlaskConical,
      minutes: 3,
      cta: 'Test and publish',
    },
    {
      id: 'number',
      done: p?.number,
      title: 'Attach a phone number',
      text: 'Pick which number your campaign answers.',
      to: '/numbers',
      routes: ['/numbers'],
      icon: Phone,
      minutes: 1,
      cta: 'Attach number',
    },
    {
      id: 'call',
      done: p?.call,
      title: 'Make a real call',
      text: 'Call your number, or have the campaign call you.',
      to: '/#calls',
      routes: ['/'],
      icon: PhoneCall,
      minutes: 2,
      cta: 'Make a call',
    },
  ];
  const done = steps.filter((s) => s.done).length;
  const current = steps.findIndex((s) => !s.done);
  const loading = [prof, ag, nums, cl].some((q) => q.isLoading);
  return { steps, done, current, loading };
}

/** True when `pathname` is one of the step's screens (prefix match; "/" only matches itself). */
export function inStepRoutes(step, pathname) {
  return step.routes.some((r) => (r === '/' ? pathname === '/' : pathname === r || pathname.startsWith(`${r}/`)));
}

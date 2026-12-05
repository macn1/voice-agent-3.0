import { Megaphone, Plus } from 'lucide-react';
import { CellPopover } from './CellPopover';

const dotTone = (status) => {
  const s = String(status ?? '').toLowerCase();
  if (s === 'live' || s === 'active' || s === 'running') return 'green';
  if (s === 'paused') return 'amber';
  return 'grey';
};

const StatusDot = ({ status }) => <i className={`cell-dot ${dotTone(status)}`} aria-hidden="true" />;

const sideText = (c) => c.role ?? (c.direction ? c.direction[0].toUpperCase() + c.direction.slice(1) : '');

/**
 * Campaigns column. `campaigns`: [{ id, name, status?, role?, direction? }] (null-safe).
 * Empty -> muted label + hover "+ Attach"; 1 -> chip; 2+ -> first chip and a "+N more" chip,
 * the popover lists all of them. `onOpen(campaign)` navigates; `onCreate()` starts a campaign.
 */
export function CampaignsCell({ campaigns, onOpen, onCreate }) {
  const list = Array.isArray(campaigns) ? campaigns.filter((c) => c?.id) : [];

  if (!list.length) {
    return (
      <div className="cell-empty">
        <span className="cell-empty-label">
          <Megaphone size={13} /> No campaigns
        </span>
        {onCreate && (
          <button
            type="button"
            className="cell-ghost"
            onClick={(e) => {
              e.stopPropagation();
              onCreate();
            }}
          >
            <Plus size={12} /> Attach
          </button>
        )}
      </div>
    );
  }

  const first = list[0];
  const extra = list.length - 1;
  const firstChip = (
    <button
      type="button"
      className="cell-chip cell-chip-btn cell-chip-name"
      title={first.name}
      onClick={(e) => {
        e.stopPropagation();
        onOpen?.(first);
      }}
    >
      <StatusDot status={first.status} />
      <span>{first.name}</span>
    </button>
  );

  if (!extra) return <div className="cell-chips">{firstChip}</div>;

  return (
    <div className="cell-chips">
      {firstChip}
      <CellPopover
        label="Campaigns"
        trigger={(p) => (
          <button type="button" className="cell-chip cell-chip-btn" aria-label={`${list.length} campaigns, hover to view`} {...p}>
            +{extra} more
          </button>
        )}
      >
        {({ close }) => (
          <>
            <div className="cell-pop-head">CAMPAIGNS · {list.length}</div>
            <ul className="cell-pop-list scroll">
              {list.map((c) => (
                <li key={c.id}>
                  <button
                    type="button"
                    className="cell-pop-row"
                    onClick={() => {
                      close();
                      onOpen?.(c);
                    }}
                  >
                    <StatusDot status={c.status} />
                    <span className="cell-pop-name" title={c.name}>
                      {c.name}
                    </span>
                    <span className="cell-pop-meta">{sideText(c)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </CellPopover>
    </div>
  );
}

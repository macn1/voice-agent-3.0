import { Globe, Plus } from 'lucide-react';
import { CellPopover } from './CellPopover';

const MAX_INLINE = 2;

/**
 * Language column. `languages`: [{ code, name? }] (null-safe).
 * Empty -> dashed "+ Add language"; 1-2 -> chips; 3+ -> two chips and a "+N" chip whose
 * popover lists every language. `onAdd` opens the agent's language editor.
 */
export function LanguageCell({ languages, onAdd }) {
  const list = Array.isArray(languages) ? languages.filter((l) => l?.code) : [];

  if (!list.length) {
    return (
      <button
        type="button"
        className="cell-chip cell-chip-add"
        onClick={(e) => {
          e.stopPropagation();
          onAdd?.();
        }}
      >
        <Plus size={12} /> Add language
      </button>
    );
  }

  const shown = list.slice(0, MAX_INLINE);
  const extra = list.length - shown.length;
  const chip = (l) => (
    <span key={l.code} className="cell-chip" title={l.name ? `${l.name} (${l.code})` : l.code}>
      <Globe size={12} />
      {l.code}
    </span>
  );

  if (!extra) return <div className="cell-chips">{shown.map(chip)}</div>;

  return (
    <div className="cell-chips">
      {shown.map(chip)}
      <CellPopover
        label="Languages"
        trigger={(p) => (
          <button type="button" className="cell-chip cell-chip-btn" aria-label={`${list.length} languages, hover to view`} {...p}>
            +{extra}
          </button>
        )}
      >
        {() => (
          <>
            <div className="cell-pop-head">LANGUAGES · {list.length}</div>
            <ul className="cell-pop-list">
              {list.map((l) => (
                <li key={l.code} className="cell-pop-row static">
                  <Globe size={14} />
                  <span className="cell-pop-name">{l.name ?? l.code}</span>
                  <span className="cell-pop-meta">{l.code}</span>
                </li>
              ))}
            </ul>
            {onAdd && (
              <div className="cell-pop-foot">
                <button type="button" className="cell-pop-action" onClick={onAdd}>
                  <Plus size={13} /> Add language
                </button>
              </div>
            )}
          </>
        )}
      </CellPopover>
    </div>
  );
}

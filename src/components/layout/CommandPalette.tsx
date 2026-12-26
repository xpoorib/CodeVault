import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  LayoutDashboard,
  PanelsTopLeft,
  Plus,
  Search,
  type LucideIcon,
} from 'lucide-react';
import type { Workspace } from '../../../shared/types';
import type { AppView } from '../../store/useAppStore';
import { cn } from '../../lib/utils';

interface CommandPaletteProps {
  open: boolean;
  workspaces: Workspace[];
  activeWorkspaceId?: string;
  onClose: () => void;
  onNavigate: (view: AppView) => void;
  onSelectWorkspace: (id: string) => void;
  onCreateWorkspace: () => void;
}

interface PaletteItem {
  id: string;
  label: string;
  description: string;
  group: 'Actions' | 'Workspaces';
  icon: LucideIcon;
  run: () => void;
}

export function CommandPalette({
  open,
  workspaces,
  activeWorkspaceId,
  onClose,
  onNavigate,
  onSelectWorkspace,
  onCreateWorkspace,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setSelectedIndex(0);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  }, [open]);

  const items = useMemo<PaletteItem[]>(() => {
    const normalizedQuery = query.trim().toLowerCase();
    const matches = (value: string) => value.toLowerCase().includes(normalizedQuery);
    const actions: PaletteItem[] = ([
      {
        id: 'dashboard',
        label: 'Go to overview',
        description: 'Workspace dashboard',
        group: 'Actions',
        icon: LayoutDashboard,
        run: () => { onNavigate('dashboard'); onClose(); },
      },
      {
        id: 'workspaces',
        label: 'Manage workspaces',
        description: 'Organize your workspaces',
        group: 'Actions',
        icon: PanelsTopLeft,
        run: () => { onNavigate('workspaces'); onClose(); },
      },
      {
        id: 'new-workspace',
        label: 'Create a workspace',
        description: 'Start a new local workspace',
        group: 'Actions',
        icon: Plus,
        run: () => { onClose(); onCreateWorkspace(); },
      },
    ] satisfies PaletteItem[]).filter((item) => matches(`${item.label} ${item.description}`));

    const workspaceItems: PaletteItem[] = workspaces
      .filter((workspace) => matches(`${workspace.name} ${workspace.description}`))
      .map((workspace) => ({
        id: workspace.id,
        label: workspace.name,
        description: workspace.id === activeWorkspaceId ? 'Active workspace' : workspace.description || 'Open workspace',
        group: 'Workspaces',
        icon: PanelsTopLeft,
        run: () => { onSelectWorkspace(workspace.id); onClose(); },
      }));

    return [...actions, ...workspaceItems];
  }, [activeWorkspaceId, onClose, onCreateWorkspace, onNavigate, onSelectWorkspace, query, workspaces]);

  useEffect(() => setSelectedIndex(0), [query]);

  if (!open) return null;

  const runItem = (item: PaletteItem | undefined) => item?.run();

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-vault-950/75 px-4 pt-[12vh] backdrop-blur-sm animate-fade-in"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="panel w-full max-w-xl overflow-hidden animate-slide-up"
      >
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4">
          <Search size={18} className="shrink-0 text-vault-400" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                if (items.length > 0) {
                  setSelectedIndex((index) => Math.min(index + 1, items.length - 1));
                }
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setSelectedIndex((index) => Math.max(index - 1, 0));
              } else if (event.key === 'Enter') {
                event.preventDefault();
                runItem(items[selectedIndex]);
              } else if (event.key === 'Escape') {
                onClose();
              }
            }}
            className="h-14 min-w-0 flex-1 bg-transparent text-sm text-vault-100 outline-none placeholder:text-vault-400"
            placeholder="Search workspaces and commands…"
            aria-label="Search commands and workspaces"
          />
          <kbd className="rounded border border-white/10 px-1.5 py-1 font-mono text-[9px] text-vault-400">ESC</kbd>
        </div>
        <div className="max-h-[360px] overflow-y-auto p-2" role="listbox" aria-label="Command results">
          {items.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-vault-400">No matching commands or workspaces.</div>
          ) : (
            (['Actions', 'Workspaces'] as const).map((group) => {
              const groupItems = items
                .map((item, index) => ({ item, index }))
                .filter(({ item }) => item.group === group);
              if (groupItems.length === 0) return null;
              return (
                <div key={group} className="mb-2 last:mb-0">
                  <div className="eyebrow px-3 pb-1.5 pt-2">{group}</div>
                  {groupItems.map(({ item, index }) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={`${item.group}-${item.id}`}
                        type="button"
                        role="option"
                        aria-selected={selectedIndex === index}
                        onMouseEnter={() => setSelectedIndex(index)}
                        onClick={() => runItem(item)}
                        className={cn(
                          'flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left transition',
                          selectedIndex === index ? 'bg-accent/[0.12] text-vault-100' : 'text-vault-300 hover:bg-white/[0.04]',
                        )}
                      >
                        <Icon size={17} className={selectedIndex === index ? 'text-accent' : 'text-vault-400'} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{item.label}</span>
                          <span className="mt-0.5 block truncate text-[11px] text-vault-400">{item.description}</span>
                        </span>
                        {selectedIndex === index && <ArrowRight size={14} className="text-accent" />}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>
        <div className="flex items-center gap-4 border-t border-white/[0.07] px-4 py-3 font-mono text-[10px] text-vault-400">
          <span>↑↓ navigate</span><span>↵ select</span><span>esc close</span>
        </div>
      </div>
    </div>
  );
}

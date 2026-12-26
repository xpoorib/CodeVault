import { useEffect, useState, type FormEvent } from 'react';
import type { Workspace } from '../../../shared/types';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

const colors = ['#929bff', '#6ee7b7', '#f0abfc', '#fbbf24', '#7dd3fc'];

interface WorkspaceDialogProps {
  open: boolean;
  workspace: Workspace | null;
  onClose: () => void;
}

export function WorkspaceDialog({ open, workspace, onClose }: WorkspaceDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(colors[0] ?? '#929bff');
  const [submitting, setSubmitting] = useState(false);
  const createWorkspace = useAppStore((state) => state.createWorkspace);
  const updateWorkspace = useAppStore((state) => state.updateWorkspace);
  const error = useAppStore((state) => state.error);
  const clearError = useAppStore((state) => state.clearError);

  useEffect(() => {
    if (!open) return;
    setName(workspace?.name ?? '');
    setDescription(workspace?.description ?? '');
    setColor(workspace?.color ?? colors[0] ?? '#929bff');
    clearError();
  }, [clearError, open, workspace]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      if (workspace) {
        await updateWorkspace({ id: workspace.id, name, description, color });
      } else {
        await createWorkspace({ name, description, color });
      }
      onClose();
    } catch {
      // The store exposes the error next to the form.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={workspace ? 'Edit workspace' : 'Create a workspace'}
      description={workspace ? 'Update how this workspace appears in CodeVault.' : 'A new home for your next set of projects.'}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-vault-300">Workspace name</span>
          <input
            className="field"
            value={name}
            onChange={(event) => { setName(event.target.value); if (error) clearError(); }}
            placeholder="e.g. Client work"
            maxLength={80}
            required
            aria-label="Workspace name"
          />
        </label>
        <label className="block">
          <span className="mb-2 block text-xs font-medium text-vault-300">Description <span className="font-normal text-vault-400">(optional)</span></span>
          <textarea
            className="field min-h-20 resize-none"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="What will you work on here?"
            maxLength={240}
            aria-label="Workspace description"
          />
        </label>
        <fieldset>
          <legend className="mb-2 text-xs font-medium text-vault-300">Workspace color</legend>
          <div className="flex gap-3">
            {colors.map((option) => (
              <button
                key={option}
                type="button"
                className={cn('h-7 w-7 rounded-full border-2 transition hover:scale-110', color === option ? 'border-white' : 'border-transparent')}
                style={{ backgroundColor: option }}
                onClick={() => setColor(option)}
                aria-label={`Use ${option} workspace color`}
                aria-pressed={color === option}
              />
            ))}
          </div>
        </fieldset>
        {error && <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-3 py-2.5 text-xs leading-5 text-red-300">{error}</p>}
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={submitting} disabled={!name.trim()}>{submitting ? 'Saving…' : workspace ? 'Save changes' : 'Create workspace'}</Button>
        </div>
      </form>
    </Modal>
  );
}

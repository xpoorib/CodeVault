import { useState } from 'react';
import type { Workspace } from '../../../shared/types';
import { useAppStore } from '../../store/useAppStore';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface DeleteWorkspaceDialogProps {
  workspace: Workspace | null;
  onClose: () => void;
}

export function DeleteWorkspaceDialog({ workspace, onClose }: DeleteWorkspaceDialogProps) {
  const [deleting, setDeleting] = useState(false);
  const deleteWorkspace = useAppStore((state) => state.deleteWorkspace);
  const error = useAppStore((state) => state.error);

  const handleDelete = async () => {
    if (!workspace || deleting) return;
    setDeleting(true);
    try {
      await deleteWorkspace(workspace.id);
      onClose();
    } catch {
      // The store exposes the error in the application shell.
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={workspace !== null}
      onClose={onClose}
      title="Delete workspace?"
      description={workspace ? `This removes “${workspace.name}” from CodeVault.` : undefined}
    >
      <p className="text-sm leading-6 text-vault-400">
        This only removes the workspace organization and its preferences. Your project files will not be moved or deleted.
      </p>
      {error && <p role="alert" className="mt-4 rounded-xl border border-red-400/20 bg-red-400/[0.07] px-3 py-2.5 text-xs leading-5 text-red-300">{error}</p>}
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={onClose}>Keep workspace</Button>
        <Button variant="danger" loading={deleting} onClick={handleDelete}>Delete workspace</Button>
      </div>
    </Modal>
  );
}

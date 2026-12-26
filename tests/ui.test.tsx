import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Workspace } from '../shared/types';
import { useAppStore } from '../src/store/useAppStore';
import { Onboarding } from '../src/components/onboarding/Onboarding';
import { CommandPalette } from '../src/components/layout/CommandPalette';

function workspace(id: string, name: string): Workspace {
  return {
    id,
    name,
    description: `${name} description`,
    color: '#929bff',
    position: 0,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
  };
}

describe('critical renderer interactions', () => {
  it('creates a real first workspace from onboarding', async () => {
    const user = userEvent.setup();
    const createWorkspace = vi.fn().mockResolvedValue(undefined);
    useAppStore.setState({ createWorkspace, error: null });
    render(<Onboarding />);

    await user.type(screen.getByLabelText('Workspace name'), 'Personal projects');
    await user.type(screen.getByLabelText('Workspace description'), 'Side projects');
    await user.click(screen.getByRole('button', { name: /create workspace/i }));

    expect(createWorkspace).toHaveBeenCalledWith({
      name: 'Personal projects',
      description: 'Side projects',
      color: '#929bff',
    });
  });

  it('filters commands and selects a persisted workspace', async () => {
    const user = userEvent.setup();
    const onSelectWorkspace = vi.fn();
    const onClose = vi.fn();
    render(
      <CommandPalette
        open
        workspaces={[workspace('7d4f1f52-2e8f-4f4f-a3f4-8f4f4f4f4f4f', 'Personal'), workspace('8d4f1f52-2e8f-4f4f-a3f4-8f4f4f4f4f4f', 'Client work')]}
        onClose={onClose}
        onNavigate={vi.fn()}
        onSelectWorkspace={onSelectWorkspace}
        onCreateWorkspace={vi.fn()}
      />,
    );

    const search = screen.getByLabelText('Search commands and workspaces');
    await user.type(search, 'Client');
    expect(screen.queryByRole('option', { name: /Personal description/ })).not.toBeInTheDocument();
    await user.click(screen.getByRole('option', { name: /Client work/ }));
    expect(onSelectWorkspace).toHaveBeenCalledWith('8d4f1f52-2e8f-4f4f-a3f4-8f4f4f4f4f4f');
    expect(onClose).toHaveBeenCalled();
  });
});

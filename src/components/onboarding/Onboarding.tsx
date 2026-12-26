import { useState, type FormEvent } from 'react';
import { ArrowRight, Database, ShieldCheck, Sparkles } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../lib/utils';
import { Brand } from '../ui/Brand';
import { Button } from '../ui/Button';

const colors = ['#929bff', '#6ee7b7', '#f0abfc', '#fbbf24', '#7dd3fc'];

export function Onboarding() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(colors[0] ?? '#929bff');
  const [submitting, setSubmitting] = useState(false);
  const createWorkspace = useAppStore((state) => state.createWorkspace);
  const error = useAppStore((state) => state.error);
  const clearError = useAppStore((state) => state.clearError);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim() || submitting) return;
    setSubmitting(true);
    try {
      await createWorkspace({ name, description, color });
    } catch {
      // The store exposes the error next to the form.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen bg-vault-950 lg:grid-cols-[1.08fr_0.92fr]">
      <section className="relative hidden overflow-hidden border-r border-white/[0.06] p-12 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <div className="absolute -left-32 top-1/3 h-96 w-96 rounded-full bg-accent/[0.07] blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-emerald-300/[0.04] blur-3xl" />
        <Brand className="relative" />
        <div className="relative max-w-lg">
          <div className="eyebrow mb-6 flex items-center gap-2 text-accent">
            <Sparkles size={13} /> A quieter place to build
          </div>
          <h1 className="text-5xl font-semibold leading-[1.08] tracking-[-0.055em] text-vault-100 xl:text-6xl">
            Every project.
            <br />
            <span className="text-accent-soft">One calm place.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-vault-400">
            CodeVault brings your development world together without getting in the way of your work.
          </p>
          <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-vault-300">
            <span className="flex items-center gap-2"><ShieldCheck size={15} className="text-accent" /> Local by default</span>
            <span className="flex items-center gap-2"><Database size={15} className="text-accent" /> SQLite powered</span>
          </div>
        </div>
        <p className="relative font-mono text-[10px] uppercase tracking-[0.18em] text-vault-400/70">
          Your code stays yours
        </p>
      </section>

      <section className="flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-md animate-slide-up">
          <Brand className="mb-12 lg:hidden" />
          <div className="eyebrow mb-3 text-accent">Welcome to CodeVault</div>
          <h2 className="text-3xl font-semibold tracking-[-0.04em] text-vault-100">Create your first workspace</h2>
          <p className="mt-3 text-sm leading-6 text-vault-400">
            Give your projects a home. You can add more workspaces and organize them later.
          </p>

          <form className="mt-9 space-y-5" onSubmit={handleSubmit}>
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-vault-300">Workspace name</span>
              <input
                autoFocus
                className="field"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                  if (error) clearError();
                }}
                placeholder="e.g. Personal projects"
                maxLength={80}
                required
                aria-label="Workspace name"
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-xs font-medium text-vault-300">
                Description <span className="font-normal text-vault-400">(optional)</span>
              </span>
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
                    className={cn(
                      'h-7 w-7 rounded-full border-2 transition hover:scale-110',
                      color === option ? 'border-white' : 'border-transparent',
                    )}
                    style={{ backgroundColor: option }}
                    onClick={() => setColor(option)}
                    aria-label={`Use ${option} workspace color`}
                    aria-pressed={color === option}
                  />
                ))}
              </div>
            </fieldset>
            {error && (
              <p role="alert" className="rounded-xl border border-red-400/20 bg-red-400/[0.07] px-3 py-2.5 text-xs leading-5 text-red-300">
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" loading={submitting} disabled={!name.trim()}>
              {submitting ? 'Creating workspace…' : 'Create workspace'}
              {!submitting && <ArrowRight size={16} />}
            </Button>
          </form>
          <p className="mt-6 text-center text-[11px] leading-5 text-vault-400">
            No account. No cloud. Just your machine.
          </p>
        </div>
      </section>
    </main>
  );
}

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { workspaceNameProblem } from '@adaptivebehaviour/desktop/src/workspace/names';

interface Props {
  /** The workspace location path the dialog starts with. */
  initialLocation: string;
  /** Shows the folder picker; resolves with the chosen location path, or `null` if the user cancels. */
  onChooseLocation(): Promise<string | null>;
  /** Creates the workspace; rejects with the reason it could not be created. */
  onCreate(name: string): Promise<void>;
  onCancel(): void;
}

/** Asks for the new workspace's name and location. The workspace path is the location plus the name. */
export function NewWorkspaceDialog({ initialLocation, onChooseLocation, onCreate, onCancel }: Props) {
  const [name, setName] = useState('');
  const [location, setLocation] = useState(initialLocation);
  const [failure, setFailure] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const problem = workspaceNameProblem(name);

  useEffect(() => input.current?.focus(), []);

  const chooseLocation = async () => {
    setBusy(true);
    try {
      const chosen = await onChooseLocation();
      if (chosen !== null) setLocation(chosen);
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (problem || busy) return;
    setBusy(true);
    try {
      await onCreate(name);
    } catch (error) {
      setFailure(error instanceof Error ? error.message : String(error));
      setBusy(false);
    }
  };

  return (
    <div className="overlay">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-workspace-title"
        onSubmit={(event) => void submit(event)}
        onKeyDown={(event) => event.key === 'Escape' && !busy && onCancel()}
        className="dialog w-[28rem]"
      >
        <h2 id="new-workspace-title" className="dialog-title">
          New workspace
        </h2>
        <div className="field">
          <label className="field-label" htmlFor="new-workspace-name">
            Name
          </label>
          <div className={name !== '' && problem !== null ? 'input is-error' : 'input'}>
            <input
              id="new-workspace-name"
              ref={input}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setFailure('');
              }}
              aria-invalid={name !== '' && problem !== null}
            />
          </div>
          <p className="field-hint is-error min-h-5" role="alert">
            {failure || (name !== '' && problem ? problem : '')}
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <button type="button" disabled={busy} onClick={() => void chooseLocation()} className="button button-secondary button-md">
            Location
          </button>
          <span className="min-w-0 flex-1 truncate" title={location} data-testid="workspace-location">
            {location}
          </span>
        </div>
        <div className="dialog-footer">
          <button type="button" disabled={busy} onClick={onCancel} className="button button-ghost button-md">
            Cancel
          </button>
          <button type="submit" disabled={problem !== null || busy} className="button button-primary button-md">
            Create
          </button>
        </div>
      </form>
    </div>
  );
}

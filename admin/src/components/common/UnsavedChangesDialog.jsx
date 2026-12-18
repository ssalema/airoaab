import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { ConfirmDialog } from './ConfirmDialog';

/**
 * Warns before leaving, reloading or closing with unsaved changes.
 * `keepOnSearch`: the form stays on screen when the address's search part changes (filters of a list).
 */
export function UnsavedChangesDialog({ when, keepOnSearch = false }) {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      when && (currentLocation.pathname !== nextLocation.pathname || (!keepOnSearch && currentLocation.search !== nextLocation.search)),
  );

  useEffect(() => {
    if (!when) return undefined;
    const warn = (e) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [when]);

  return (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      title="Discard unsaved changes?"
      message="You have unsaved changes. If you leave now, they will be lost."
      confirmLabel="Discard and leave"
      tone="warning"
      onConfirm={() => blocker.proceed?.()}
      onClose={() => blocker.reset?.()}
    />
  );
}

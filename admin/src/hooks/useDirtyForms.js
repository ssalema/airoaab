import { useCallback, useEffect, useState } from 'react';

/** Tracks unsaved forms, so the page shows one warning for all of them. Returns [anyDirty, onDirty]. */
export function useDirtyForms() {
  const [dirtyForms, setDirtyForms] = useState({});
  const onDirty = useCallback((name, dirty) => setDirtyForms((f) => (Boolean(f[name]) === dirty ? f : { ...f, [name]: dirty })), []);
  return [Object.values(dirtyForms).some(Boolean), onDirty];
}

/** Reports one form's state to useDirtyForms. */
export function useReportDirty(onDirty, name, dirty) {
  useEffect(() => {
    onDirty(name, dirty);
    return () => onDirty(name, false);
  }, [onDirty, name, dirty]);
}

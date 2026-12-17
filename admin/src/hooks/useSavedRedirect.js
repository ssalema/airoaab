import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';

/**
 * Leaves an editor after saving. `saved` turns off the unsaved-changes warning first, and the page
 * changes on the next render, so the warning never appears for work that was just saved.
 */
export function useSavedRedirect() {
  const navigate = useNavigate();
  const [target, setTarget] = useState(null);
  useEffect(() => {
    if (target) navigate(target, { replace: true });
  }, [target, navigate]);
  return { saved: target !== null, leaveTo: setTarget };
}

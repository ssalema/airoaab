import { useCallback, useEffect, useRef, useState } from 'react';

/** One save bar for several forms on a page. Each form joins with useSaveBarForm. */
export function useSaveBar() {
  // name -> { dirty, saving }
  const [forms, setForms] = useState({});
  // name -> { save, cancel }
  const actions = useRef({});
  const report = useCallback(
    (name, state) =>
      setForms((f) => {
        const old = f[name];
        if (!state) {
          if (!old) return f;
          const { [name]: _gone, ...rest } = f;
          return rest;
        }
        return old && old.dirty === state.dirty && old.saving === state.saving ? f : { ...f, [name]: state };
      }),
    [],
  );
  const entries = Object.entries(forms);
  const dirtyNames = entries.filter(([, f]) => f.dirty).map(([name]) => name);
  const run = (action) => Promise.all(dirtyNames.map((name) => actions.current[name]?.[action]?.()));
  return {
    report,
    actions,
    dirty: dirtyNames.length > 0,
    saving: entries.some(([, f]) => f.saving),
    save: () => run('save'),
    cancel: () => run('cancel'),
  };
}

/** Adds one form to a useSaveBar bar. `save` and `cancel` act on this form only. */
export function useSaveBarForm(bar, name, { dirty, saving, save, cancel }) {
  const { report, actions } = bar;
  useEffect(() => {
    actions.current[name] = { save, cancel };
  });
  useEffect(() => report(name, { dirty, saving }), [report, name, dirty, saving]);
  useEffect(
    () => () => {
      report(name, null);
      delete actions.current[name];
    },
    [report, actions, name],
  );
}

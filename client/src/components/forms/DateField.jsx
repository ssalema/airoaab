import { useEffect, useId, useRef, useState } from 'react';
import { useController } from 'react-hook-form';
import { dateInput } from '../../utils/date.js';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = [['M', 'Monday'], ['T', 'Tuesday'], ['W', 'Wednesday'], ['T', 'Thursday'], ['F', 'Friday'], ['S', 'Saturday'], ['S', 'Sunday']];
const PAST_YEARS = 30;
const FUTURE_YEARS = 10;

const pad = (n) => String(n).padStart(2, '0');
/** Values are "YYYY-MM-DD"; `m` counts from 0. */
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (key) => {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m: m - 1, d };
};
const fromDate = (date) => toKey(date.getFullYear(), date.getMonth(), date.getDate());
const addDays = (key, days) => {
  const { y, m, d } = parse(key);
  return fromDate(new Date(y, m, d + days));
};
const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();
/** Blank cells before the 1st, with Monday first. */
const leadingBlanks = (y, m) => (new Date(y, m, 1).getDay() + 6) % 7;
const shown = (key) => {
  const { y, m, d } = parse(key);
  return `${pad(d)}-${pad(m + 1)}-${y}`;
};
const spoken = (key) => {
  const { y, m, d } = parse(key);
  return `${d} ${MONTHS[m]} ${y}`;
};

/** Date input with a calendar. Works with react-hook-form: pass `control` and `name`. `min`/`max` are "YYYY-MM-DD". */
export function DateField({ label, required, hint, control, name, min, max }) {
  const id = useId();
  const { field, fieldState: { error } } = useController({ name, control });
  const today = dateInput();
  const value = field.value || '';
  const outOfRange = (key) => (min && key < min) || (max && key > max);
  const clamp = (key) => (min && key < min ? min : max && key > max ? max : key);

  const [open, setOpen] = useState(false);
  const [years, setYears] = useState(false);
  const [view, setView] = useState(() => parse(clamp(value || today)));
  const [focus, setFocus] = useState(() => clamp(value || today));
  const root = useRef(null);
  const input = useRef(null);

  const firstYear = min ? parse(min).y : parse(today).y - PAST_YEARS;
  const lastYear = max ? parse(max).y : parse(today).y + FUTURE_YEARS;

  const show = () => {
    const start = clamp(value || today);
    setView(parse(start));
    setFocus(start);
    setYears(false);
    setOpen(true);
  };
  const close = (refocus = true) => {
    setOpen(false);
    if (refocus) input.current?.focus();
  };
  const choose = (key) => {
    field.onChange(key);
    field.onBlur();
    close();
  };
  const moveFocus = (key) => {
    if (outOfRange(key)) return;
    setFocus(key);
    setView(parse(key));
  };
  const moveMonth = (step) => setView(({ y, m }) => parse(fromDate(new Date(y, m + step, 1))));

  // Close on a click outside.
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (e) => {
      if (!root.current?.contains(e.target)) close(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open]);

  // Keyboard focus follows the focused day.
  useEffect(() => {
    if (open && !years) root.current?.querySelector(`[data-day="${focus}"]`)?.focus();
  }, [open, years, focus]);

  // Show the chosen year in the middle of the list.
  useEffect(() => {
    if (!open || !years) return;
    const list = root.current?.querySelector('.date-picker__years');
    const current = list?.querySelector('.is-selected');
    if (current) list.scrollTop = current.offsetTop - list.clientHeight / 2 + current.offsetHeight / 2;
    current?.focus({ preventScroll: true });
  }, [open, years]);

  const onDayKey = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    if (step) {
      e.preventDefault();
      moveFocus(addDays(focus, step));
    } else if (e.key === 'PageUp' || e.key === 'PageDown') {
      e.preventDefault();
      const { y, m, d } = parse(focus);
      const month = new Date(y, m + (e.key === 'PageUp' ? -1 : 1), 1);
      moveFocus(clamp(toKey(month.getFullYear(), month.getMonth(), Math.min(d, daysIn(month.getFullYear(), month.getMonth())))));
    }
  };

  const { y, m } = view;
  const monthStart = toKey(y, m, 1);
  const monthEnd = toKey(y, m, daysIn(y, m));
  const prevDisabled = Boolean(min && addDays(monthStart, -1) < min);
  const nextDisabled = Boolean(max && addDays(monthEnd, 1) > max);
  const days = Array.from({ length: daysIn(y, m) }, (_, i) => toKey(y, m, i + 1));
  // One day of the visible month is reachable with Tab.
  const tabDay = [focus, value, today].find((key) => key >= monthStart && key <= monthEnd && !outOfRange(key)) ?? days.find((key) => !outOfRange(key));

  const pickYear = (year) => {
    const { d } = parse(focus);
    const key = clamp(toKey(year, m, Math.min(d, daysIn(year, m))));
    setView(parse(key));
    setFocus(key);
    setYears(false);
  };

  const describedBy = [error && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(' ') || undefined;

  return (
    <div className="mb-3 date-field" ref={root}>
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </label>
      <div className="date-field__control">
        <input
          id={id}
          name={field.name}
          ref={(el) => {
            input.current = el;
            field.ref(el);
          }}
          readOnly
          className={`form-control date-field__input${error ? ' is-invalid' : ''}`}
          value={value ? shown(value) : ''}
          placeholder="DD-MM-YYYY"
          aria-invalid={Boolean(error)}
          aria-required={required}
          aria-describedby={describedBy}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => (open ? close(false) : show())}
          onKeyDown={(e) => {
            if (['Enter', ' ', 'ArrowDown'].includes(e.key)) {
              e.preventDefault();
              show();
            } else if (e.key === 'Escape' && open) {
              close();
            }
          }}
        />
        <i className="far fa-calendar date-field__icon" aria-hidden="true"></i>

      {open && (
        <div
          className="date-picker"
          role="dialog"
          aria-label={`Choose ${label}`}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.stopPropagation();
              close();
            }
          }}
        >
          <div className="date-picker__head">
            <button type="button" className="date-picker__title" onClick={() => setYears(!years)} aria-label={years ? 'Choose a day' : `${MONTHS[m]} ${y}, choose a year`}>
              {MONTHS[m]} {y}
              <i className={`fas fa-caret-down date-picker__caret${years ? ' is-open' : ''}`} aria-hidden="true"></i>
            </button>
            {!years && (
              <div className="date-picker__nav">
                <button type="button" onClick={() => moveMonth(-1)} disabled={prevDisabled} aria-label="Previous month">
                  <i className="fas fa-chevron-left" aria-hidden="true"></i>
                </button>
                <button type="button" onClick={() => moveMonth(1)} disabled={nextDisabled} aria-label="Next month">
                  <i className="fas fa-chevron-right" aria-hidden="true"></i>
                </button>
              </div>
            )}
          </div>

          {years ? (
            <div className="date-picker__years">
              {Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i).map((year) => (
                <button key={year} type="button" className={year === y ? 'is-selected' : undefined} aria-pressed={year === y} onClick={() => pickYear(year)}>
                  {year}
                </button>
              ))}
            </div>
          ) : (
            <div className="date-picker__grid" onKeyDown={onDayKey}>
              {WEEKDAYS.map(([short, full], i) => (
                <abbr key={i} className="date-picker__weekday" title={full}>{short}</abbr>
              ))}
              {Array.from({ length: leadingBlanks(y, m) }, (_, i) => <span key={`blank${i}`} aria-hidden="true" />)}
              {days.map((key) => {
                const classes = ['date-picker__day', key === value && 'is-selected', key === today && 'is-today'].filter(Boolean).join(' ');
                return (
                  <button
                    key={key}
                    type="button"
                    data-day={key}
                    className={classes}
                    disabled={outOfRange(key)}
                    tabIndex={key === tabDay ? 0 : -1}
                    aria-pressed={key === value}
                    aria-current={key === today ? 'date' : undefined}
                    aria-label={spoken(key)}
                    onClick={() => choose(key)}
                    onFocus={() => setFocus(key)}
                  >
                    {parse(key).d}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
      </div>

      {error && <div id={`${id}-error`} className="invalid-feedback d-block">{error.message}</div>}
      {hint && <div id={`${id}-hint`} className="form-text">{hint}</div>}
    </div>
  );
}

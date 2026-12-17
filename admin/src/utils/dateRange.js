import { PERIODS } from '../config/constants';
import { appWall, now } from './appTime';

/** First and last day ("YYYY-MM-DD") of a period filter, as the API expects them. */
export function periodDays({ period, month, year, from, to }) {
  if (period === PERIODS.MONTHLY) {
    const first = appWall(`${month}-01`);
    const base = first.isValid() ? first : now();
    return { from: base.startOf('month').format('YYYY-MM-DD'), to: base.endOf('month').format('YYYY-MM-DD') };
  }
  if (period === PERIODS.YEARLY) return { from: `${year}-01-01`, to: `${year}-12-31` };
  if (period === PERIODS.CUSTOM) return { from, to };
  return {};
}

import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { imageUrl } from '../../utils/media';

/** Small picture in a table row, with an icon when there is none or it does not load. */
export function Thumb({ url, icon: Icon = ImageIcon }) {
  const [failed, setFailed] = useState(false);
  return (
    <span className="tw:grid tw:h-11 tw:w-14 tw:shrink-0 tw:place-items-center tw:overflow-hidden tw:rounded-md tw:bg-slate-100 tw:text-slate-400">
      {url && !failed ? (
        <img src={imageUrl(url, 56)} alt="" loading="lazy" onError={() => setFailed(true)} className="tw:h-full tw:w-full tw:object-cover" />
      ) : (
        <Icon size={20} strokeWidth={1.75} />
      )}
    </span>
  );
}

/** Picture, name and a line of detail: the first column of product, portfolio and blog lists. */
export function ThumbCell({ url, title, subtitle }) {
  return (
    <span className="tw:flex tw:min-w-0 tw:max-w-[420px] tw:items-center tw:gap-3">
      <Thumb url={url} />
      <span className="tw:min-w-0">
        <span className="tw:block tw:truncate tw:font-semibold tw:text-[#1873B3]">{title}</span>
        {subtitle && <span className="tw:block tw:truncate tw:text-xs tw:text-slate-500">{subtitle}</span>}
      </span>
    </span>
  );
}

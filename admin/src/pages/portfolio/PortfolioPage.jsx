import { BriefcaseBusiness } from 'lucide-react';
import { ROUTES } from '../../config/constants';
import { EMPTY_VALUE, formatDate } from '../../utils/format';
import { ContentList } from '../../components/content/ContentList';
import { ThumbCell } from '../../components/common/Thumb';

const SORTS = [
  { value: 'sortOrder', label: 'Website order', order: 'asc' },
  { value: 'title', label: 'Title', order: 'asc' },
  { value: 'createdAt', label: 'Newest first', order: 'desc' },
  { value: 'updatedAt', label: 'Recently changed', order: 'desc' },
];
const COLUMNS = [
  { key: 'title', label: 'Project', render: (p) => <ThumbCell url={p.image?.url} title={p.title} subtitle={p.description} /> },
  { key: 'categories', label: 'Categories', render: (p) => p.categories.join(', ') || EMPTY_VALUE },
  { key: 'updatedAt', label: 'Changed', render: (p) => formatDate(p.updatedAt), sx: { color: 'text.secondary', whiteSpace: 'nowrap' } },
];

export default function PortfolioPage() {
  return (
    <ContentList
      kind="portfolio"
      title="Portfolio"
      subtitle="Projects on the Portfolio page."
      noun="project"
      icon={BriefcaseBusiness}
      columns={COLUMNS}
      sorts={SORTS}
      searchPlaceholder="Search title or category"
      newTo={ROUTES.PORTFOLIO_NEW}
      itemTo={ROUTES.project}
    />
  );
}

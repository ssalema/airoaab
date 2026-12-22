import { Box, Chip } from '@mui/material';
import { Newspaper } from 'lucide-react';
import { ROUTES } from '../../config/constants';
import { EMPTY_VALUE, formatDate } from '../../utils/format';
import { ContentList } from '../../components/content/ContentList';
import { ThumbCell } from '../../components/common/Thumb';

const SORTS = [
  { value: 'publishedAt', label: 'Publish date', order: 'desc' },
  { value: 'createdAt', label: 'Newest first', order: 'desc' },
  { value: 'title', label: 'Title', order: 'asc' },
  { value: 'updatedAt', label: 'Recently updated', order: 'desc' },
];
const COLUMNS = [
  {
    key: 'title',
    label: 'Article',
    render: (p) => (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <ThumbCell url={p.image?.url} title={p.title} subtitle={p.description} />
        {p.isFeatured && <Chip size="small" label="Featured" color="secondary" variant="outlined" />}
      </Box>
    ),
  },
  { key: 'category', label: 'Category', render: (p) => p.category || EMPTY_VALUE },
  { key: 'publishedAt', label: 'Publish date', render: (p) => formatDate(p.publishedAt), sx: { color: 'text.secondary', whiteSpace: 'nowrap' } },
  { key: 'updatedAt', label: 'Last update', render: (p) => formatDate(p.updatedAt), sx: { color: 'text.secondary', whiteSpace: 'nowrap' } },
];

export default function BlogPage() {
  return (
    <ContentList
      kind="blog"
      title="Blog"
      subtitle="Articles on the Blog page."
      noun="article"
      icon={Newspaper}
      columns={COLUMNS}
      sorts={SORTS}
      searchPlaceholder="Search title, category or tag"
      newTo={ROUTES.BLOG_NEW}
      itemTo={ROUTES.post}
      editTo={ROUTES.postEdit}
    />
  );
}

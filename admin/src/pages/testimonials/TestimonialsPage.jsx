import { MessageSquareQuote } from 'lucide-react';
import { ROUTES } from '../../config/constants';
import { EMPTY_VALUE, formatDate } from '../../utils/format';
import { ContentList } from '../../components/content/ContentList';

const SORTS = [
  { value: 'sortOrder', label: 'Display order', order: 'asc' },
  { value: 'createdAt', label: 'Newest first', order: 'desc' },
  { value: 'name', label: 'Customer name', order: 'asc' },
  { value: 'updatedAt', label: 'Recently updated', order: 'desc' },
];
const clamp = { display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' };
const COLUMNS = [
  { key: 'name', label: 'Customer', render: (t) => t.name, sx: { fontWeight: 600, whiteSpace: 'nowrap' } },
  { key: 'role', label: 'Role', render: (t) => t.role || EMPTY_VALUE, sx: { color: 'text.secondary' } },
  { key: 'quote', label: 'Testimonial', render: (t) => <span style={clamp}>“{t.quote}”</span>, sx: { maxWidth: 420, fontStyle: 'italic' } },
  { key: 'sortOrder', label: 'Order', render: (t) => t.sortOrder, align: 'center' },
  { key: 'updatedAt', label: 'Last update', render: (t) => formatDate(t.updatedAt), sx: { color: 'text.secondary', whiteSpace: 'nowrap' } },
];

export default function TestimonialsPage() {
  return (
    <ContentList
      kind="testimonial"
      fields={{ name: 'name' }}
      withCategories={false}
      title="Testimonials"
      subtitle={'Customer quotes in "What Our Customers Say" on the home page.'}
      noun="testimonial"
      icon={MessageSquareQuote}
      columns={COLUMNS}
      sorts={SORTS}
      searchPlaceholder="Search name, role or text"
      newTo={ROUTES.TESTIMONIALS_NEW}
      itemTo={ROUTES.testimonial}
      editTo={ROUTES.testimonialEdit}
    />
  );
}

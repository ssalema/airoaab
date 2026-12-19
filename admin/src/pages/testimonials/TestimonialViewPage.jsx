import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { contentApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { ROUTES } from '../../config/constants';
import { formatDate } from '../../utils/format';
import { Facts, LongText } from '../../components/common/DetailParts';
import { ViewFrame, ViewLoader } from '../../components/common/ViewFrame';

const KIND = 'testimonial';
const remove = (id) => contentApi.remove(KIND, id);

export default function TestimonialViewPage() {
  const { id } = useParams();
  const query = useQuery({ queryKey: queryKeys.contentItem(KIND, id), queryFn: () => contentApi.get(KIND, id).then((r) => r.data) });

  return (
    <ViewLoader query={query} title="Testimonial" breadcrumbs={[{ label: 'Testimonials', to: ROUTES.TESTIMONIALS }, { label: 'Testimonial' }]} listTo={ROUTES.TESTIMONIALS} listName="Testimonials">
      {(item) => (
        <ViewFrame
          item={item}
          name={item.name}
          noun="testimonial"
          breadcrumbs={[{ label: 'Testimonials', to: ROUTES.TESTIMONIALS }, { label: item.name }]}
          listTo={ROUTES.TESTIMONIALS}
          editTo={ROUTES.testimonialEdit(item._id)}
          remove={remove}
          gone={queryKeys.contentItem(KIND, item._id)}
          deleteMessage={`The testimonial from "${item.name}" will be removed from the website for good.`}
          error={query.error}
          onRetry={query.refetch}
          main={
            <Facts
              title="Testimonial"
              columns={1}
              fields={[
                ['Testimonial', <LongText key="quote">“{item.quote}”</LongText>],
                ['Customer name', item.name],
                ['Role or company', item.role],
              ]}
            />
          }
          side={
            <Facts
              title="Website"
              columns={2}
              fields={[
                ['Display order', String(item.sortOrder ?? 0)],
                ['Added on', formatDate(item.createdAt)],
              ]}
            />
          }
        />
      )}
    </ViewLoader>
  );
}

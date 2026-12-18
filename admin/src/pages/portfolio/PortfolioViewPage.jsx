import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Box, Card, Chip } from '@mui/material';
import { contentApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { ROUTES } from '../../config/constants';
import { cardPadding } from '../../theme/theme';
import { formatDate } from '../../utils/format';
import { Facts, LongText } from '../../components/common/DetailParts';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ViewFrame, ViewLoader } from '../../components/common/ViewFrame';
import { ViewPictures } from '../../components/common/ViewPictures';

const KIND = 'portfolio';
const remove = (id) => contentApi.remove(KIND, id);

export default function PortfolioViewPage() {
  const { id } = useParams();
  const query = useQuery({ queryKey: queryKeys.contentItem(KIND, id), queryFn: () => contentApi.get(KIND, id).then((r) => r.data) });

  return (
    <ViewLoader query={query} title="Project" breadcrumbs={[{ label: 'Portfolio', to: ROUTES.PORTFOLIO }, { label: 'Project' }]} listTo={ROUTES.PORTFOLIO} listName="Portfolio">
      {(item) => (
        <ViewFrame
          item={item}
          name={item.title}
          noun="project"
          breadcrumbs={[{ label: 'Portfolio', to: ROUTES.PORTFOLIO }, { label: item.title }]}
          listTo={ROUTES.PORTFOLIO}
          editTo={ROUTES.projectEdit(item._id)}
          remove={remove}
          gone={queryKeys.contentItem(KIND, item._id)}
          deleteMessage={`"${item.title}" will be removed from the website for good.`}
          error={query.error}
          onRetry={query.refetch}
          main={
            <Facts
              title="Project details"
              columns={1}
              fields={[
                ['Title', item.title],
                ['Description', <LongText key="description">{item.description}</LongText>],
                ['Categories', item.categories?.length > 0 && (
                  <Box key="categories" component="span" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>
                    {item.categories.map((c) => <Chip key={c} size="small" label={c} variant="outlined" />)}
                  </Box>
                )],
              ]}
            />
          }
          side={
            <>
              <Card sx={{ p: cardPadding, display: 'grid', gap: 2 }}>
                <SectionHeader title="Image" sx={{ mb: 0 }} />
                <ViewPictures images={item.image?.url ? [item.image] : []} alt={item.imageAlt || item.title} aspectRatio="16 / 10" single />
              </Card>
              <Facts
                title="Website"
                columns={2}
                fields={[
                  ['Added on', formatDate(item.createdAt)],
                ]}
              />
            </>
          }
        />
      )}
    </ViewLoader>
  );
}

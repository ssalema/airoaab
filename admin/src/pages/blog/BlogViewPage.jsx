import { lazy, Suspense } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Box, Card, Chip, Skeleton, Typography } from '@mui/material';
import { contentApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { ROUTES } from '../../config/constants';
import { cardPadding } from '../../theme/theme';
import { formatDate } from '../../utils/format';
import { Facts, LongText } from '../../components/common/DetailParts';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ViewFrame, ViewLoader } from '../../components/common/ViewFrame';
import { ViewPictures } from '../../components/common/ViewPictures';

const ArticleView = lazy(() => import('./ArticleEditor').then((m) => ({ default: m.ArticleView })));

const KIND = 'blog';
const remove = (id) => contentApi.remove(KIND, id);

export default function BlogViewPage() {
  const { id } = useParams();
  const query = useQuery({ queryKey: queryKeys.contentItem(KIND, id), queryFn: () => contentApi.get(KIND, id).then((r) => r.data) });

  return (
    <ViewLoader query={query} title="Article" breadcrumbs={[{ label: 'Blog', to: ROUTES.BLOG }, { label: 'Article' }]} listTo={ROUTES.BLOG} listName="Blog">
      {(item) => (
        <ViewFrame
          item={item}
          name={item.title}
          noun="article"
          breadcrumbs={[{ label: 'Blog', to: ROUTES.BLOG }, { label: item.title }]}
          listTo={ROUTES.BLOG}
          editTo={ROUTES.postEdit(item._id)}
          remove={remove}
          gone={queryKeys.contentItem(KIND, item._id)}
          deleteMessage={`"${item.title}" will be removed from the website for good.`}
          error={query.error}
          onRetry={query.refetch}
          main={
            <>
              <Facts
                title="Article"
                columns={1}
                fields={[
                  ['Title', item.title],
                  ['Description', <LongText key="description">{item.description}</LongText>],
                ]}
              />
              <Card sx={{ p: cardPadding }}>
                <SectionHeader title="Article text" subtitle="The full article, shown on its own page." />
                {item.content ? (
                  <Suspense fallback={<Skeleton variant="rounded" height={240} />}>
                    <ArticleView value={item.content} />
                  </Suspense>
                ) : (
                  <Typography variant="body2" color="text.secondary">No article text added.</Typography>
                )}
              </Card>
            </>
          }
          side={
            <>
              <Facts
                title="Publishing"
                columns={2}
                fields={[
                  ['Publish date', formatDate(item.publishedAt)],
                  ['Featured', item.isFeatured ? 'Yes' : 'No'],
                  ['Added on', formatDate(item.createdAt)],
                ]}
              />
              <Card sx={{ p: cardPadding, display: 'grid', gap: 2 }}>
                <SectionHeader title="Image" sx={{ mb: 0 }} />
                <ViewPictures images={item.image?.url ? [item.image] : []} alt={item.imageAlt || item.title} aspectRatio="16 / 10" single />
              </Card>
              <Facts
                title="Category and tags"
                columns={1}
                fields={[
                  ['Category', item.category],
                  ['Tags', item.tags?.length > 0 && (
                    <Box key="tags" component="span" sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 0.5 }}>
                      {item.tags.map((t) => <Chip key={t} size="small" label={t} variant="outlined" />)}
                    </Box>
                  )],
                ]}
              />
            </>
          }
        />
      )}
    </ViewLoader>
  );
}

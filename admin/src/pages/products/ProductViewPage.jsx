import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Card, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import { productApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { cardPadding, radius } from '../../theme/theme';
import { formatDate } from '../../utils/format';
import { Facts, LongText } from '../../components/common/DetailParts';
import { SectionHeader } from '../../components/common/SectionHeader';
import { ViewFrame, ViewLoader } from '../../components/common/ViewFrame';
import { ViewPictures } from '../../components/common/ViewPictures';
import { WARRANTY_CATEGORY, periodText, useGeneralMonths } from './warranty';

function Specifications({ rows }) {
  return (
    <Card sx={{ p: cardPadding }}>
      <SectionHeader title="Specifications" subtitle="Shown as a table in the product details on the website." />
      {!rows.length ? (
        <Typography variant="body2" color="text.secondary">No specifications added.</Typography>
      ) : (
        <TableContainer sx={{ border: 1, borderColor: 'divider', borderRadius: radius.md }}>
          <Table size="small" aria-label="Specifications">
            <TableHead>
              <TableRow>
                <TableCell sx={{ width: '40%' }}>Name</TableCell>
                <TableCell>Value</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((row, i) => (
                <TableRow key={i} sx={{ '&:last-child td': { borderBottom: 0 } }}>
                  <TableCell sx={{ color: 'text.secondary', fontWeight: 500 }}>{row.label}</TableCell>
                  <TableCell sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{row.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Card>
  );
}

export default function ProductViewPage() {
  const { category, id } = useParams();
  const { name: categoryName } = CATEGORIES[category];
  const listTo = ROUTES.products(category);
  const hasWarranty = category === WARRANTY_CATEGORY;
  const generalMonths = useGeneralMonths(hasWarranty);
  const query = useQuery({ queryKey: queryKeys.product(id), queryFn: () => productApi.get(id).then((r) => r.data) });

  return (
    <ViewLoader query={query} title="Product" breadcrumbs={[{ label: categoryName, to: listTo }, { label: 'Product' }]} listTo={listTo} listName={categoryName}>
      {(product) => (
        <ViewFrame
          item={product}
          name={product.name}
          noun="product"
          breadcrumbs={[{ label: categoryName, to: listTo }, { label: product.name }]}
          listTo={listTo}
          editTo={ROUTES.productEdit(category, product._id)}
          remove={productApi.remove}
          gone={queryKeys.product(product._id)}
          deleteMessage={`"${product.name}" and its images will be removed from the website for good. Product registrations keep their details.`}
          error={query.error}
          onRetry={query.refetch}
          main={
            <>
              <Facts
                title="Product details"
                columns={2}
                fields={[
                  ['Product name', product.name],
                  ['Model number', product.modelNumber],
                  ['Description', <LongText key="description">{product.description}</LongText>, true],
                ]}
              />
              <Specifications rows={product.specifications ?? []} />
              {product.slug && (
                <Facts
                  title="Search engine"
                  columns={1}
                  fields={[
                    ['SEO title', product.seoTitle || 'Uses the product name'],
                    ['SEO description', product.seoDescription ? <LongText key="seo">{product.seoDescription}</LongText> : 'Uses the description'],
                  ]}
                />
              )}
            </>
          }
          side={
            <>
              <Card sx={{ p: cardPadding, display: 'grid', gap: 2 }}>
                <SectionHeader title="Images" sx={{ mb: 0 }} />
                <ViewPictures images={product.images ?? []} alt={product.name} />
              </Card>
              {hasWarranty && <Facts title="Warranty" columns={1} fields={[['Period', periodText(product.warrantyMonths, generalMonths)]]} />}
              <Facts
                title="Website"
                columns={2}
                fields={[
                  ['Added on', formatDate(product.createdAt)],
                  product.slug && ['Page address', `/blueaab/products/${product.slug}`, true],
                ]}
              />
            </>
          }
        />
      )}
    </ViewLoader>
  );
}

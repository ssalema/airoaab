import { useState } from 'react';
import { useParams } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@mui/material';
import { Package, Tags } from 'lucide-react';
import { productApi, subCategoryApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { EMPTY_VALUE, formatDate } from '../../utils/format';
import { ThumbCell } from '../../components/common/Thumb';
import { ItemList } from '../../components/content/ContentList';
import { SubCategoriesDialog } from './SubCategoriesDialog';

const SORTS = [
  { value: 'sortOrder', label: 'Website order', order: 'asc' },
  { value: 'name', label: 'Name', order: 'asc' },
  { value: 'modelNumber', label: 'Model number', order: 'asc' },
  { value: 'createdAt', label: 'Newest first', order: 'desc' },
  { value: 'updatedAt', label: 'Recently changed', order: 'desc' },
];
const FIELDS = { name: 'name', published: 'isActive' };
const PARAMS = { published: 'active', category: 'subCategory' };

export default function ProductsPage() {
  const { category } = useParams();
  const { name, subtitle, subCategories: hasSubCategories } = CATEGORIES[category];
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const { data: subCategories = [] } = useQuery({
    queryKey: queryKeys.subCategories(category),
    queryFn: () => subCategoryApi.list(category).then((r) => r.data),
    enabled: Boolean(hasSubCategories),
  });

  const source = {
    queryKey: (params) => queryKeys.products({ category, ...params }),
    list: (params) => productApi.list({ category, ...params }),
    setPublished: productApi.setActive,
    remove: productApi.remove,
  };
  const columns = [
    { key: 'name', label: 'Product', render: (p) => <ThumbCell url={p.images[0]?.url} title={p.name} subtitle={p.description} /> },
    { key: 'modelNumber', label: 'Model number', render: (p) => p.modelNumber || EMPTY_VALUE },
    hasSubCategories && { key: 'subCategory', label: 'Category', render: (p) => p.subCategory?.name ?? EMPTY_VALUE },
    { key: 'updatedAt', label: 'Changed', render: (p) => formatDate(p.updatedAt), sx: { color: 'text.secondary', whiteSpace: 'nowrap' } },
  ].filter(Boolean);

  return (
    <>
      <ItemList
        source={source}
        fields={FIELDS}
        params={PARAMS}
        title={name}
        subtitle={subtitle}
        noun="product"
        icon={Package}
        columns={columns}
        sorts={SORTS}
        searchPlaceholder="Search name or model number"
        newTo={ROUTES.productNew(category)}
        itemTo={(id) => ROUTES.product(category, id)}
        categories={hasSubCategories && subCategories.map((c) => ({ value: c._id, label: c.name }))}
        actions={hasSubCategories && <Button variant="outlined" startIcon={<Tags size={18} />} onClick={() => setCategoriesOpen(true)}>Categories</Button>}
        deleteMessage={(product) => `"${product}" and its pictures will be removed from the website for good. Product registrations keep their details.`}
      />
      {hasSubCategories && <SubCategoriesDialog open={categoriesOpen} slug={category} items={subCategories} onClose={() => setCategoriesOpen(false)} />}
    </>
  );
}

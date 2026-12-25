import { Link as RouterLink, useParams } from 'react-router';
import { Button } from '@mui/material';
import { Package, ShieldCheck } from 'lucide-react';
import { productApi } from '../../api/services';
import { queryKeys } from '../../api/queryKeys';
import { CATEGORIES, ROUTES } from '../../config/constants';
import { EMPTY_VALUE, formatDate } from '../../utils/format';
import { ThumbCell } from '../../components/common/Thumb';
import { ItemList } from '../../components/content/ContentList';
import { CategorySeoCard } from './CategorySeoCard';
import { WARRANTY_CATEGORY } from './warranty';

const SORTS = [
  { value: 'createdAt', label: 'Newest first', order: 'desc' },
  { value: 'name', label: 'Name', order: 'asc' },
  { value: 'modelNumber', label: 'Model number', order: 'asc' },
  { value: 'updatedAt', label: 'Recently updated', order: 'desc' },
];
const FIELDS = { name: 'name', published: 'isActive' };
const PARAMS = { published: 'active' };

export default function ProductsPage() {
  const { category } = useParams();
  const { name, subtitle } = CATEGORIES[category];

  const source = {
    queryKey: (params) => queryKeys.products({ category, ...params }),
    list: (params) => productApi.list({ category, ...params }),
    setPublished: productApi.setActive,
    remove: productApi.remove,
  };
  const columns = [
    { key: 'name', label: 'Product', render: (p) => <ThumbCell url={p.images[0]?.url} title={p.name} subtitle={p.description} /> },
    { key: 'modelNumber', label: 'Model number', render: (p) => p.modelNumber || EMPTY_VALUE },
    { key: 'updatedAt', label: 'Last update', render: (p) => formatDate(p.updatedAt), sx: { color: 'text.secondary', whiteSpace: 'nowrap' } },
  ];

  return (
    <ItemList
      source={source}
      fields={FIELDS}
      params={PARAMS}
      title={name}
      subtitle={subtitle}
      noun="product"
      icon={Package}
      actions={category === WARRANTY_CATEGORY && <Button component={RouterLink} to={ROUTES.WARRANTY} variant="outlined" startIcon={<ShieldCheck size={18} />}>Warranty</Button>}
      columns={columns}
      sorts={SORTS}
      searchPlaceholder="Search name or model number"
      newTo={ROUTES.productNew(category)}
      itemTo={(id) => ROUTES.product(category, id)}
      editTo={(id) => ROUTES.productEdit(category, id)}
      deleteMessage={(product) => `"${product}" and its images will be removed from the website for good. Product registrations keep their details.`}
    >
      <CategorySeoCard key={category} category={category} />
    </ItemList>
  );
}

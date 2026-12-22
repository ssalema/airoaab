import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BlogSidebar } from '../components/blog/BlogSidebar.jsx';
import { PostMeta } from '../components/blog/PostMeta.jsx';
import { LoadError } from '../components/common/LoadError.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { CtaSection } from '../components/sections/CtaSection.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { useBlogPosts, useBlogSidebar } from '../hooks/queries.js';
import { imageUrl } from '../lib/api.js';
import '../styles/pages/blog.css';

const PAGE_SIZE = 7;

function FeaturedPost({ post }) {
  return (
    <div className="surface media-card featured-post">
      <img src={imageUrl(post.image.url, 900)} className="media-card__image" alt={post.imageAlt || post.title} />
      <div className="media-card__body">
        <h3 className="media-card__title">
          <Link to={`/blog/${post.slug}`}>{post.title}</Link>
        </h3>
        <PostMeta post={post} />
        <p>{post.description}</p>
        <Link to={`/blog/${post.slug}`} className="btn btn-outline-primary">Read More <i className="fas fa-arrow-right ms-2" aria-hidden="true"></i></Link>
      </div>
    </div>
  );
}

function PostCard({ post }) {
  return (
    <div className="col-md-6">
      <div className="surface media-card">
        <img src={imageUrl(post.image.url, 700)} className="media-card__image" alt={post.imageAlt || post.title} loading="lazy" />
        <div className="media-card__body">
          <h3 className="media-card__title">
            <Link to={`/blog/${post.slug}`}>{post.title}</Link>
          </h3>
          <PostMeta post={post} />
          <p>{post.description}</p>
          <Link to={`/blog/${post.slug}`} className="btn btn-outline-primary">Read More <i className="fas fa-arrow-right ms-2" aria-hidden="true"></i></Link>
        </div>
      </div>
    </div>
  );
}

const Loading = () => (
  <div className="row g-4" aria-busy="true">
    {[1, 2, 3, 4].map((i) => (
      <div className="col-md-6" key={i}>
        <div className="surface media-card">
          <Skeleton height={220} />
          <div className="media-card__body">
            <Skeleton height={24} width="85%" />
            <Skeleton height={14} width="50%" className="my-3" />
            <Skeleton height={60} />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export default function BlogPage() {
  const [params, setParams] = useSearchParams();
  const top = useRef(null);
  const search = params.get('search') ?? '';
  const category = params.get('category') ?? '';
  const tag = params.get('tag') ?? '';
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);
  const filtered = Boolean(search || category || tag);

  const { data, isPending, isError, error, refetch } = useBlogPosts({ search: search || undefined, category: category || undefined, tag: tag || undefined, page, limit: PAGE_SIZE });
  const { data: sidebar } = useBlogSidebar();
  const featured = !filtered && page === 1 ? sidebar?.featured : null;
  const posts = (data?.data ?? []).filter((p) => filtered || p._id !== sidebar?.featured?._id);

  const changePage = (next) => {
    setParams((p) => {
      p.set('page', next);
      return p;
    }, { preventScrollReset: true });
    top.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <PageMain name="blog">
      <PageHero title="Airoaab Technologies Blog" text="Insights, Tips, and News in HVAC & Refrigeration." image="/img/pages/blog-hero.jpg" />
      <PageSection id="blog-content" tinted>
        <div className="row g-5">
          <div className="col-lg-8" ref={top}>
            <h2 className="section-title">{filtered ? 'Articles' : 'Latest Articles'}</h2>
            {filtered && (
              <p className="mb-4">
                Showing: <strong>{search ? `"${search}"` : category || tag}</strong>
                <Link to="/blog" className="ms-3">Show all articles</Link>
              </p>
            )}
            {featured && <FeaturedPost post={featured} />}
            {isPending ? <Loading /> : isError && !data ? <LoadError what="Articles" error={error} onRetry={refetch} /> : (
              <>
                <div className="row g-4">{posts.map((post) => <PostCard key={post._id} post={post} />)}</div>
                {!posts.length && !featured && <p className="lead text-muted">No articles found.</p>}
                <Pagination page={page} totalPages={data.meta.totalPages} onChange={changePage} />
              </>
            )}
          </div>
          <div className="col-lg-4">
            <BlogSidebar search={search} onSearch={(text) => setParams(text ? { search: text } : {}, { preventScrollReset: true })} />
          </div>
        </div>
      </PageSection>
      <CtaSection title="Have a Question about Your System?" text="Our team is happy to help with cooling, refrigeration and maintenance advice." label="Talk to an Expert" />
    </PageMain>
  );
}

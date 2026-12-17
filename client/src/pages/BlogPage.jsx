import { useRef } from 'react';
import { Link, useSearchParams } from 'react-router';
import { BlogSidebar } from '../components/blog/BlogSidebar.jsx';
import { PostMeta } from '../components/blog/PostMeta.jsx';
import { LoadError } from '../components/common/LoadError.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { useBlogPosts, useBlogSidebar } from '../hooks/queries.js';
import { imageUrl } from '../lib/api.js';
import '../styles/pages/blog.css';

const PAGE_SIZE = 7;

function FeaturedPost({ post }) {
  return (
    <div className="featured-post-card mb-5">
      <img src={imageUrl(post.image.url, 900)} className="post-thumbnail" alt={post.imageAlt || post.title} />
      <div className="card-body">
        <h3 className="card-title">
          <Link to={`/blog/${post.slug}`} className="text-decoration-none text-dark">{post.title}</Link>
        </h3>
        <PostMeta post={post} long />
        <p className="card-text">{post.excerpt}</p>
        <Link to={`/blog/${post.slug}`} className="btn btn-outline-primary">Read More <i className="fas fa-arrow-right ms-2"></i></Link>
      </div>
    </div>
  );
}

function PostCard({ post }) {
  return (
    <div className="col-md-6">
      <div className="blog-post-card">
        <img src={imageUrl(post.image.url, 700)} className="post-thumbnail" alt={post.imageAlt || post.title} loading="lazy" />
        <div className="card-body">
          <h5 className="card-title">
            <Link to={`/blog/${post.slug}`} className="text-decoration-none text-dark">{post.title}</Link>
          </h5>
          <PostMeta post={post} />
          <p className="card-text">{post.excerpt}</p>
          <Link to={`/blog/${post.slug}`} className="btn btn-sm btn-outline-success mt-auto">Read More <i className="fas fa-arrow-right ms-1"></i></Link>
        </div>
      </div>
    </div>
  );
}

const Loading = () => (
  <div className="row g-4" aria-busy="true">
    {[1, 2, 3, 4].map((i) => (
      <div className="col-md-6" key={i}>
        <div className="blog-post-card">
          <Skeleton height={220} />
          <div className="card-body">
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

  const { data, isPending, isError, refetch } = useBlogPosts({ search: search || undefined, category: category || undefined, tag: tag || undefined, page, limit: PAGE_SIZE });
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
      <section className="blog-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-3 fw-bold animate__animated animate__fadeInDown">Airoaab Technologies Blog</h1>
          <p className="lead mt-3 animate__animated animate__fadeInUp">Insights, Tips, and News in HVAC & Refrigeration.</p>
        </div>
      </section>
      <section id="blog-content" className="blog-section bg-light-gray">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-8" ref={top} style={{ scrollMarginTop: '110px' }}>
              <h2 className="section-title text-start mb-4">{filtered ? 'Articles' : 'Latest Articles'}</h2>
              {filtered && (
                <p className="mb-4">
                  Showing: <strong>{search ? `"${search}"` : category || tag}</strong>
                  <Link to="/blog" className="ms-3">Show all articles</Link>
                </p>
              )}
              {featured && <FeaturedPost post={featured} />}
              {isPending ? <Loading /> : isError && !data ? <LoadError what="Articles" onRetry={refetch} /> : (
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
        </div>
      </section>
      <section id="cta-blog" className="cta-section py-5 text-white text-center">
        <div className="container">
          <h2 className="display-4 fw-bold mb-3">Stay Informed with Airoaab!</h2>
          <p className="lead mb-4">Subscribe to our newsletter for the latest industry insights and company news.</p>
          <div className="row justify-content-center">
            <div className="col-md-6">
              <div className="input-group mb-3">
                <input type="email" className="form-control form-control-lg" placeholder="Enter your email address" aria-label="Email for newsletter" />
                <button className="btn btn-success btn-lg" type="button">Subscribe</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageMain>
  );
}

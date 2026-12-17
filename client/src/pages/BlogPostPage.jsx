import { Link, useNavigate, useParams } from 'react-router';
import { BlogSidebar } from '../components/blog/BlogSidebar.jsx';
import { PostMeta } from '../components/blog/PostMeta.jsx';
import { LoadError } from '../components/common/LoadError.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { SITE_NAME } from '../config/routes.js';
import { useBlogPost } from '../hooks/queries.js';
import { SITE_URL } from '../hooks/useSeo.js';
import { imageUrl } from '../lib/api.js';
import NotFoundPage from './NotFoundPage.jsx';
import '../styles/pages/blog.css';

/** Search and link-preview details of one article. */
function articleSeo(post) {
  const image = new URL(imageUrl(post.image.url, 1200), window.location.origin).href;
  const description = post.excerpt.length > 155 ? `${post.excerpt.slice(0, 152).replace(/\s+\S*$/, '')}…` : post.excerpt;
  return {
    title: `${post.title} | ${SITE_NAME}`,
    description,
    image,
    type: 'article',
    schema: {
      '@type': 'BlogPosting',
      headline: post.title,
      description,
      image,
      datePublished: post.publishedAt,
      dateModified: post.updatedAt,
      keywords: post.tags.join(', '),
      mainEntityOfPage: `${SITE_URL}/blog/${post.slug}`,
      author: { '@id': `${SITE_URL}/#business` },
      publisher: { '@id': `${SITE_URL}/#business` },
    },
  };
}

function Article({ post }) {
  return (
    <article className="sidebar">
      <img src={imageUrl(post.image.url, 1200)} alt={post.imageAlt || post.title} className="img-fluid rounded w-100 mb-4" style={{ maxHeight: 440, objectFit: 'cover' }} />
      <PostMeta post={post} long />
      <p className="lead mt-3">{post.excerpt}</p>
      {/* The server only stores a safe list of tags for this content. */}
      {post.content && <div className="article-body" dangerouslySetInnerHTML={{ __html: post.content }} />}
      <Link to="/blog" className="btn btn-outline-primary mt-4">
        <i className="fas fa-arrow-left me-2"></i> All Articles
      </Link>
    </article>
  );
}

export default function BlogPostPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { data: post, isPending, error, refetch } = useBlogPost(slug);

  if (error?.status === 404 || error?.status === 400) return <NotFoundPage />;
  return (
    <PageMain name="blog" seo={post && articleSeo(post)}>
      <section className="blog-hero-banner text-center d-flex align-items-center justify-content-center">
        <div className="container">
          <h1 className="display-5 fw-bold">{post?.title ?? 'Airoaab Technologies Blog'}</h1>
        </div>
      </section>
      <section className="blog-section bg-light-gray">
        <div className="container">
          <div className="row g-5">
            <div className="col-lg-8">
              {post ? <Article post={post} /> : isPending ? (
                <div className="sidebar" aria-busy="true">
                  <Skeleton height={360} />
                  <Skeleton height={18} width="40%" className="my-4" />
                  <Skeleton height={160} />
                </div>
              ) : <LoadError what="This article" onRetry={refetch} />}
            </div>
            <div className="col-lg-4">
              <BlogSidebar onSearch={(text) => navigate(text ? `/blog?${new URLSearchParams({ search: text })}` : '/blog')} />
            </div>
          </div>
        </div>
      </section>
    </PageMain>
  );
}

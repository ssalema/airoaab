import { Link, useNavigate, useParams } from 'react-router';
import { BlogSidebar } from '../components/blog/BlogSidebar.jsx';
import { PostMeta } from '../components/blog/PostMeta.jsx';
import { LoadError } from '../components/common/LoadError.jsx';
import { Skeleton } from '../components/common/Skeleton.jsx';
import { PageMain } from '../components/layout/PageMain.jsx';
import { PageHero } from '../components/sections/PageHero.jsx';
import { PageSection } from '../components/sections/PageSection.jsx';
import { SITE_NAME } from '../config/routes.js';
import { useBlogPost } from '../hooks/queries.js';
import { SITE_URL } from '../hooks/useSeo.js';
import { imageUrl } from '../lib/api.js';
import NotFoundPage from './NotFoundPage.jsx';
import '../styles/pages/blog.css';

function articleSeo(post) {
  const image = new URL(imageUrl(post.image.url, 1200), window.location.origin).href;
  const description = post.description.length > 155 ? `${post.description.slice(0, 152).replace(/\s+\S*$/, '')}…` : post.description;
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
    <article className="surface surface--padded">
      <img src={imageUrl(post.image.url, 1200)} alt={post.imageAlt || post.title} className="article-image" />
      <PostMeta post={post} />
      <p className="lead">{post.description}</p>
      {/* Safe: the server removes unsafe HTML. */}
      {post.content && <div className="article-body" dangerouslySetInnerHTML={{ __html: post.content }} />}
      <Link to="/blog" className="btn btn-outline-primary mt-4">
        <i className="fas fa-arrow-left me-2" aria-hidden="true"></i> All Articles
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
      <PageHero title={post?.title ?? 'Airoaab Technologies Blog'} image="/img/pages/blog-hero.jpg" compact />
      <PageSection tinted>
        <div className="row g-5">
          <div className="col-lg-8">
            {post ? <Article post={post} /> : isPending ? (
              <div className="surface surface--padded" aria-busy="true">
                <Skeleton height={360} />
                <Skeleton height={18} width="40%" className="my-4" />
                <Skeleton height={160} />
              </div>
            ) : <LoadError what="This article" error={error} onRetry={refetch} />}
          </div>
          <div className="col-lg-4">
            <BlogSidebar onSearch={(text) => navigate(text ? `/blog?${new URLSearchParams({ search: text })}` : '/blog')} />
          </div>
        </div>
      </PageSection>
    </PageMain>
  );
}

import { formatDate } from '../../utils/date.js';

export function PostMeta({ post }) {
  return (
    <div className="post-meta">
      <span>
        <i className="fas fa-calendar-alt" aria-hidden="true"></i> {formatDate(post.publishedAt)}
      </span>
      {post.tags.length > 0 && (
        <span>
          <i className="fas fa-tags" aria-hidden="true"></i> {post.tags.join(', ')}
        </span>
      )}
    </div>
  );
}

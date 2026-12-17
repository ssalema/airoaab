const format = (date, month) => new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Kolkata', year: 'numeric', month, day: month === 'long' ? 'numeric' : '2-digit' }).format(new Date(date));

export function PostMeta({ post, long = false }) {
  return (
    <div className="post-meta">
      <span className={long ? 'me-3' : 'me-2'}>
        <i className="fas fa-calendar-alt"></i> {format(post.publishedAt, long ? 'long' : 'short')}
      </span>{' '}
      {post.tags.length > 0 && (
        <span>
          <i className="fas fa-tags"></i> {post.tags.join(', ')}
        </span>
      )}
    </div>
  );
}

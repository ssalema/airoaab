import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { useBlogSidebar } from '../../hooks/queries.js';

const to = (key, value) => `/blog?${new URLSearchParams({ [key]: value })}`;

export function BlogSidebar({ search = '', onSearch }) {
  const { data } = useBlogSidebar();
  const [text, setText] = useState(search);
  useEffect(() => setText(search), [search]);

  return (
    <div className="sidebar surface surface--padded">
      <h2>Search Blog</h2>
      <form
        className="input-group"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          onSearch(text.trim());
        }}
      >
        <input type="text" className="form-control" placeholder="Search articles..." aria-label="Search articles" maxLength={100} value={text} onChange={(e) => setText(e.target.value)} />
        <button className="btn btn-primary" type="submit" aria-label="Search">
          <i className="fas fa-search" aria-hidden="true"></i>
        </button>
      </form>

      {data?.categories.length > 0 && (
        <>
          <h2>Categories</h2>
          <ul>
            {data.categories.map(({ name, count }) => (
              <li key={name}>
                <Link to={to('category', name)}>
                  <i className="fas fa-chevron-right" aria-hidden="true"></i> <span>{name} ({count})</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {data?.recent.length > 0 && (
        <>
          <h2>Recent Posts</h2>
          <ul>
            {data.recent.map(({ slug, title }) => (
              <li key={slug}>
                <Link to={`/blog/${slug}`}>
                  <i className="fas fa-file-alt" aria-hidden="true"></i> <span>{title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {data?.tags.length > 0 && (
        <>
          <h2>Tags</h2>
          <div className="d-flex flex-wrap gap-2">
            {data.tags.map((tag) => (
              <Link key={tag} to={to('tag', tag)} className="btn btn-outline-secondary btn-sm">
                {tag}
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

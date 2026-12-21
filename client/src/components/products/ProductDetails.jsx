import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { Link } from 'react-router';
import { A11y, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { imageUrl } from '../../lib/api.js';

/**
 * Pictures, details and buttons of a product, in its details window and on its own page.
 * `actions` ({ to, title, icon }) are shown next to "Enquire Now". `showName`: false when the page heading already shows it.
 */
export function ProductDetails({ product: p, actions = [], showName = true }) {
  return (
    <div className="row g-4">
      {p.images.length > 0 && (
        <div className="col-md-6">
          <Swiper modules={[A11y, Navigation, Pagination]} navigation={p.images.length > 1} pagination={{ clickable: true }} className="product-gallery">
            {p.images.map((image, i) => (
              <SwiperSlide key={image.url}>
                <img src={imageUrl(image.url, 900)} alt={`${p.name}${i ? ` ${i + 1}` : ''}`} />
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      )}
      <div className={p.images.length ? 'col-md-6' : 'col-12'}>
        {showName && <h2 className="fs-3 pe-5 mb-2">{p.name}</h2>}
        {p.modelNumber && <p className="text-muted mb-3">Model: {p.modelNumber}</p>}
        {p.description && <p className="tw:whitespace-pre-line">{p.description}</p>}
        {p.specifications.length > 0 && (
          <>
            <h3 className="fs-5 mt-4 mb-3">Specifications</h3>
            <table className="table table-sm">
              <tbody>
                {p.specifications.map(({ label, value }) => (
                  <tr key={label}>
                    <th scope="row" className="fw-semibold tw:w-2/5">
                      {label}
                    </th>
                    <td>{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
        <div className="product-actions">
          <Link to="/contact" className="btn btn-primary">
            <i className="fas fa-paper-plane" aria-hidden="true"></i>
            Enquire Now
          </Link>
          {actions.map(({ to, title, icon }) => (
            <Link key={to} to={to} className="btn btn-outline-primary">
              {icon && <i className={`fas ${icon}`} aria-hidden="true"></i>}
              {title}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

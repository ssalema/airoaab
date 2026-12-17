import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { useRef } from 'react';
import { Link } from 'react-router';
import { A11y, Navigation, Pagination } from 'swiper/modules';
import { Swiper, SwiperSlide } from 'swiper/react';
import { imageUrl } from '../../lib/api.js';
import { Modal } from '../common/Modal.jsx';

export function ProductModal({ product, onClose }) {
  // Keeps the last product on screen while the window fades out.
  const last = useRef(product);
  if (product) last.current = product;
  const p = last.current;

  return (
    <Modal open={Boolean(product)} onClose={onClose} label={p?.name}>
      {p && (
        <div className="row g-4">
          {p.images.length > 0 && (
            <div className="col-md-6">
              <Swiper modules={[A11y, Navigation, Pagination]} navigation={p.images.length > 1} pagination={{ clickable: true }} className="product-gallery">
                {p.images.map((image, i) => (
                  <SwiperSlide key={image.url}>
                    <img src={imageUrl(image.url, 900)} alt={`${p.imageAlt || p.name}${i ? ` ${i + 1}` : ''}`} />
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          )}
          <div className={p.images.length ? 'col-md-6' : 'col-12'}>
            <h3 className="fw-bold pe-5 mb-2">{p.name}</h3>
            {p.modelNumber && <p className="text-muted mb-3">Model: {p.modelNumber}</p>}
            {p.description && <p className="tw:whitespace-pre-line">{p.description}</p>}
            {p.specifications.length > 0 && (
              <>
                <h5 className="fw-bold mt-4 mb-3">Specifications</h5>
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
            <Link to="/contact" className="btn btn-primary mt-2">
              Enquire Now
            </Link>
          </div>
        </div>
      )}
    </Modal>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetPublicPagesQuery } from "../../feature/api/publicDataApiSlice";

export default function PublicHome() {
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading } = useGetPublicPagesQuery({
    page: currentPage,
    per_page: 9,
  });

  const pages = data?.data ?? [];
  const meta = data?.meta;

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="text-muted mt-3 mb-0">
          Loading pages...
        </p>
      </div>
    );
  }

  if (!pages.length) {
    return (
      <div className="text-center py-5">
        <h4>No pages published yet.</h4>
        <p className="text-muted">
          Check back later for new content.
        </p>
      </div>
    );
  }

  return (
    <div>
      {/* Page header */}
      <div className="mb-5">
        <h1 className="fw-bold mb-2">
          Latest Pages
        </h1>

        <p className="text-muted mb-0">
          Browse our latest published content.
        </p>
      </div>

      {/* Pages */}
      <div className="row g-4">
        {pages.map((page) => (
          <div className="col-sm-6 col-lg-4" key={page.id}>
            <div className="card h-100 border-0 shadow-sm">
              {page.cover_image && (
                <img
                  src={page.cover_image}
                  className="card-img-top"
                  alt={page.title}
                  style={{
                    height: "200px",
                    objectFit: "cover",
                  }}
                />
              )}

              <div className="card-body d-flex flex-column p-4">
                {page.menu && (
                  <span className="badge bg-light text-dark align-self-start mb-3">
                    {page.menu.name}
                  </span>
                )}

                <h5 className="card-title fw-semibold">
                  {page.title}
                </h5>

                <Link
                  to={`/pages/${page.slug}`}
                  className="btn btn-outline-primary mt-auto"
                >
                  Read More
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination */}
      {meta && meta.last_page > 1 && (
        <div className="d-flex justify-content-center align-items-center gap-3 mt-5">
          <button
            className="btn btn-outline-secondary"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Previous
          </button>

          <span className="text-muted">
            Page {meta.current_page} of {meta.last_page}
          </span>

          <button
            className="btn btn-outline-secondary"
            disabled={currentPage >= meta.last_page}
            onClick={() => setCurrentPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
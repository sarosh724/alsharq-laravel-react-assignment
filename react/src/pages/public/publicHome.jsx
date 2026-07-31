import { useState } from "react";
import { Link } from "react-router-dom";
import { useGetPublicPagesQuery } from "../../feature/api/publicDataApiSlice";

export default function PublicHome() {
  const [currentPage, setCurrentPage] = useState(1);
  const { data, isLoading } = useGetPublicPagesQuery({ page: currentPage, per_page: 9 });

  const pages = data?.data ?? [];
  const meta = data?.meta;

  if (isLoading) {
    return <p className="text-center text-muted py-5">Loading pages...</p>;
  }

  if (!pages.length) {
    return <p className="text-center text-muted py-5">No pages published yet.</p>;
  }

  return (
    <>
      <h1 className="mb-4">Latest Pages</h1>
      <div className="row g-4">
        {pages.map((page) => (
          <div className="col-md-4" key={page.id}>
            <div className="card h-100 shadow-sm">
              {page.cover_image && (
                <img
                  src={page.cover_image}
                  className="card-img-top"
                  alt={page.title}
                  style={{ height: "180px", objectFit: "cover" }}
                />
              )}
              <div className="card-body d-flex flex-column">
                <h5 className="card-title">{page.title}</h5>
                {page.menu && (
                  <span className="badge bg-light text-dark mb-2 align-self-start">
                    {page.menu.name}
                  </span>
                )}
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

      {meta && meta.last_page > 1 && (
        <div className="d-flex justify-content-center gap-2 mt-5">
          <button
            className="btn btn-outline-secondary"
            disabled={currentPage <= 1}
            onClick={() => setCurrentPage((p) => p - 1)}
          >
            Previous
          </button>
          <span className="align-self-center">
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
    </>
  );
}
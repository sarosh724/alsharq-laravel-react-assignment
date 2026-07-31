import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  useGetPublicMenusQuery,
  useGetPublicPagesQuery,
} from "../../feature/api/publicDataApiSlice";

// find a menu (including nested children) by slug
function findMenuBySlug(nodes, slug) {
  for (const node of nodes) {
    if (node.slug === slug) return node;
    const found = findMenuBySlug(node.children ?? [], slug);
    if (found) return found;
  }
  return null;
}

export default function PublicMenuPages() {
  const { slug } = useParams();
  const [currentPage, setCurrentPage] = useState(1);

  const { data: menusData } = useGetPublicMenusQuery();
  const menu = findMenuBySlug(menusData?.data ?? [], slug);

  const { data: pagesData, isLoading } = useGetPublicPagesQuery(
    { menu_id: menu?.id, page: currentPage, per_page: 9 },
    { skip: !menu }
  );

  const pages = pagesData?.data ?? [];
  const meta = pagesData?.meta;

  if (!menu) {
    return <p className="text-center text-muted py-5">Menu not found.</p>;
  }

  return (
    <>
      <h1 className="mb-4">{menu.name}</h1>

      {isLoading && <p className="text-muted">Loading pages...</p>}

      {!isLoading && !pages.length && (
        <p className="text-muted">No pages published under this menu yet.</p>
      )}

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
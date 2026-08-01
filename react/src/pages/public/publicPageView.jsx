import { Link, useParams } from "react-router-dom";
import { useGetPublicPageBySlugQuery } from "../../feature/api/publicDataApiSlice";

export default function PublicPageView() {
  const { slug } = useParams();

  const {
    data,
    isLoading,
    isError,
  } = useGetPublicPageBySlugQuery(slug);

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <div
          className="spinner-border text-primary"
          role="status"
        >
          <span className="visually-hidden">
            Loading...
          </span>
        </div>

        <p className="text-muted mt-3">
          Loading page...
        </p>
      </div>
    );
  }

  if (isError || !data?.data) {
    return (
      <div className="text-center py-5">
        <h4>Page not found</h4>

        <p className="text-muted">
          This page may be unpublished, not yet due,
          or doesn't exist.
        </p>

        <Link
          to="/"
          className="btn btn-primary mt-3"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const page = data.data;

  return (
    <article className="mx-auto" style={{ maxWidth: "900px" }}>
      {/* Back to menu */}
      {page.menu && (
        <div className="mb-4">
          <Link
            to={`/menu/${page.menu.slug}`}
            className="text-decoration-none text-muted"
          >
            &larr; {page.menu.name}
          </Link>
        </div>
      )}

      {/* Article header */}
      <header className="mb-4">
        <h1 className="display-5 fw-bold mb-3">
          {page.title}
        </h1>

        {page.publish_date && (
          <p className="text-muted mb-0">
            Published on{" "}
            {new Date(
              page.publish_date
            ).toLocaleDateString()}
          </p>
        )}
      </header>

      {/* Cover image */}
      {page.cover_image && (
        <div className="mb-5">
          <img
            src={page.cover_image}
            alt={page.title}
            className="img-fluid rounded shadow-sm w-100"
            style={{
              maxHeight: "500px",
              objectFit: "cover",
            }}
          />
        </div>
      )}

      {/* Article body */}
      <div
        className="page-body bg-white rounded shadow-sm p-4 p-md-5"
        dangerouslySetInnerHTML={{
          __html: page.body,
        }}
      />
    </article>
  );
}
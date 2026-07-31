import { Link, useParams } from "react-router-dom";
import { useGetPublicPageBySlugQuery } from "../../feature/api/publicDataApiSlice";

export default function PublicPageView() {
  const { slug } = useParams();
  const { data, isLoading, isError } = useGetPublicPageBySlugQuery(slug);

  if (isLoading) {
    return <p className="text-center text-muted py-5">Loading page...</p>;
  }

  if (isError || !data?.data) {
    return (
      <div className="text-center py-5">
        <h4>Page not found</h4>
        <p className="text-muted">
          This page may be unpublished, not yet due, or doesn't exist.
        </p>
        <Link to="/" className="btn btn-primary mt-3">
          Back to Home
        </Link>
      </div>
    );
  }

  const page = data.data;

  return (
    <article className="mx-auto" style={{ maxWidth: "800px" }}>
      {page.menu && (
        <Link to={`/menu/${page.menu.slug}`} className="text-decoration-none text-muted small">
          &larr; {page.menu.name}
        </Link>
      )}

      <h1 className="mt-2 mb-3">{page.title}</h1>

      {page.publish_date && (
        <p className="text-muted small mb-4">
          Published on {new Date(page.publish_date).toLocaleDateString()}
        </p>
      )}

      {page.cover_image && (
        <img
          src={page.cover_image}
          alt={page.title}
          className="img-fluid rounded mb-4"
          style={{ width: "100%", maxHeight: "400px", objectFit: "cover" }}
        />
      )}

      {/* CKEditor output is trusted HTML from our own admin panel */}
      <div
        className="page-body"
        dangerouslySetInnerHTML={{ __html: page.body }}
      />
    </article>
  );
}
import { Outlet, Link } from "react-router-dom";
import { useGetPublicMenusQuery } from "../../feature/api/publicDataApiSlice";

function renderMenuLinks(nodes) {
  return nodes.map((node) => (
    <li className="nav-item dropdown" key={node.id}>
      {node.children?.length > 0 ? (
        <>
          <a
            className="nav-link dropdown-toggle"
            href="#"
            role="button"
            data-bs-toggle="dropdown"
            aria-expanded="false"
          >
            {node.name}
          </a>
          <ul className="dropdown-menu">
            {node.children.map((child) => (
              <li key={child.id}>
                <Link className="dropdown-item" to={`/menu/${child.slug}`}>
                  {child.name}
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <Link className="nav-link" to={`/menu/${node.slug}`}>
          {node.name}
        </Link>
      )}
    </li>
  ));
}

export default function PublicLayout() {
  const { data: menusData } = useGetPublicMenusQuery();
  const menus = menusData?.data ?? [];

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-light bg-white border-bottom sticky-top">
        <div className="container">
          <Link className="navbar-brand fw-bold" to="/">
            Our CMS
          </Link>
          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#publicNav"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="publicNav">
            <ul className="navbar-nav ms-auto">{renderMenuLinks(menus)}</ul>
          </div>
        </div>
      </nav>

      <main className="container py-5">
        <Outlet />
      </main>

      <footer className="border-top py-4 text-center text-muted small">
        &copy; {new Date().getFullYear()} Our CMS. All rights reserved.
      </footer>
    </>
  );
}
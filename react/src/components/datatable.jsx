import { useMemo, useRef, useState } from "react"; // Added useState for sort state
import PropTypes from "prop-types";
import { Link } from "react-router-dom";
import parse from "html-react-parser";
import Fancybox from "./custom/use_fancy_box";

export const Table = (props) => {
  const {
    headCells,
    data,
    onDeleteHandler,
    onEditHandler,
    customActions = [],
  } = props;

  // State for sorting
  const [sortConfig, setSortConfig] = useState({
    key: null,
    direction: null, // 'asc', 'desc', or null
  });

  const hasActions = useMemo(
    () => Boolean(onDeleteHandler || onEditHandler || customActions.length > 0),
    [onEditHandler, onDeleteHandler, customActions]
  );

  // Function to handle sort click
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key) {
      if (sortConfig.direction === "asc") {
        direction = "desc";
      } else if (sortConfig.direction === "desc") {
        direction = null; // Reset sorting
      }
    }
    setSortConfig({ key, direction });
  };

  // Sort data based on sortConfig
  const sortedData = useMemo(() => {
    if (!sortConfig.key || !sortConfig.direction) {
      return data;
    }

    const sorted = [...data].sort((a, b) => {
      const valueA = a[sortConfig.key];
      const valueB = b[sortConfig.key];

      // Handle different data types
      if (typeof valueA === "string" && typeof valueB === "string") {
        return sortConfig.direction === "asc"
          ? valueA.localeCompare(valueB)
          : valueB.localeCompare(valueA);
      } else {
        return sortConfig.direction === "asc"
          ? valueA - valueB
          : valueB - valueA;
      }
    });

    return sorted;
  }, [data, sortConfig]);

  const filteredHeadCells = useMemo(
    () => headCells.filter(h => !h.display || h.display()),
    [headCells]
  );

  const tableHeader = useMemo(
    () =>
      filteredHeadCells.map((h) => (
        <th
          key={h.key}
          width={h.width}
          align={h.align ?? "left"}
          onClick={(e) =>
            h.sortable === false ? e.preventDefault() : handleSort(h.key)
          }
          onTouchStart={(e) => {
            if (h.sortable) {
              e.preventDefault();
              handleSort(h.key);
            }
          }}
          style={{ cursor: "pointer", userSelect: "none" }}
        >
          <h6 className="fs-4 fw-semibold mb-0 d-flex align-items-center">
            {h.label}
            {/* Sort indicator */}
            {sortConfig.key === h.key && sortConfig.direction && (
              <span className="ms-2">
                {sortConfig.direction === "asc" ? "↑" : "↓"}
              </span>
            )}
          </h6>
        </th>
      )),
    [filteredHeadCells, sortConfig]
  );

  const renderRows = useMemo(
    () =>
      sortedData?.map((d) => (
        <tr key={d.id}>
          {filteredHeadCells.map((h) => (
            <td key={h.id} width={h.width} align={h.align}>
              {h.linkTo && !h.fancyBox && (
                <a
                  href="javascript:void(0)"
                  className="link-primary link-offset-2 text-decoration-underline link-underline-opacity-25 link-underline-opacity-100-hover"
                >
                  <Link
                    to={
                      typeof h.linkTo === "function" ? h.linkTo(d).to : h.linkTo
                    }
                    state={
                      typeof h.linkTo === "function"
                        ? h.linkTo(d).state
                        : undefined
                    }
                    rel="noreferrer"
                    target={h.linkTo(d).newTab === true ? "_blank" : "_self"}

                    // style={{
                    //   color: "var(--bs-primary)",
                    //   textDecoration: "underline",
                    //   textDecorationStyle: "solid",
                    //   textDecorationColor: "var(--bs-primary)",
                    // }}
                  >
                    {d[h?.key] && parse(String(d[h?.key]))}
                  </Link>
                </a>
              )}
              {h.fancyBox && d[h.src] && (
                <a
                  href={d[h.src] ? d[h.src] : ""}
                  data-fancybox={`gallery-${ d[h.src]}`}
                  // data-caption={d[h.key] ? d[h.key] : ""}
                  className="link-primary link-offset-2 text-decoration-underline link-underline-opacity-25 link-underline-opacity-100-hover"
                >
                  {parse(String(h.dataText ? h.dataText : d[h.key]))}
                </a>
              )}

              {h.image && d[h.key] && (
                <span>
                  <img
                    src={d[h.key] ? d[h.key] : ""}
                    alt=""
                    className="img-fluid rounded-circle"
                    width="60"
                    height="60"
                  />
                </span>
              )}
              {h?.key_id === "status" ||
              h?.key_id === "stock_status" ||
              h?.key_id === "quotation_status" ||
              h?.key_id === "order_status" ||
              h?.key_id === "payment_status" ||
              h?.key_id === "transfer_status"
                ? d[h?.key_id] && (
                    <span
                      type="button"
                      className={`badge text-uppercase ${
                        d[h?.color] ? "" : ""
                      }`}
                      style={{ backgroundColor: d[h?.color] }}
                    >
                      {d[h?.key]}
                    </span>
                    // status change dropdown start (not completed)
                    // <div className="btn-group">
                    //   <span
                    //   type="button"
                    //   className={`dropdown-toggle badge text-uppercase ${
                    //     d[h?.color] ? "" : ""
                    //   }`}
                    //   style={{ backgroundColor: d[h?.color] }}
                    //   id="dropdownMenuButton"
                    //   data-bs-toggle="dropdown"
                    //   aria-expanded="false"
                    // >
                    //   {d[h?.key]}
                    // </span>
                    //   <ul
                    //     className="dropdown-menu"
                    //     aria-labelledby="dropdownMenuButton"
                    //   >
                    //     <li>
                    //       <a
                    //         className="dropdown-item"
                    //         href="javascript:void(0)"
                    //       >
                    //         Action
                    //       </a>
                    //     </li>
                    //     <li>
                    //       <a
                    //         className="dropdown-item"
                    //         href="javascript:void(0)"
                    //       >
                    //         Another action
                    //       </a>
                    //     </li>
                    //     <li>
                    //       <a
                    //         className="dropdown-item"
                    //         href="javascript:void(0)"
                    //       >
                    //         Something else here
                    //       </a>
                    //     </li>
                    //   </ul>
                    // </div>
                    // status change dropdown end
                  )
                : !h?.linkTo &&
                  !h?.key_id &&
                  !h?.openModal &&
                  !h?.image && (
                    <p className="mb-0 fw-semibold text-wrap">
                      {d[h?.key] === null ? "NIL" : parse(String(d[h?.key]))}
                    </p>
                  )}
              {h?.openModal && d[h?.key] && (
                <a
                  href="javascript:void(0)"
                  className="link-primary link-offset-2 text-decoration-underline link-underline-opacity-25 link-underline-opacity-100-hover"
                  onClick={() => {
                    if (typeof h.openModal === "function") {
                      const { modal } = h.openModal(d);
                      modal();
                    } else {
                      h.openModal();
                    }
                  }}
                >
                  {d[h?.key] === null ? "NIL" : parse(String(d[h?.key]))}
                </a>
              )}
            </td>
          ))}
          {hasActions && (
            <td>
              <div className="dropdown dropstart">
                <a
                  className="text-muted"
                  id="dropdownMenuButton"
                  data-bs-toggle="dropdown"
                  aria-expanded="false"
                >
                  <i className="ti ti-dots-vertical fs-6"></i>
                </a>
                <ul
                  className="dropdown-menu"
                  aria-labelledby="dropdownMenuButton"
                >
                  {onEditHandler && (
                    <li>
                      <button
                        className="dropdown-item d-flex align-items-center gap-3"
                        onClick={() => onEditHandler(d)}
                      >
                        <i className="fs-4 ti ti-edit"></i>Edit
                      </button>
                    </li>
                  )}
                  {customActions.map(
                    (action, index) =>
                      action.display(d) && (
                        <li key={index}>
                          <button
                            className="dropdown-item d-flex align-items-center gap-3"
                            onClick={() => action.handler(d)}
                          >
                            <i className={`fs-4 ${action.icon}`}></i>
                            {action.label}
                          </button>
                        </li>
                      )
                  )}
                  {onDeleteHandler && (
                    <li>
                      <button
                        className="dropdown-item d-flex align-items-center gap-3"
                        onClick={() => onDeleteHandler(d.id)}
                      >
                        <i className="fs-4 ti ti-trash"></i>Delete
                      </button>
                    </li>
                  )}
                </ul>
              </div>
            </td>
          )}
        </tr>
      )),
    [
      sortedData,
      hasActions,
      filteredHeadCells,
      onDeleteHandler,
      onEditHandler,
      customActions,
    ]
  );

  // start horizontal scroll

  const sliderRef = useRef(null);
  const [isDown, setIsDown] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e) => {
    setIsDown(true);
    setStartX(e.pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDown(false);
  };

  const handleMouseUp = () => {
    setIsDown(false);
  };

  const handleMouseMove = (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 1; // drag speed
    sliderRef.current.scrollLeft = scrollLeft - walk;
  };

  // Touch Events
  const handleTouchStart = (e) => {
    setIsDown(true);
    setStartX(e.touches[0].pageX - sliderRef.current.offsetLeft);
    setScrollLeft(sliderRef.current.scrollLeft);
  };

  const handleTouchEnd = () => {
    setIsDown(false);
  };

  const handleTouchMove = (e) => {
    if (!isDown) return;
    const x = e.touches[0].pageX - sliderRef.current.offsetLeft;
    const walk = (x - startX) * 1;
    sliderRef.current.scrollLeft = scrollLeft - walk;
  };

  // end horizontal scroll

  return (
    <Fancybox options={{ infinite: false }}>
      <div
        ref={sliderRef}
        className="table-responsive cursor-grab table-container"
        onMouseDown={handleMouseDown}
        onMouseLeave={handleMouseLeave}
        onMouseUp={handleMouseUp}
        onMouseMove={handleMouseMove}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchMove={handleTouchMove}
      >
        {/* style={{
          cursor: isDown ? "grabbing" : "grab", maxHeight: "500px", overflowY: "auto"
        }} */}
        <table className="table table-striped table-bordered display text-nowrap">
          <thead className="text-dark fs-4 ">
            <tr>
              {tableHeader}
              {hasActions && <th>Action</th>}
            </tr>
          </thead>
          {renderRows.length === 0 ? (
            <tbody>
              <tr>
                <td
                  colSpan={tableHeader.length + 1}
                  style={{ textAlign: "center", fontWeight: "600" }}
                >
                  No data found!
                </td>
              </tr>
            </tbody>
          ) : (
            <tbody>{renderRows}</tbody>
          )}
        </table>
      </div>
    </Fancybox>
  );
};

// Define prop types for the Table component
Table.propTypes = {
  headCells: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      width: PropTypes.string,
      align: PropTypes.oneOf(["left", "right", "center"]),
      linkTo: PropTypes.func,
      newTab: PropTypes.bool,
      color: PropTypes.string,
    })
  ).isRequired,
  data: PropTypes.arrayOf(PropTypes.any).isRequired,
  onDeleteHandler: PropTypes.func,
  onEditHandler: PropTypes.func,
  customActions: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      icon: PropTypes.string.isRequired,
      handler: PropTypes.func.isRequired,
      display: PropTypes.func,
    })
  ),
};

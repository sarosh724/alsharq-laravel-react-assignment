import { useState, useCallback, useRef } from "react";

/**
 * Wraps an RTK lazy query hook to support infinite scroll pagination.
 *
 * @param {Function} useLazyQuery   - RTK lazy query hook (e.g. useLazyListAllProductQuery)
 * @param {Function} mapData        - fn(apiResponse) => array of { value, label, ...rest }
 * @param {Object}   extraParams    - any fixed extra params to always send (e.g. { status: 1 })
 */
export function useInfiniteRtkQuery(useLazyQuery, mapData, extraParams = {}) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  // prevents double-initializing (e.g. menu opens/closes rapidly)
  const initializedRef = useRef(false);
  const [trigger] = useLazyQuery();

  /**
   * Core fetch — loads a specific page and appends to accumulated items.
   * Page 1 always resets the list (fresh open).
   */
  const fetchPage = useCallback(
    async (pageNum) => {
      if (isFetching) return;
      setIsFetching(true);
      try {
        const result = await trigger({
          page: pageNum,
          ...extraParams,
        }).unwrap();

        const newItems = mapData(result);

        setItems((prev) => (pageNum === 1 ? newItems : [...prev, ...newItems]));

        // --- Determine hasMore ---
        // Case A: API returns page metadata (like your main product list)
        const pageInfo = result?.data?.page;
        if (pageInfo) {
          const totalLoaded = pageNum * pageInfo.page_size;
          setHasMore(totalLoaded < pageInfo.total_count);
        } else {
          // Case B: flat list with no page meta — use returned count vs page size
          // Adjust PAGE_SIZE to match your API's default page size
          const PAGE_SIZE = 20;
          setHasMore(newItems.length >= PAGE_SIZE);
        }

        setPage(pageNum + 1);
      } catch (error) {
        console.error("[useInfiniteRtkQuery] fetch error:", error);
      } finally {
        setIsFetching(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isFetching, trigger],
  );

  /** Call on first menu open — only fires the API once per mount lifecycle */
  const initialize = useCallback(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;
    fetchPage(1);
  }, [fetchPage]);

  /** Call when scrolled to bottom — guards against concurrent fetches */
  const loadMore = useCallback(() => {
    if (!hasMore || isFetching) return;
    fetchPage(page);
  }, [hasMore, isFetching, page, fetchPage]);

  /** Call when you need a full reset (e.g. Clear button) */
  const reset = useCallback(() => {
    initializedRef.current = false;
    setItems([]);
    setPage(1);
    setHasMore(true);
    setIsFetching(false);
  }, []);

  return { items, hasMore, isFetching, initialize, loadMore, reset };
}

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api from "../api/client";
import ProductCard from "../components/ProductCard";
import { Loader, EmptyState, ErrorState } from "../components/Feedback";

export default function Catalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState(null);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");

  const activeCategory = searchParams.get("category") || "";
  const sort = searchParams.get("sort") || "new";
  const page = Number(searchParams.get("page") || 1);
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";

  useEffect(() => {
    api.get("/categories").then((res) => setCategories(res.data.items));
  }, []);

  useEffect(() => {
    let alive = true;
    setProducts(null);
    setError(null);
    const params = {
      sort,
      page,
      limit: 12,
    };
    if (activeCategory) params.category = activeCategory;
    if (searchParams.get("search")) params.search = searchParams.get("search");
    if (minPrice) params.minPrice = minPrice;
    if (maxPrice) params.maxPrice = maxPrice;

    api
      .get("/products", { params })
      .then((res) => {
        if (!alive) return;
        setProducts(res.data.items);
        setTotalPages(res.data.totalPages);
      })
      .catch((err) => alive && setError(err));

    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, sort, page, minPrice, maxPrice, searchParams.get("search")]);

  function updateParams(patch) {
    const next = new URLSearchParams(searchParams);
    Object.entries(patch).forEach(([key, value]) => {
      if (value === "" || value === null || value === undefined) next.delete(key);
      else next.set(key, value);
    });
    if (!("page" in patch)) next.delete("page");
    setSearchParams(next);
  }

  function submitSearch(e) {
    e.preventDefault();
    updateParams({ search: searchInput || null });
  }

  const title = useMemo(() => (activeCategory ? activeCategory : "Каталог"), [activeCategory]);

  return (
    <div className="container catalog-layout">
      <aside className="catalog-sidebar">
        <h3 style={{ marginBottom: 14 }}>Категории</h3>
        <div className="filters-bar" style={{ flexDirection: "column", alignItems: "stretch" }}>
          <button
            className={"pill" + (!activeCategory ? " pill--active" : "")}
            onClick={() => updateParams({ category: null })}
            style={{ textAlign: "left" }}
          >
            Все категории
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              className={"pill" + (activeCategory === c.name ? " pill--active" : "")}
              onClick={() => updateParams({ category: c.name })}
              style={{ textAlign: "left" }}
            >
              {c.name}
            </button>
          ))}
        </div>

        <h3 style={{ margin: "22px 0 14px" }}>Цена, ₽</h3>
        <div className="price-range">
          <input
            type="number"
            placeholder="от"
            defaultValue={minPrice}
            onBlur={(e) => updateParams({ minPrice: e.target.value })}
          />
          <span>—</span>
          <input
            type="number"
            placeholder="до"
            defaultValue={maxPrice}
            onBlur={(e) => updateParams({ maxPrice: e.target.value })}
          />
        </div>
      </aside>

      <div>
        <div className="section-heading">
          <h2>{title}</h2>
        </div>

        <div className="filters-bar">
          <form onSubmit={submitSearch} style={{ flex: 1, display: "flex", gap: 10 }}>
            <input
              className="filters-bar__search"
              placeholder="Искать товары…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </form>
          <select
            className="filters-bar__sort"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
          >
            <option value="new">Сначала новые</option>
            <option value="price_asc">Сначала дешевле</option>
            <option value="price_desc">Сначала дороже</option>
          </select>
        </div>

        {error && <ErrorState message="Не удалось загрузить товары." />}
        {!error && products === null && <Loader label="Ищем товары…" />}
        {!error && products && products.length === 0 && (
          <EmptyState title="Товары не найдены" subtitle="Попробуйте изменить фильтры или сбросить цену." />
        )}
        {!error && products && products.length > 0 && (
          <>
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
            {totalPages > 1 && (
              <div className="filters-bar" style={{ justifyContent: "center", marginTop: 30 }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    className={"pill" + (p === page ? " pill--active" : "")}
                    onClick={() => updateParams({ page: p })}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

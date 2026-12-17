
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  Heart,
  ShoppingBag,
  ArrowUpDown,
  X,
  LoaderCircle,
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import { fetchProducts } from "../services/products";

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [category, setCategory] = useState(
    searchParams.get("category") || "All"
  );

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mithi-wishlist") || "[]");
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mithi-cart") || "[]");
    } catch {
      return [];
    }
  });

  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (active) {
          setProducts(data);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Shop products error:", err);

        if (active) {
          setError("Unable to load products. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const selected = searchParams.get("category");

    if (selected) {
      setCategory(selected);
    }
  }, [searchParams]);

  const categories = [
    "All",
    "Sarees",
    "Suits",
    "Lehengas",
    "Kurtis",
    "Other",
  ];

  const getCategory = (product) =>
    String(
      product.category ||
      product.category_name ||
      product.type ||
      ""
    ).toLowerCase();

  const getImage = (product) => {
    const images = product.images;

    return (
      product.image ||
      product.image_url ||
      (Array.isArray(images)
        ? typeof images[0] === "string"
          ? images[0]
          : images[0]?.image_url || images[0]?.url
        : "") ||
      ""
    );
  };

  const getName = (product) =>
    product.name || product.title || "Mithi Collection";

  const getPrice = (product) =>
    Number(product.price ?? product.selling_price ?? product.sale_price ?? 0);

  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (category !== "All") {
      const categoryMap = {
        Sarees: ["saree", "sari"],
        Suits: ["suit", "salwar"],
        Lehengas: ["lehenga"],
        Kurtis: ["kurti"],
        Other: [],
      };

      if (category === "Other") {
        result = result.filter((product) => {
          const value = getCategory(product);

          return ![
            "saree",
            "sari",
            "suit",
            "salwar",
            "lehenga",
            "kurti",
          ].some((item) => value.includes(item));
        });
      } else {
        result = result.filter((product) =>
          (categoryMap[category] || []).some((item) =>
            getCategory(product).includes(item)
          )
        );
      }
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((product) => {
        const name = getName(product).toLowerCase();
        const productCategory = getCategory(product);

        return (
          name.includes(query) ||
          productCategory.includes(query)
        );
      });
    }

    if (sort === "low") {
      result.sort((a, b) => getPrice(a) - getPrice(b));
    } else if (sort === "high") {
      result.sort((a, b) => getPrice(b) - getPrice(a));
    } else if (sort === "name") {
      result.sort((a, b) =>
        getName(a).localeCompare(getName(b))
      );
    } else {
      result.sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      );
    }

    return result;
  }, [products, category, search, sort]);

  const showMessage = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2200);
  };

  const toggleWishlist = (product) => {
    const exists = wishlist.some(
      (item) => String(item.id) === String(product.id)
    );

    const updated = exists
      ? wishlist.filter(
          (item) => String(item.id) !== String(product.id)
        )
      : [...wishlist, product];

    try {
      localStorage.setItem("mithi-wishlist", JSON.stringify(updated));
      setWishlist(updated);

      showMessage(
        exists ? "Removed from wishlist" : "Added to wishlist"
      );
    } catch {
      showMessage("Unable to update wishlist.");
    }
  };

  const addToCart = (product) => {
    try {
      const updated = [...cart];

      const existing = updated.find(
        (item) => String(item.id) === String(product.id)
      );

      if (existing) {
        existing.quantity = (existing.quantity || 0) + 1;
      } else {
        updated.push({ ...product, quantity: 1 });
      }

      localStorage.setItem("mithi-cart", JSON.stringify(updated));
      setCart(updated);

      window.dispatchEvent(new Event("mithi-cart-updated"));

      showMessage("Product added to your bag!");
    } catch {
      showMessage("Unable to update your bag.");
    }
  };

  const changeCategory = (value) => {
    setCategory(value);

    if (value === "All") {
      setSearchParams({});
    } else {
      setSearchParams({ category: value });
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap');

        .mithi-shop {
          --wine: #541927;
          --wine-dark: #421322;
          --gold: #b18a55;
          --cream: #faf7f1;
          color: #302522;
          background: #fffdf9;
          font-family: 'DM Sans', sans-serif;
          min-height: 100vh;
        }

        .mithi-shop * {
          box-sizing: border-box;
        }

        .mithi-shop .shop-container {
          width: min(1300px, calc(100% - 50px));
          margin: auto;
        }

        .mithi-shop .shop-hero {
          background: #f5eee7;
          padding: 75px 20px;
          text-align: center;
        }

        .mithi-shop .shop-eyebrow {
          color: var(--gold);
          font-size: 10px;
          letter-spacing: 3px;
          font-weight: 700;
          text-transform: uppercase;
        }

        .mithi-shop .shop-hero h1 {
          font: 500 clamp(38px, 5vw, 60px) 'Playfair Display', serif;
          color: var(--wine-dark);
          margin: 15px 0;
        }

        .mithi-shop .shop-hero p {
          color: #81736d;
          font-size: 13px;
          line-height: 1.9;
          max-width: 560px;
          margin: auto;
        }

        .mithi-shop .shop-main {
          padding: 65px 0 100px;
        }

        .mithi-shop .shop-toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          flex-wrap: wrap;
          margin-bottom: 35px;
        }

        .mithi-shop .shop-search {
          display: flex;
          align-items: center;
          gap: 10px;
          background: white;
          border: 1px solid #e5d9ce;
          padding: 13px 16px;
          flex: 1;
          max-width: 430px;
        }

        .mithi-shop .shop-search input {
          border: 0;
          outline: none;
          width: 100%;
          color: #541927;
          font-size: 12px;
          background: transparent;
        }

        .mithi-shop .shop-sort {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #796b65;
          font-size: 11px;
        }

        .mithi-shop .shop-sort select {
          border: 1px solid #e5d9ce;
          background: white;
          padding: 12px;
          outline: none;
          color: #541927;
          font-size: 11px;
        }

        .mithi-shop .shop-categories {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 10px;
          margin-bottom: 40px;
        }

        .mithi-shop .shop-category {
          padding: 11px 22px;
          border: 1px solid #dfd2c2;
          background: transparent;
          color: #65404a;
          cursor: pointer;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          transition: .2s;
        }

        .mithi-shop .shop-category.active,
        .mithi-shop .shop-category:hover {
          background: var(--wine);
          color: white;
          border-color: var(--wine);
        }

        .mithi-shop .shop-count {
          color: #92847c;
          font-size: 11px;
          margin-bottom: 20px;
        }

        .mithi-shop .shop-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 26px 19px;
        }

        .mithi-shop .shop-card {
          background: white;
          min-width: 0;
          position: relative;
        }

        .mithi-shop .shop-image {
          height: 340px;
          background: #f0e9e2;
          position: relative;
          overflow: hidden;
        }

        .mithi-shop .shop-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .6s ease;
        }

        .mithi-shop .shop-card:hover .shop-image img {
          transform: scale(1.05);
        }

        .mithi-shop .shop-wishlist {
          position: absolute;
          top: 13px;
          right: 13px;
          width: 38px;
          height: 38px;
          border: 0;
          background: white;
          color: var(--wine);
          border-radius: 50%;
          display: grid;
          place-items: center;
          cursor: pointer;
          z-index: 2;
        }

        .mithi-shop .shop-info {
          padding: 16px 3px;
        }

        .mithi-shop .shop-info h3 {
          font: 500 18px 'Playfair Display', serif;
          color: var(--wine-dark);
          margin: 0 0 9px;
        }

        .mithi-shop .shop-info p {
          font-size: 10px;
          color: #98877f;
          margin: 0 0 9px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .mithi-shop .shop-price {
          font-size: 14px;
          font-weight: 600;
          color: #8a5b43;
        }

        .mithi-shop .shop-actions {
          display: flex;
          gap: 8px;
          margin-top: 13px;
        }

        .mithi-shop .shop-view,
        .mithi-shop .shop-add {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 39px;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: .8px;
          text-transform: uppercase;
          cursor: pointer;
        }

        .mithi-shop .shop-view {
          flex: 1;
          border: 1px solid var(--wine);
          color: var(--wine);
          background: transparent;
        }

        .mithi-shop .shop-add {
          width: 42px;
          border: 1px solid var(--wine);
          color: white;
          background: var(--wine);
        }

        .mithi-shop .shop-empty {
          text-align: center;
          padding: 75px 20px;
          background: var(--cream);
          color: #82756f;
        }

        .mithi-shop .shop-empty h2 {
          font: 500 30px 'Playfair Display', serif;
          color: var(--wine-dark);
          margin-bottom: 12px;
        }

        .mithi-shop .shop-empty p {
          font-size: 12px;
          line-height: 1.8;
        }

        .mithi-shop .shop-retry {
          background: var(--wine);
          color: white;
          border: 0;
          padding: 13px 25px;
          margin-top: 20px;
          cursor: pointer;
          font-size: 10px;
          letter-spacing: 1px;
        }

        .mithi-shop .shop-toast {
          position: fixed;
          z-index: 100;
          bottom: 24px;
          right: 22px;
          background: var(--wine);
          color: white;
          padding: 16px 22px;
          font-size: 12px;
          box-shadow: 0 10px 35px #0002;
        }

        @media(max-width: 950px) {
          .mithi-shop .shop-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .mithi-shop .shop-image {
            height: 300px;
          }
        }

        @media(max-width: 650px) {
          .mithi-shop .shop-container {
            width: calc(100% - 30px);
          }

          .mithi-shop .shop-hero {
            padding: 55px 18px;
          }

          .mithi-shop .shop-main {
            padding: 40px 0 65px;
          }

          .mithi-shop .shop-toolbar {
            align-items: stretch;
          }

          .mithi-shop .shop-search {
            max-width: none;
          }

          .mithi-shop .shop-sort {
            justify-content: space-between;
          }

          .mithi-shop .shop-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 20px 12px;
          }

          .mithi-shop .shop-image {
            height: 245px;
          }

          .mithi-shop .shop-info h3 {
            font-size: 16px;
          }

          .mithi-shop .shop-info {
            padding: 12px 2px;
          }

          .mithi-shop .shop-category {
            padding: 9px 13px;
            font-size: 9px;
          }

          .mithi-shop .shop-wishlist {
            width: 33px;
            height: 33px;
          }
        }
      `}</style>

      <Header />

      <div className="mithi-shop">

        <section className="shop-hero">
          <span className="shop-eyebrow">
            MITHI FASHION DELHI
          </span>

          <h1>Discover Your Style</h1>

          <p>
            Explore beautiful Indian ethnic wear, thoughtfully selected
            for celebrations, everyday moments and everything in between.
          </p>
        </section>

        <main className="shop-main">
          <div className="shop-container">

            <div className="shop-toolbar">

              <div className="shop-search">
                <Search size={17} color="#a17c62" />

                <input
                  type="search"
                  placeholder="Search sarees, suits, lehengas..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                  >
                    <X size={16} />
                  </button>
                )}
              </div>

              <div className="shop-sort">
                <SlidersHorizontal size={16} />

                <span>Sort by</span>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="newest">Newest</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>

            </div>

            <div className="shop-categories">
              {categories.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`shop-category ${
                    category === item ? "active" : ""
                  }`}
                  onClick={() => changeCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="shop-empty">
                <LoaderCircle
                  size={30}
                  className="mx-auto mb-4 animate-spin"
                />

                <h2>Discovering beautiful styles</h2>
                <p>Please wait while we load our collection.</p>
              </div>
            ) : error ? (
              <div className="shop-empty">
                <h2>Unable to load collection</h2>
                <p>{error}</p>

                <button
                  className="shop-retry"
                  onClick={() => window.location.reload()}
                >
                  TRY AGAIN
                </button>
              </div>
            ) : (
              <>
                <p className="shop-count">
                  Showing {filteredProducts.length} products
                </p>

                {filteredProducts.length > 0 ? (
                  <div className="shop-grid">

                    {filteredProducts.map((product) => {
                      const image = getImage(product);
                      const name = getName(product);
                      const price = getPrice(product);

                      const isWishlisted = wishlist.some(
                        (item) =>
                          String(item.id) === String(product.id)
                      );

                      return (
                        <article
                          className="shop-card"
                          key={product.id}
                        >

                          <div className="shop-image">

                            <button
                              type="button"
                              className="shop-wishlist"
                              onClick={() => toggleWishlist(product)}
                              aria-label="Toggle wishlist"
                            >
                              <Heart
                                size={18}
                                fill={isWishlisted ? "#541927" : "none"}
                              />
                            </button>

                            <Link to={`/product/${product.id}`}>
                              {image ? (
                                <img
                                  src={image}
                                  alt={name}
                                  loading="lazy"
                                />
                              ) : (
                                <div className="flex h-full items-center justify-center text-xs text-[#8b8179]">
                                  Image coming soon
                                </div>
                              )}
                            </Link>

                          </div>

                          <div className="shop-info">

                            <p>
                              {product.category || "Mithi Collection"}
                            </p>

                            <Link to={`/product/${product.id}`}>
                              <h3>{name}</h3>
                            </Link>

                            <div className="shop-price">
                              ₹{price.toLocaleString("en-IN")}
                            </div>

                            <div className="shop-actions">

                              <Link
                                to={`/product/${product.id}`}
                                className="shop-view"
                              >
                                View Details
                              </Link>

                              <button
                                type="button"
                                className="shop-add"
                                onClick={() => addToCart(product)}
                                aria-label="Add to bag"
                              >
                                <ShoppingBag size={16} />
                              </button>

                            </div>

                          </div>
                        </article>
                      );
                    })}

                  </div>
                ) : (
                  <div className="shop-empty">
                    <h2>No products found</h2>

                    <p>
                      Try another category or search for a different style.
                    </p>

                    <button
                      className="shop-retry"
                      onClick={() => {
                        setSearch("");
                        changeCategory("All");
                      }}
                    >
                      VIEW ALL PRODUCTS
                    </button>
                  </div>
                )}
              </>
            )}

          </div>
        </main>

        {message && (
          <div className="shop-toast">
            {message}
          </div>
        )}

      </div>

      <Footer />
    </>
  );
}

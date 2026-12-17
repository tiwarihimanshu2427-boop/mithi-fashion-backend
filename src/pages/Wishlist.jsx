import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ArrowLeft,
  Check
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";

export default function Wishlist() {
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mithi-wishlist") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [message, setMessage] = useState("");

  const notify = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2200);
  };

  const saveWishlist = (updated) => {
    setItems(updated);
    localStorage.setItem("mithi-wishlist", JSON.stringify(updated));
  };

  useEffect(() => {
    const syncWishlist = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("mithi-wishlist") || "[]");
        setItems(Array.isArray(saved) ? saved : []);
      } catch {
        setItems([]);
      }
    };

    window.addEventListener("storage", syncWishlist);

    return () => window.removeEventListener("storage", syncWishlist);
  }, []);

  const remove = (id) => {
    saveWishlist(items.filter((item) => item.id !== id));
    notify("Removed from your wishlist.");
  };

  const addToBag = (product) => {
    try {
      const cart = JSON.parse(localStorage.getItem("mithi-cart") || "[]");
      const existing = cart.find((item) => item.id === product.id);

      if (existing) {
        existing.quantity = (existing.quantity || 0) + 1;
      } else {
        cart.push({ ...product, quantity: 1 });
      }

      localStorage.setItem("mithi-cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("mithi-cart-updated"));

      notify("Beautiful choice! Added to your bag.");
    } catch {
      notify("Unable to update your shopping bag.");
    }
  };

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#fffdf9] text-[#451b29]">

        {/* WISHLIST HERO */}
        <section className="border-b border-[#eadfd4] bg-[#f7f0e8] px-5 py-14 text-center md:py-20">
          <Heart
            size={27}
            strokeWidth={1.2}
            className="mx-auto text-[#a77b4e]"
          />

          <p className="mt-5 text-[10px] font-semibold tracking-[0.35em] text-[#a77b4e]">
            A COLLECTION OF YOUR FAVOURITES
          </p>

          <h1 className="mt-4 font-serif text-4xl md:text-6xl">
            My Wishlist
          </h1>

          <p className="mt-4 text-sm text-[#806b68]">
            The styles you love, all in one place.
          </p>

          <div className="mt-6 flex items-center justify-center gap-2 text-[10px] tracking-[0.18em] text-[#a77b4e]">
            <span>HOME</span>
            <span>/</span>
            <span className="font-bold text-[#541927]">WISHLIST</span>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">

          {message && (
            <div className="mb-7 flex items-center gap-2 border border-[#e5d8cb] bg-[#f7f0e8] px-5 py-3 text-sm text-[#541927]">
              <Check size={16} />
              {message}
            </div>
          )}

          {items.length === 0 ? (
            /* EMPTY WISHLIST */
            <div className="mx-auto max-w-xl py-16 text-center md:py-24">
              <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-[#f4ece3]">
                <Heart size={40} strokeWidth={1.2} className="text-[#a77b4e]" />
              </div>

              <p className="mt-8 text-[10px] font-semibold tracking-[0.3em] text-[#a77b4e]">
                YOUR FAVOURITES
              </p>

              <h2 className="mt-4 font-serif text-3xl md:text-4xl">
                Your wishlist is waiting
              </h2>

              <p className="mt-4 text-sm leading-7 text-[#806b68]">
                Save the styles you love and come back to them whenever you like.
              </p>

              <Link
                to="/shop"
                className="mt-9 inline-flex items-center gap-3 bg-[#541927] px-9 py-4 text-[10px] font-bold tracking-[0.2em] text-white transition hover:bg-[#783447]"
              >
                EXPLORE COLLECTION
                <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            <>
              {/* SECTION HEADER */}
              <div className="mb-9 flex flex-wrap items-end justify-between gap-4 border-b border-[#eadfd4] pb-6">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.25em] text-[#a77b4e]">
                    SAVED WITH LOVE
                  </p>

                  <h2 className="mt-2 font-serif text-3xl md:text-4xl">
                    Your Favourite Styles
                  </h2>
                </div>

                <span className="text-xs tracking-wider text-[#806b68]">
                  {items.length} {items.length === 1 ? "ITEM" : "ITEMS"}
                </span>
              </div>

              {/* PRODUCT GRID */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">

                {items.map((item) => (
                  <article key={item.id} className="group min-w-0">

                    {/* PRODUCT IMAGE */}
                    <div className="relative aspect-[3/4] overflow-hidden bg-[#f1e9e0]">

                      <Link to={`/product/${item.id}`}>
                        <img
                          src={item.image}
                          alt={item.name || "Fashion product"}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      </Link>

                      <button
                        onClick={() => remove(item.id)}
                        aria-label={`Remove ${item.name || "product"} from wishlist`}
                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#541927] shadow-sm transition hover:bg-[#541927] hover:text-white"
                      >
                        <Trash2 size={16} />
                      </button>

                      <span className="absolute bottom-3 left-3 bg-[#fffdf9] px-3 py-2 text-[9px] font-bold tracking-[0.15em] text-[#541927]">
                        SAVED ITEM
                      </span>
                    </div>

                    {/* PRODUCT DETAILS */}
                    <div className="pt-4">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#a77b4e]">
                        {item.category || "Mithi Collection"}
                      </p>

                      <Link
                        to={`/product/${item.id}`}
                        className="mt-2 block font-serif text-base leading-snug transition hover:text-[#a77b4e] md:text-lg"
                      >
                        {item.name || "Fashion Product"}
                      </Link>

                      <p className="mt-2 text-sm font-semibold">
                        {formatPrice(item.price)}
                      </p>

                      <button
                        onClick={() => addToBag(item)}
                        className="mt-4 flex w-full items-center justify-center gap-2 bg-[#541927] px-2 py-3.5 text-[9px] font-bold tracking-[0.12em] text-white transition hover:bg-[#783447] sm:text-[10px]"
                      >
                        <ShoppingBag size={15} />
                        ADD TO BAG
                      </button>

                      <button
                        onClick={() => remove(item.id)}
                        className="mt-3 flex w-full items-center justify-center gap-2 py-2 text-[9px] font-semibold tracking-widest text-[#8c7770] transition hover:text-[#9b293d]"
                      >
                        <Trash2 size={13} />
                        REMOVE
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <div className="mt-14 border-t border-[#eadfd4] pt-8">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-3 text-[10px] font-bold tracking-[0.18em] text-[#541927] transition hover:text-[#a77b4e]"
                >
                  <ArrowLeft size={15} />
                  CONTINUE EXPLORING
                </Link>
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}

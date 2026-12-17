
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  PackageCheck
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import "./Cart.css";

export default function Cart() {
  const [items, setItems] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("mithi-cart") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  });

  const [notice, setNotice] = useState("");

  const saveCart = (updatedItems) => {
    setItems(updatedItems);
    localStorage.setItem("mithi-cart", JSON.stringify(updatedItems));
    window.dispatchEvent(new Event("mithi-cart-updated"));
  };

  useEffect(() => {
    const syncCart = () => {
      try {
        const saved = JSON.parse(localStorage.getItem("mithi-cart") || "[]");
        setItems(Array.isArray(saved) ? saved : []);
      } catch {
        setItems([]);
      }
    };

    window.addEventListener("storage", syncCart);
    window.addEventListener("mithi-cart-updated", syncCart);

    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("mithi-cart-updated", syncCart);
    };
  }, []);

  const changeQuantity = (id, amount) => {
    const updated = items.map((item) => {
      if (item.id !== id) return item;

      return {
        ...item,
        quantity: Math.max(1, Number(item.quantity || 1) + amount)
      };
    });

    saveCart(updated);
  };

  const removeItem = (id) => {
    saveCart(items.filter((item) => item.id !== id));
    setNotice("Item removed from your bag.");

    window.setTimeout(() => setNotice(""), 2200);
  };

  const subtotal = items.reduce(
    (sum, item) =>
      sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  return (
    <>
      <Header />

      <main className="cart-page">

        <section className="cart-banner">
          <p>MITHI FASHION DELHI</p>

          <h1>Your Shopping Bag</h1>

          <p className="cart-banner-subtitle">
            Beautiful choices, thoughtfully selected.
          </p>

          <div className="cart-breadcrumb">
            <span>HOME</span>
            <span>/</span>
            <span>SHOPPING BAG</span>
          </div>
        </section>

        <div className="cart-container">

          {notice && (
            <div className="cart-notice">
              {notice}
            </div>
          )}

          {items.length === 0 ? (
            <section className="cart-empty">

              <div className="cart-empty-icon">
                <ShoppingBag size={38} strokeWidth={1.2} />
              </div>

              <p className="cart-empty-label">
                YOUR BAG AWAITS
              </p>

              <h2>Your bag is empty</h2>

              <p className="cart-empty-description">
                Discover elegant styles and find something special
                for your wardrobe.
              </p>

              <Link to="/shop" className="cart-continue-btn">
                EXPLORE COLLECTION
                <ArrowRight size={16} />
              </Link>

            </section>
          ) : (
            <>

              <div className="cart-heading">
                <div>
                  <p>YOUR SELECTION</p>
                  <h2>Shopping Bag</h2>
                </div>

                <span>
                  {totalQuantity} {totalQuantity === 1 ? "ITEM" : "ITEMS"}
                </span>
              </div>

              <div className="cart-layout">

                <section className="cart-products-section">

                  <div className="cart-table-heading">
                    <span>PRODUCT</span>
                    <span>QUANTITY</span>
                    <span>TOTAL</span>
                  </div>

                  <div className="cart-products-list">

                    {items.map((item) => (
                      <article className="cart-product" key={item.id}>

                        <div className="cart-product-info">

                          <Link
                            to={`/product/${item.id}`}
                            className="cart-product-image"
                          >
                            <img
                              src={item.image}
                              alt={item.name || "Fashion product"}
                            />
                          </Link>

                          <div className="cart-product-details">

                            <p className="cart-category">
                              {item.category || "Mithi Collection"}
                            </p>

                            <Link
                              to={`/product/${item.id}`}
                              className="cart-product-name"
                            >
                              {item.name || "Fashion Product"}
                            </Link>

                            <p className="cart-product-price">
                              {formatPrice(item.price)}
                            </p>

                            <button
                              onClick={() => removeItem(item.id)}
                              className="cart-remove"
                            >
                              <Trash2 size={13} />
                              REMOVE
                            </button>

                          </div>
                        </div>

                        <div className="cart-quantity-wrapper">

                          <span className="cart-mobile-label">QTY</span>

                          <div className="cart-quantity">

                            <button
                              onClick={() => changeQuantity(item.id, -1)}
                              disabled={Number(item.quantity || 1) <= 1}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>

                            <span>{item.quantity || 1}</span>

                            <button
                              onClick={() => changeQuantity(item.id, 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>

                          </div>
                        </div>

                        <div className="cart-item-total">
                          <span className="cart-mobile-label">
                            ITEM TOTAL
                          </span>

                          <span>
                            {formatPrice(
                              Number(item.price || 0) *
                              Number(item.quantity || 1)
                            )}
                          </span>
                        </div>

                      </article>
                    ))}

                  </div>

                  <Link to="/shop" className="cart-back-shopping">
                    <ArrowLeft size={15} />
                    CONTINUE SHOPPING
                  </Link>

                </section>

                <aside className="cart-summary">

                  <div className="cart-summary-heading">
                    <p>YOUR ORDER</p>
                    <h2>Order Summary</h2>
                  </div>

                  <div className="cart-summary-details">

                    <div className="cart-summary-row">
                      <span>Subtotal ({totalQuantity} items)</span>
                      <strong>{formatPrice(subtotal)}</strong>
                    </div>

                    <div className="cart-summary-row">
                      <span>Shipping</span>
                      <span>Calculated at checkout</span>
                    </div>

                  </div>

                  <div className="cart-total">
                    <span>Estimated Total</span>
                    <strong>{formatPrice(subtotal)}</strong>
                  </div>

                  <p className="cart-shipping-note">
                    Final shipping charges and other applicable costs
                    will be confirmed at checkout.
                  </p>

                  <Link
                    to="/checkout"
                    className="cart-checkout-btn"
                  >
                    PROCEED TO CHECKOUT
                    <ArrowRight size={16} />
                  </Link>

                  <div className="cart-trust">

                    <div className="cart-trust-item">
                      <ShieldCheck size={19} />
                      <span>Thoughtful shopping experience</span>
                    </div>

                    <div className="cart-trust-item">
                      <PackageCheck size={19} />
                      <span>Order details confirmed at checkout</span>
                    </div>

                  </div>

                </aside>

              </div>
            </>
          )}

        </div>
      </main>

      <Footer />
    </>
  );
}

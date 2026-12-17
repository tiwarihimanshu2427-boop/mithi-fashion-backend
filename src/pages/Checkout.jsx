
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  PackageCheck,
  MapPin,
  ShoppingBag,
  CheckCircle2,
  LoaderCircle
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import "./Checkout.css";

const API = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");

const readCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("mithi-cart") || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const initialForm = {
  full_name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: ""
};

const formatPrice = (price) =>
  `₹${Number(price || 0).toLocaleString("en-IN")}`;

export default function Checkout() {
  const navigate = useNavigate();
  const [items, setItems] = useState(readCart);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  useEffect(() => {
    const syncCart = () => setItems(readCart());

    window.addEventListener("storage", syncCart);
    window.addEventListener("mithi-cart-updated", syncCart);

    return () => {
      window.removeEventListener("storage", syncCart);
      window.removeEventListener("mithi-cart-updated", syncCart);
    };
  }, []);

  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) =>
          sum + Number(item.price || 0) * Number(item.quantity || 1),
        0
      ),
    [items]
  );

  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item.quantity || 1),
    0
  );

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!items.length) {
      setError("Your shopping bag is empty.");
      return;
    }

    const phone = form.phone.replace(/\D/g, "");
    const pincode = form.pincode.replace(/\D/g, "");

    if (phone.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (pincode.length !== 6) {
      setError("Please enter a valid 6-digit PIN code.");
      return;
    }

    const invalidItem = items.find(
      (item) =>
        !item.id ||
        !Number.isInteger(Number(item.quantity || 1)) ||
        Number(item.quantity || 1) < 1
    );

    if (invalidItem) {
      setError("A product in your cart has invalid details. Please update your cart.");
      return;
    }

    setLoading(true);

    try {
      const token =
        localStorage.getItem("jc_token") ||
        sessionStorage.getItem("jc_token") ||
        localStorage.getItem("token") ||
        sessionStorage.getItem("token") ||
        localStorage.getItem("authToken") ||
        sessionStorage.getItem("authToken");

      const response = await fetch(`${API}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          full_name: form.full_name.trim(),
          email: form.email.trim(),
          phone,
          address: form.address.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          pincode,
          payment_method: "COD",
          items: items.map((item) => ({
            id: Number(item.id),
            quantity: Number(item.quantity || 1)
          }))
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.success === false) {
        throw new Error(data.message || data.error || "Unable to place your order. Please try again.");
      }

      const order = data.order || data.data?.order || data.data || {};
      const orderId = order.id || order.order_id || data.orderId;

      if (!orderId) {
        throw new Error("The server response did not include an order ID. Please check your orders before trying again.");
      }

      localStorage.removeItem("mithi-cart");
      window.dispatchEvent(new Event("mithi-cart-updated"));

      setItems([]);
      setPlacedOrder({ ...order, id: orderId });
    } catch (err) {
      setError(err.message || "Something went wrong while placing your order.");
    } finally {
      setLoading(false);
    }
  };

  if (placedOrder) {
    return (
      <>
        <Header />
        <main className="min-h-[70vh] bg-[#fffdf9] px-5 py-20 text-[#451b29]">
          <section className="mx-auto max-w-xl border border-[#eadfd4] bg-white px-6 py-12 text-center md:px-12">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#f4ece3]">
              <CheckCircle2 size={42} className="text-[#a77b4e]" />
            </div>

            <p className="mt-7 text-[10px] font-bold tracking-[0.3em] text-[#a77b4e]">
              MITHI FASHION
            </p>

            <h1 className="mt-3 font-serif text-4xl">Order Confirmed</h1>

            <p className="mt-4 text-sm leading-7 text-[#806b68]">
              Thank you for shopping with us. Your order has been placed successfully.
            </p>

            <div className="mt-8 border-y border-[#eadfd4] py-5">
              <p className="text-xs text-[#806b68]">Your Order ID</p>
              <p className="mt-2 text-xl font-semibold">#{placedOrder.id}</p>
              <p className="mt-3 text-xs text-[#806b68]">
                Payment Method: Cash on Delivery
              </p>
            </div>

            <button
              onClick={() => navigate("/shop")}
              className="mt-8 inline-flex items-center gap-3 bg-[#541927] px-8 py-4 text-[10px] font-bold tracking-[0.2em] text-white transition hover:bg-[#783447]"
            >
              CONTINUE SHOPPING
              <ArrowRight size={16} />
            </button>
          </section>
        </main>
        <Footer />
      </>
    );
  }

  if (!items.length) {
    return (
      <>
        <Header />
        <main className="min-h-[65vh] bg-[#fffdf9] px-5 py-20 text-center text-[#451b29]">
          <ShoppingBag size={42} className="mx-auto text-[#a77b4e]" />
          <h1 className="mt-6 font-serif text-4xl">Your bag is empty</h1>
          <p className="mt-3 text-sm text-[#806b68]">
            Add products to your bag before proceeding to checkout.
          </p>
          <Link
            to="/shop"
            className="mt-8 inline-flex items-center gap-3 bg-[#541927] px-8 py-4 text-xs font-bold tracking-widest text-white"
          >
            EXPLORE COLLECTION <ArrowRight size={16} />
          </Link>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="min-h-screen bg-[#fffdf9] text-[#451b29]">
        <section className="border-b border-[#eadfd4] bg-[#f7f0e8] px-5 py-12 text-center md:py-14">
          <p className="text-[10px] font-semibold tracking-[0.35em] text-[#a77b4e]">
            MITHI FASHION DELHI
          </p>
          <h1 className="mt-4 font-serif text-4xl md:text-5xl">Checkout</h1>
          <p className="mt-3 text-sm text-[#806b68]">
            Complete your details to place your order.
          </p>
        </section>

        <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-16">
          <Link
            to="/cart"
            className="mb-8 inline-flex items-center gap-2 text-[10px] font-bold tracking-widest text-[#541927] hover:text-[#a77b4e]"
          >
            <ArrowLeft size={15} /> BACK TO SHOPPING BAG
          </Link>

          {error && (
            <div
              role="alert"
              className="mb-6 border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="grid items-start gap-10 lg:grid-cols-[1fr_370px]">
              <section className="border border-[#eadfd4] bg-white p-6 md:p-9">
                <div className="flex items-center gap-3 border-b border-[#eadfd4] pb-5">
                  <MapPin className="text-[#a77b4e]" size={22} />
                  <div>
                    <p className="text-[10px] font-bold tracking-[0.2em] text-[#a77b4e]">
                      DELIVERY INFORMATION
                    </p>
                    <h2 className="mt-1 font-serif text-2xl">Shipping Address</h2>
                  </div>
                </div>

                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  <label className="sm:col-span-2">
                    <span className="mb-2 block text-xs font-semibold">Full Name *</span>
                    <input
                      name="full_name"
                      value={form.full_name}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className="w-full border border-[#e5d8cb] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#a77b4e]"
                    />
                  </label>

                  <label>
                    <span className="mb-2 block text-xs font-semibold">Mobile Number *</span>
                    <input
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      value={form.phone}
                      onChange={handleChange}
                      required
                      maxLength={15}
                      autoComplete="tel"
                      placeholder="10-digit mobile number"
                      className="w-full border border-[#e5d8cb] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#a77b4e]"
                    />
                  </label>

                  <label>
                    <span className="mb-2 block text-xs font-semibold">Email Address</span>
                    <input
                      name="email"
                      type="email"
                      value={form.email}
                      onChange={handleChange}
                      maxLength={150}
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="w-full border border-[#e5d8cb] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#a77b4e]"
                    />
                  </label>

                  <label className="sm:col-span-2">
                    <span className="mb-2 block text-xs font-semibold">Full Address *</span>
                    <textarea
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      required
                      maxLength={500}
                      rows={3}
                      autoComplete="street-address"
                      placeholder="House number, street, area, landmark"
                      className="w-full resize-y border border-[#e5d8cb] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#a77b4e]"
                    />
                  </label>

                  <label>
                    <span className="mb-2 block text-xs font-semibold">City *</span>
                    <input
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      autoComplete="address-level2"
                      placeholder="City"
                      className="w-full border border-[#e5d8cb] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#a77b4e]"
                    />
                  </label>

                  <label>
                    <span className="mb-2 block text-xs font-semibold">State *</span>
                    <input
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      autoComplete="address-level1"
                      placeholder="State"
                      className="w-full border border-[#e5d8cb] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#a77b4e]"
                    />
                  </label>

                  <label>
                    <span className="mb-2 block text-xs font-semibold">PIN Code *</span>
                    <input
                      name="pincode"
                      value={form.pincode}
                      onChange={handleChange}
                      required
                      maxLength={6}
                      inputMode="numeric"
                      autoComplete="postal-code"
                      placeholder="6-digit PIN code"
                      className="w-full border border-[#e5d8cb] bg-[#fffdf9] px-4 py-3 text-sm outline-none focus:border-[#a77b4e]"
                    />
                  </label>
                </div>

                <div className="mt-9 border-t border-[#eadfd4] pt-7">
                  <p className="text-[10px] font-bold tracking-[0.2em] text-[#a77b4e]">
                    PAYMENT METHOD
                  </p>
                  <div className="mt-4 flex items-center gap-4 border border-[#d8c4ad] bg-[#f8f3ed] p-5">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full border border-[#541927]">
                      <span className="h-2.5 w-2.5 rounded-full bg-[#541927]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Cash on Delivery (COD)</p>
                      <p className="mt-1 text-xs text-[#806b68]">
                        Pay when your order is delivered.
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              <aside className="border border-[#eadfd4] bg-[#f8f3ed] p-6 md:p-8">
                <p className="text-[10px] font-bold tracking-[0.25em] text-[#a77b4e]">
                  ORDER REVIEW
                </p>
                <h2 className="mt-3 font-serif text-3xl">Your Order</h2>

                <div className="mt-7 max-h-80 space-y-5 overflow-y-auto border-b border-[#e5d8cb] pb-6">
                  {items.map((item, index) => (
                    <div
                      key={item.id || index}
                      className="flex gap-4"
                    >
                      <img
                        src={item.image}
                        alt={item.name || "Product"}
                        className="h-20 w-16 shrink-0 bg-[#f4ece3] object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-serif text-base leading-snug">
                          {item.name || "Fashion Product"}
                        </p>
                        <p className="mt-1 text-xs text-[#806b68]">
                          Qty: {Number(item.quantity || 1)}
                        </p>
                        <p className="mt-2 text-sm font-semibold">
                          {formatPrice(Number(item.price || 0) * Number(item.quantity || 1))}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 space-y-4">
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#806b68]">Items ({totalQuantity})</span>
                    <span className="font-semibold">{formatPrice(subtotal)}</span>
                  </div>
                  <div className="flex justify-between gap-3 text-sm">
                    <span className="text-[#806b68]">Shipping</span>
                    <span className="text-xs text-[#806b68]">As per order policy</span>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-[#e5d8cb] pt-6">
                  <span className="font-serif text-xl">Subtotal</span>
                  <span className="font-serif text-2xl font-semibold">
                    {formatPrice(subtotal)}
                  </span>
                </div>

                <p className="mt-3 text-[11px] leading-6 text-[#927e76]">
                  Final payable amount and delivery charges will be confirmed by the server.
                </p>

                <button
                  type="submit"
                  disabled={loading}
                  className="mt-7 flex w-full items-center justify-center gap-3 bg-[#541927] px-5 py-5 text-[10px] font-bold tracking-[0.18em] text-white transition hover:bg-[#783447] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      PLACING ORDER...
                    </>
                  ) : (
                    <>
                      PLACE ORDER
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                <div className="mt-6 space-y-4 border-t border-[#e5d8cb] pt-6">
                  <div className="flex items-center gap-3 text-xs text-[#806b68]">
                    <ShieldCheck size={19} className="shrink-0 text-[#a77b4e]" />
                    Secure order submission
                  </div>
                  <div className="flex items-center gap-3 text-xs text-[#806b68]">
                    <PackageCheck size={19} className="shrink-0 text-[#a77b4e]" />
                    Order confirmation after submission
                  </div>
                </div>
              </aside>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}

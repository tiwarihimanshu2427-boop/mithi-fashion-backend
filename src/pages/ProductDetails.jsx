
import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  ArrowLeft,
  Check,
  Truck,
  ShieldCheck,
  ChevronLeft,
  ChevronRight
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import { fetchProducts } from "../services/products";

import fallbackImage from "../assets/WhatsApp Image 2026-12-14 at 11.56.43 AM (1).jpeg";
import "./ProductDetails.css";

function getProductImages(product) {
  if (!product) return [];

  let images = product.images || [];

  if (typeof images === "string") {
    try {
      images = JSON.parse(images);
    } catch {
      images = [];
    }
  }

  if (!Array.isArray(images)) images = [];

  let gallery = product.galleryImages || [];

  if (typeof gallery === "string") {
    try {
      gallery = JSON.parse(gallery);
    } catch {
      gallery = [];
    }
  }

  if (!Array.isArray(gallery)) gallery = [];

  const allImages = [
    product.image,
    product.image_url,
    product.main_image,
    ...images,
    ...gallery
  ];

  return [
    ...new Set(
      allImages
        .map((item) => {
          if (typeof item === "string") return item;

          return (
            item?.url ||
            item?.image_url ||
            item?.image ||
            item?.src ||
            ""
          );
        })
        .filter(
          (url) =>
            typeof url === "string" &&
            url.trim().length > 0
        )
    )
  ].slice(0, 3);
}

function getDiscountPrice(product) {
  const originalPrice = Number(product?.price || 0);

  const discount = Math.min(
    100,
    Math.max(0, Number(product?.discount_percentage || 0))
  );

  const finalPrice = Math.round(
    originalPrice - (originalPrice * discount) / 100
  );

  return {
    originalPrice,
    finalPrice,
    discount,
    hasDiscount: discount > 0 && originalPrice > 0
  };
}

export default function ProductDetails() {
  const { id } = useParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [message, setMessage] = useState("");
  const [selectedImage, setSelectedImage] = useState(0);

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("mithi-wishlist") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (active) {
          setProducts(Array.isArray(data) ? data : []);
          setError("");
        }
      })
      .catch((err) => {
        console.error("Product details error:", err);

        if (active) {
          setError("Unable to load this product. Please try again.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const product = products.find(
    (item) => String(item.id) === String(id)
  );

  const productImages = useMemo(
    () => getProductImages(product),
    [product]
  );

  const pricing = useMemo(
    () => getDiscountPrice(product),
    [product]
  );

  useEffect(() => {
    setSelectedImage(0);
  }, [id]);

  const currentImage =
    productImages[selectedImage] ||
    productImages[0] ||
    fallbackImage;

  const productName =
    product?.name ||
    product?.title ||
    "Mithi Collection";

  const productCategory =
    product?.category ||
    product?.category_name ||
    "Collection";

  const productDescription =
    product?.description ||
    `Discover this beautiful ${String(productCategory).toLowerCase()} style from Mithi Fashion Delhi. A thoughtful addition to your ethnic wardrobe for occasions and everyday elegance.`;

  const showMessage = (text) => {
    setMessage(text);
    window.setTimeout(() => setMessage(""), 2200);
  };

  const isWishlisted = product
    ? wishlist.some(
        (item) => String(item.id) === String(product.id)
      )
    : false;

  const changeImage = (direction) => {
    if (productImages.length <= 1) return;

    setSelectedImage((current) =>
      (current + direction + productImages.length) %
      productImages.length
    );
  };

  const addToCart = () => {
    if (!product) return;

    try {
      const cart = JSON.parse(
        localStorage.getItem("mithi-cart") || "[]"
      );

      const existing = cart.find(
        (item) => String(item.id) === String(product.id)
      );

      if (existing) {
        existing.quantity =
          (existing.quantity || 0) + quantity;
      } else {
        cart.push({
          ...product,
          quantity,
          original_price: pricing.originalPrice,
          discount_percentage: pricing.discount,
          final_price: pricing.finalPrice
        });
      }

      localStorage.setItem("mithi-cart", JSON.stringify(cart));

      window.dispatchEvent(new Event("mithi-cart-updated"));

      showMessage("Product added to your bag!");
    } catch {
      showMessage("Unable to update your bag.");
    }
  };

  const toggleWishlist = () => {
    if (!product) return;

    const updated = isWishlisted
      ? wishlist.filter(
          (item) => String(item.id) !== String(product.id)
        )
      : [...wishlist, product];

    try {
      localStorage.setItem(
        "mithi-wishlist",
        JSON.stringify(updated)
      );

      setWishlist(updated);

      showMessage(
        isWishlisted
          ? "Removed from wishlist"
          : "Added to wishlist"
      );
    } catch {
      showMessage("Unable to update wishlist.");
    }
  };

  if (loading) {
    return (
      <>
        <Header />

        <main className="flex min-h-[65vh] items-center justify-center bg-[#fffdf9] px-5 text-center">
          <div>
            <div className="mx-auto mb-5 h-9 w-9 animate-spin rounded-full border-2 border-[#e8d9c8] border-t-[#541927]" />
            <p className="text-sm tracking-wide text-[#78645e]">
              Loading product details...
            </p>
          </div>
        </main>

        <Footer />
      </>
    );
  }

  if (error || !product) {
    return (
      <>
        <Header />

        <main className="flex min-h-[65vh] flex-col items-center justify-center bg-[#fffdf9] px-5 text-center text-[#541927]">
          <h1 className="font-serif text-4xl">
            {error ? "Something went wrong" : "Product not found"}
          </h1>

          <p className="mt-3 max-w-md text-sm leading-7 text-gray-500">
            {error ||
              "This product may no longer be available. Please explore our latest collection."}
          </p>

          <Link
            to="/shop"
            className="mt-7 bg-[#541927] px-8 py-3 text-xs uppercase tracking-widest text-white"
          >
            Back to Shop
          </Link>
        </main>

        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />

      <main className="mf-product-page">
        <div className="mf-product-container">

          <Link to="/shop" className="mf-product-back">
            <ArrowLeft size={16} />
            Back to collection
          </Link>

          <div className="mf-product-layout">

            {/* IMAGE GALLERY */}

            <div className="mf-product-gallery">

              <div className="mf-product-main-image">
                <img
                  key={currentImage}
                  src={currentImage}
                  alt={productName}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = fallbackImage;
                  }}
                />

                {pricing.hasDiscount && (
                  <span className="mf-product-discount absolute left-4 top-4">
                    {pricing.discount}% OFF
                  </span>
                )}

                {productImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => changeImage(-1)}
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#541927] shadow-md transition hover:bg-[#541927] hover:text-white"
                      aria-label="Previous image"
                    >
                      <ChevronLeft size={21} />
                    </button>

                    <button
                      type="button"
                      onClick={() => changeImage(1)}
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#541927] shadow-md transition hover:bg-[#541927] hover:text-white"
                      aria-label="Next image"
                    >
                      <ChevronRight size={21} />
                    </button>
                  </>
                )}
              </div>

              {productImages.length > 1 && (
                <div className="mf-product-thumbnails">
                  {productImages.map((image, index) => (
                    <button
                      type="button"
                      key={`${product.id}-${index}`}
                      onClick={() => setSelectedImage(index)}
                      className={`mf-product-thumbnail ${
                        selectedImage === index ? "active" : ""
                      }`}
                      aria-label={`View product image ${index + 1}`}
                    >
                      <img
                        src={image}
                        alt={`${productName} ${index + 1}`}
                        onError={(event) => {
                          event.currentTarget.style.opacity = "0.3";
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}

              {productImages.length > 1 && (
                <p className="mt-3 text-center text-[10px] tracking-[2px] text-[#9b8980]">
                  {selectedImage + 1} / {productImages.length} IMAGES
                </p>
              )}

            </div>

            {/* PRODUCT INFORMATION */}

            <div className="mf-product-info">

              <p className="mf-product-category">
                {productCategory}
              </p>

              <h1 className="mf-product-title">
                {productName}
              </h1>

              <div className="mf-product-price-row">
                <span className="mf-product-price">
                  ₹{pricing.finalPrice.toLocaleString("en-IN")}
                </span>

                {pricing.hasDiscount && (
                  <>
                    <span className="mf-product-old-price">
                      ₹{pricing.originalPrice.toLocaleString("en-IN")}
                    </span>

                    <span className="mf-product-discount">
                      {pricing.discount}% OFF
                    </span>
                  </>
                )}
              </div>

              {pricing.hasDiscount && (
                <p className="mt-3 text-xs text-[#557b48]">
                  You save ₹
                  {(pricing.originalPrice - pricing.finalPrice).toLocaleString("en-IN")}
                  {" "}on this product.
                </p>
              )}

              <hr className="mf-product-divider" />

              <p className="mf-product-description">
                {productDescription}
              </p>

              {/* QUANTITY */}

              <div className="mt-8">
                <p className="mf-quantity-label">
                  Quantity
                </p>

                <div className="mf-quantity-control">
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((value) => Math.max(1, value - 1))
                    }
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span>{quantity}</span>

                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((value) => Math.min(10, value + 1))
                    }
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* ACTIONS */}

              <div className="mf-product-actions">
                <button
                  type="button"
                  onClick={addToCart}
                  className="mf-add-to-bag"
                >
                  <ShoppingBag size={17} />
                  Add to Bag
                </button>

                <button
                  type="button"
                  onClick={toggleWishlist}
                  className="mf-wishlist-button"
                >
                  <Heart
                    size={17}
                    fill={isWishlisted ? "#541927" : "none"}
                  />
                  {isWishlisted ? "Saved" : "Wishlist"}
                </button>
              </div>

              {/* BENEFITS */}

              <div className="mf-product-benefits">
                <div className="mf-product-benefit">
                  <Truck size={21} />
                  <span>
                    Delivery information available at checkout
                  </span>
                </div>

                <div className="mf-product-benefit">
                  <ShieldCheck size={21} />
                  <span>
                    Customer support available
                  </span>
                </div>
              </div>

            </div>
          </div>
        </div>
      </main>

      {message && (
        <div className="mf-product-toast">
          <Check size={18} className="text-[#e7c28b]" />
          {message}
        </div>
      )}

      <Footer />
    </>
  );
}

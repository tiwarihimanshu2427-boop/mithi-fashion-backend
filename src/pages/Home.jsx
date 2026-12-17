
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Truck,
  ShieldCheck,
  Headphones,
  RefreshCw,
  Flower2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Mail,
  Gem,
  Scissors
} from "lucide-react";

import Header from "../components/Header";
import Footer from "../components/Footer";
import Hero from "../components/Hero";
import { fetchProducts } from "../services/products";
import "./Home.css";

const images = {
  editorial:
    "https://images.pexels.com/photos/13204678/pexels-photo-13204678.jpeg?auto=compress&w=1260&h=750&dpr=1",

  festive:
    "https://i.pinimg.com/originals/a8/22/71/a822714f2c6818ccbe0a5da5821eb46e.jpg",

  everyday:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRVNWqv9UfjWnIpNLlMWSAtYgcmt3hVgbMWULPg0oaPNMv-WAG6TN82lry6&s=10",

  occasion:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSuFyCHqwONHSeITXYiDri6DnqLsqMEyjFbFP7nHuMnjcmxXHLhB2QkqAA&s=10",

  detail:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS6Xxxt4psqi3OxcPT2Bc1C_TtnKv31KQ2vTBAdP7tIVUg077UDUlx05DUS&s=10",

  fabric:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRCYSl_XN1Iz-662i6y0WTM8X7mQcfTQC8Pw6vMyRLlX6HgYfVVK-6_tk4&s=10",

  campaign:
    "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwKqXtdZJGwB6-S6vNO747Epp75rqlsT4l_DMJHvzjCw&s=10"
};

const collectionFilters = [
  "All",
  "Sarees",
  "Suits",
  "Lehengas",
  "Kurtis",
  "Anarkali"
];

const categories = [
  {
    name: "Sarees",
    subtitle: "Grace in every drape",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyhii9r9kG-tL4ZrygYgpLSvhhTo4F-msOICsb2fcrbjN7bKK8f8VBYyQ&s=10"
  },
  {
    name: "Designer Suits",
    subtitle: "Elegance, redefined",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS06MaVxDYJPIyDHPllcqC5l19VnFLh9AuaEdLyL7Pc5EJmh4-HKLRbXOc&s=10"
  },
  {
    name: "Lehengas",
    subtitle: "Made for celebrations",
    image:
      "https://odhni.com/cdn/shop/files/3_b62b3350-fc4c-458c-acb4-a02cc4f6f774.png?v=1767946516"
  },
  {
    name: "Kurtis",
    subtitle: "Everyday, beautifully",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxd9cqxk119q1uuQyh-x7Hj9Nwa3XjOXwTpSPcVdYmFA&s=10"
  },
  {
    name: "Anarkali",
    subtitle: "Timeless festive elegance",
    image:
      "https://images.pexels.com/photos/291759/pexels-photo-291759.jpeg?auto=compress&w=900"
  }
];

const promises = [
  {
    icon: Truck,
    title: "Careful Delivery",
    text: "Your chosen styles, packed with care."
  },
  {
    icon: ShieldCheck,
    title: "A Thoughtful Choice",
    text: "Discover styles selected with attention."
  },
  {
    icon: RefreshCw,
    title: "Easy Assistance",
    text: "We're here to help with your shopping queries."
  },
  {
    icon: Headphones,
    title: "Personal Support",
    text: "A friendly team whenever you need us."
  }
];

const occasions = [
  {
    title: "Festive Celebrations",
    text: "Bring a little extra magic to every celebration.",
    image: images.festive,
    link: "/shop?category=Lehengas"
  },
  {
    title: "Everyday Elegance",
    text: "Beautiful styles for the moments in between.",
    image: images.everyday,
    link: "/shop?category=Kurtis"
  },
  {
    title: "Special Occasions",
    text: "Make every memorable moment feel special.",
    image: images.occasion,
    link: "/shop?category=Suits"
  }
];

const faqs = [
  {
    q: "How can I explore the collections?",
    a: "Visit our Shop page and browse the available categories, including sarees, suits, lehengas, kurtis and Anarkali."
  },
  {
    q: "How do I contact Mithi Fashion Delhi?",
    a: "You can visit our Contact page and send us your query. Our team will assist you with the information available."
  },
  {
    q: "Can I save products I like?",
    a: "You can use the wishlist feature to save your favourite products."
  },
  {
    q: "Are new styles added regularly?",
    a: "Our collection can be updated over time. Visit the Shop page to explore the latest available styles."
  }
];

function SectionHeading({ eyebrow, title, text, light = false }) {
  return (
    <div className={`mf-heading ${light ? "mf-heading-light" : ""}`}>
      <span className="mf-eyebrow">
        <Flower2 size={14} />
        {eyebrow}
      </span>
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  );
}

function getProductCategory(product) {
  return String(
    product.category ||
    product.category_name ||
    product.type ||
    ""
  ).toLowerCase();
}

function getProductImages(product) {
  let uploadedImages = product.images || [];

  if (typeof uploadedImages === "string") {
    try {
      uploadedImages = JSON.parse(uploadedImages);
    } catch {
      uploadedImages = [];
    }
  }

  if (!Array.isArray(uploadedImages)) {
    uploadedImages = [];
  }

  let galleryImages = product.galleryImages || [];

  if (typeof galleryImages === "string") {
    try {
      galleryImages = JSON.parse(galleryImages);
    } catch {
      galleryImages = [];
    }
  }

  if (!Array.isArray(galleryImages)) {
    galleryImages = [];
  }

  const allImages = [
    product.image,
    product.image_url,
    ...uploadedImages,
    ...galleryImages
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

function getProductPricing(product) {
  const originalPrice = Number(product.price || 0);

  const discount = Math.min(
    100,
    Math.max(0, Number(product.discount_percentage || 0))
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

export default function Home() {
  const [openFaq, setOpenFaq] = useState(0);
  const [selectedCollection, setSelectedCollection] = useState("All");

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [imageIndexes, setImageIndexes] = useState({});

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (active) {
          setProducts(Array.isArray(data) ? data : []);
          setProductsError("");
        }
      })
      .catch((error) => {
        console.error("Home products error:", error);

        if (active) {
          setProductsError("Unable to load products. Please try again.");
        }
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleProducts = products.filter((product) => {
    if (selectedCollection === "All") return true;

    const category = getProductCategory(product);

    const categoryMap = {
      Sarees: ["saree", "sari"],
      Suits: ["suit", "salwar"],
      Lehengas: ["lehenga"],
      Kurtis: ["kurti"],
      Anarkali: ["anarkali"]
    };

    return (categoryMap[selectedCollection] || []).some(
      (value) => category.includes(value)
    );
  });

  function changeProductImage(event, productId, direction, totalImages) {
    event.preventDefault();
    event.stopPropagation();

    if (totalImages <= 1) return;

    setImageIndexes((previous) => {
      const currentIndex = previous[productId] || 0;

      return {
        ...previous,
        [productId]:
          (currentIndex + direction + totalImages) % totalImages
      };
    });
  }

  function selectProductImage(event, productId, index) {
    event.preventDefault();
    event.stopPropagation();

    setImageIndexes((previous) => ({
      ...previous,
      [productId]: index
    }));
  }

  return (
    <div className="mf-home">
      <Header />

      <main>
        <Hero />

        {/* CATEGORY COLLECTION */}

        <section className="mf-categories">
          <div className="mf-container">
            <SectionHeading
              eyebrow="THE COLLECTION"
              title="Find your kind of beautiful"
              text="Explore thoughtfully presented styles for every mood, moment and celebration."
            />

            <div className="mf-category-grid">
              {categories.map((item) => (
                <Link
                  to={`/shop?category=${encodeURIComponent(
                    item.name === "Designer Suits" ? "Suits" : item.name
                  )}`}
                  className="mf-category-card"
                  key={item.name}
                >
                  <div className="mf-category-image">
                    <img src={item.image} alt={item.name} loading="lazy" />
                  </div>

                  <div className="mf-category-info">
                    <div>
                      <h3>{item.name}</h3>
                      <p>{item.subtitle}</p>
                    </div>

                    <ArrowUpRight className="mf-category-arrow" size={21} />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <div className="mf-strip">
          A little tradition
          <span>✦</span>
          A touch of modern elegance
          <span>✦</span>
          Made to make you feel special
        </div>

        {/* OUR COLLECTION */}

        <section className="mf-collection">
          <div className="mf-container">
            <SectionHeading
              eyebrow="CURATED FOR YOU"
              title="Our Collection"
              text="Discover beautiful styles for every occasion, thoughtfully brought together for you."
            />

            <div className="mf-collection-filters">
              {collectionFilters.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  className={`mf-filter-btn ${
                    selectedCollection === filter ? "active" : ""
                  }`}
                  onClick={() => setSelectedCollection(filter)}
                >
                  {filter}
                </button>
              ))}
            </div>

            {productsLoading ? (
              <div className="mf-collection-empty">
                <h3>Discovering beautiful styles...</h3>
                <p>Please wait while we load our collection.</p>
              </div>
            ) : productsError ? (
              <div className="mf-collection-empty">
                <h3>Unable to load collection</h3>
                <p>{productsError}</p>
              </div>
            ) : visibleProducts.length > 0 ? (
              <>
                <div className="mf-collection-grid">
                  {visibleProducts.slice(0, 8).map((product) => {
                    const productImages = getProductImages(product);
                    const productName =
                      product.name || product.title || "Mithi Collection";

                    const pricing = getProductPricing(product);

                    const currentIndex = Math.min(
                      imageIndexes[product.id] || 0,
                      Math.max(productImages.length - 1, 0)
                    );

                    const currentImage = productImages[currentIndex];

                    return (
                      <Link
                        to={`/product/${product.id}`}
                        className="mf-collection-card"
                        key={product.id}
                      >
                        <div className="mf-collection-image mf-product-slider">
                          {currentImage ? (
                            <img
                              key={currentImage}
                              src={currentImage}
                              alt={productName}
                              loading="lazy"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-sm text-[#8b8179]">
                              Image coming soon
                            </div>
                          )}

                          {pricing.hasDiscount && (
                            <span className="mf-home-image-discount">
                              {pricing.discount}% OFF
                            </span>
                          )}

                          {productImages.length > 1 && (
                            <>
                              <button
                                type="button"
                                className="mf-product-arrow mf-product-prev"
                                onClick={(event) =>
                                  changeProductImage(
                                    event,
                                    product.id,
                                    -1,
                                    productImages.length
                                  )
                                }
                                aria-label="Previous product image"
                              >
                                <ChevronLeft size={19} />
                              </button>

                              <button
                                type="button"
                                className="mf-product-arrow mf-product-next"
                                onClick={(event) =>
                                  changeProductImage(
                                    event,
                                    product.id,
                                    1,
                                    productImages.length
                                  )
                                }
                                aria-label="Next product image"
                              >
                                <ChevronRight size={19} />
                              </button>

                              <div className="mf-product-dots">
                                {productImages.map((image, index) => (
                                  <button
                                    type="button"
                                    key={`${product.id}-${index}`}
                                    className={`mf-product-dot ${
                                      currentIndex === index ? "active" : ""
                                    }`}
                                    onClick={(event) =>
                                      selectProductImage(
                                        event,
                                        product.id,
                                        index
                                      )
                                    }
                                    aria-label={`Show image ${index + 1}`}
                                  />
                                ))}
                              </div>
                            </>
                          )}
                        </div>

                        <div className="mf-collection-info">
                          <h3>{productName}</h3>

                          {pricing.hasDiscount && (
                            <div className="mf-home-discount">
                              <span>{pricing.discount}% OFF</span>
                              <span>
                                SAVE ₹
                                {(pricing.originalPrice - pricing.finalPrice).toLocaleString("en-IN")}
                              </span>
                            </div>
                          )}

                          <div className="mf-collection-price mf-home-price-row">
                            <strong>
                              ₹{pricing.finalPrice.toLocaleString("en-IN")}
                            </strong>

                            {pricing.hasDiscount && (
                              <del>
                                ₹{pricing.originalPrice.toLocaleString("en-IN")}
                              </del>
                            )}
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>

                <div className="mf-collection-more">
                  <Link to="/shop" className="mf-button">
                    Explore all collections
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </>
            ) : (
              <div className="mf-collection-empty">
                <h3>
                  {products.length === 0
                    ? "Our collection is coming soon"
                    : `No ${selectedCollection} available yet`}
                </h3>

                <p>
                  {products.length === 0
                    ? "Beautiful styles will appear here as products are added to the store."
                    : "Please explore another collection to discover available styles."}
                </p>

                {selectedCollection !== "All" && (
                  <button
                    type="button"
                    className="mf-button"
                    onClick={() => setSelectedCollection("All")}
                  >
                    View all collections
                  </button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* EDITORIAL */}

        <section className="mf-editorial">
          <div className="mf-container mf-editorial-grid">
            <div className="mf-editorial-photo">
              <img src={images.editorial} alt="Indian fashion editorial" loading="lazy" />
            </div>

            <div className="mf-editorial-copy">
              <span className="mf-eyebrow">
                <Gem size={14} />
                OUR STYLE PHILOSOPHY
              </span>

              <h2>
                Tradition is beautiful. Your expression makes it yours.
              </h2>

              <p>
                Indian fashion has a language of its own: rich textures,
                thoughtful details, expressive colours and silhouettes
                that carry stories. We celebrate that heritage while
                embracing the confidence and individuality of modern dressing.
              </p>

              <div className="mf-editorial-note">
                <Flower2 size={25} />
                Dress for the moments that matter.
              </div>

              <Link to="/shop" className="mf-button mf-button-outline">
                Discover our style <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* OCCASIONS */}

        <section className="mf-occasions">
          <div className="mf-container">
            <SectionHeading
              eyebrow="DRESS FOR THE MOMENT"
              title="A style for every occasion"
              text="From intimate gatherings to grand celebrations, find inspiration for every chapter."
            />

            <div className="mf-occasion-grid">
              {occasions.map((item, index) => (
                <Link
                  to={item.link}
                  className="mf-occasion-card"
                  key={item.title}
                >
                  <img src={item.image} alt={item.title} loading="lazy" />

                  <div className="mf-occasion-copy">
                    <span>0{index + 1} / THE MOMENT</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                    <span className="mf-occasion-link">
                      Explore styles <ArrowRight size={14} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* CRAFT */}

        <section className="mf-craft">
          <div className="mf-container mf-craft-grid">
            <div className="mf-craft-copy">
              <span className="mf-eyebrow">
                <Scissors size={14} />
                DETAILS THAT MATTER
              </span>

              <h2>Beauty lives in the little details.</h2>

              <p>
                The charm of Indian clothing is often found in its details:
                the fall of a fabric, the character of a pattern and the
                finishing touches that bring a look together. Explore styles
                that celebrate the richness of Indian dressing.
              </p>

              <div className="mf-craft-points">
                <div className="mf-craft-point">
                  <Gem size={22} />
                  <h4>Beautiful details</h4>
                  <span>Design elements that catch the eye.</span>
                </div>

                <div className="mf-craft-point">
                  <Flower2 size={22} />
                  <h4>Timeless appeal</h4>
                  <span>Classic inspiration with a fresh feel.</span>
                </div>
              </div>
            </div>

            <div className="mf-craft-images">
              <img src={images.detail} alt="Fashion design details" loading="lazy" />
              <img src={images.fabric} alt="Indian fashion fabric" loading="lazy" />
            </div>
          </div>
        </section>

        {/* CAMPAIGN */}

        <section className="mf-campaign">
          <img src={images.campaign} alt="Mithi Fashion style inspiration" loading="lazy" />

          <div className="mf-campaign-copy">
            <span className="mf-eyebrow">THE MITHI EDIT</span>

            <h2>Make every occasion a little more memorable.</h2>

            <p>
              Find inspiration for celebrations, family gatherings and all
              the beautiful moments that deserve an outfit you love.
            </p>

            <Link to="/shop" className="mf-button">
              Explore styles <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* PROMISES */}

        <section className="mf-values">
          <div className="mf-container">
            <SectionHeading
              eyebrow="THE MITHI PROMISE"
              title="A thoughtful shopping experience"
              text="A few things we believe should always be part of your experience."
            />

            <div className="mf-value-grid">
              {promises.map((item) => {
                const Icon = item.icon;

                return (
                  <div className="mf-value" key={item.title}>
                    <div className="mf-value-icon">
                      <Icon size={23} />
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}

        <section className="mf-faq">
          <div className="mf-container">
            <SectionHeading
              eyebrow="A LITTLE HELP"
              title="Frequently asked questions"
              text="Some quick answers to help you explore Mithi Fashion Delhi."
            />

            <div className="mf-faq-wrap">
              {faqs.map((item, index) => (
                <div className="mf-faq-item" key={item.q}>
                  <button
                    className="mf-faq-question"
                    onClick={() => setOpenFaq(openFaq === index ? -1 : index)}
                    aria-expanded={openFaq === index}
                  >
                    {item.q}

                    <ChevronDown
                      size={20}
                      style={{
                        transform: openFaq === index ? "rotate(180deg)" : "rotate(0)",
                        transition: ".2s"
                      }}
                    />
                  </button>

                  {openFaq === index && (
                    <div className="mf-faq-answer">{item.a}</div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CONTACT */}

        <section className="mf-contact">
          <span className="mf-eyebrow">
            <Mail size={14} />
            WE WOULD LOVE TO HEAR FROM YOU
          </span>

          <h2>Let's find your next favourite look.</h2>

          <p>
            Have a question or need assistance? Get in touch with Mithi
            Fashion Delhi. We would be happy to help you with your enquiry.
          </p>

          <Link to="/contact" className="mf-button">
            Get in touch <ArrowUpRight size={16} />
          </Link>
        </section>

        <section className="mf-final">
          <div className="mf-brand-mark">Mithi Fashion Delhi</div>
          <p>Elegance in every expression</p>
        </section>
      </main>

      <Footer />
    </div>
  );
}

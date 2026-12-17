
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  MoveUpRight,
} from "lucide-react";

const slides = [
  {
    title: "Mithi Signature Edit",
    subtitle: "THE SIGNATURE COLLECTION",
    description:
      "Discover the signature style and distinctive elegance of Mithi Fashion Delhi.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR-mz6cOSL5BaNBQ8t3WuLzNvPiAzsnjhP0mCOOvSNHlNUaVfXg2J3hzSs&s=10",
    category: "all",
    number: "01",
  },
  {
    title: "Timeless Sarees",
    subtitle: "THE ART OF ELEGANCE",
    description:
      "Graceful drapes and beautiful details for moments that deserve something special.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRyhii9r9kG-tL4ZrygYgpLSvhhTo4F-msOICsb2fcrbjN7bKK8f8VBYyQ&s=10",
    category: "sarees",
    number: "02",
  },
  {
    title: "Designer Suits",
    subtitle: "EFFORTLESS SOPHISTICATION",
    description:
      "Discover beautiful styles inspired by the timeless charm of Indian fashion.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS06MaVxDYJPIyDHPllcqC5l19VnFLh9AuaEdLyL7Pc5EJmh4-HKLRbXOc&s=10",
    category: "suits",
    number: "03",
  },
  {
    title: "Beautiful Lehengas",
    subtitle: "MADE FOR CELEBRATIONS",
    description:
      "Celebrate special occasions with graceful silhouettes and statement style.",
    image:
      "https://odhni.com/cdn/shop/files/3_b62b3350-fc4c-458c-acb4-a02cc4f6f774.png?v=1767946516",
    category: "lehengas",
    number: "04",
  },
  {
    title: "Elegant Kurtis",
    subtitle: "YOUR EVERYDAY ELEGANCE",
    description:
      "Fresh, versatile styles that bring comfort and elegance together.",
    image:
      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9rN_iV4hQstx9o-DivgOn1bt0LZfCJeKz0KPZ-To_xA&s=10",
    category: "all",
    number: "05",
  },
];

export default function Hero() {
  const [active, setActive] = useState(0);
  const slide = slides[active];

  const next = () => {
    setActive((current) => (current + 1) % slides.length);
  };

  const prev = () => {
    setActive((current) =>
      (current - 1 + slides.length) % slides.length
    );
  };

  useEffect(() => {
    const timer = window.setInterval(next, 5000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative isolate min-h-[680px] overflow-hidden bg-[#2b101b] text-white md:min-h-[740px] lg:min-h-[790px]">

      {/* Background details */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-40 top-20 h-[450px] w-[450px] rounded-full bg-[#762d43]/20 blur-[120px]" />
        <div className="absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full bg-[#a36b46]/10 blur-[120px]" />
        <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.2)_1px,transparent_1px)] [background-size:65px_65px]" />
      </div>

      {/* Model image */}
      <div
        key={`image-${active}`}
        className="absolute inset-y-0 right-0 flex w-full items-center justify-center md:w-[61%] animate-[fadeIn_0.8s_ease]"
      >
        <img
          src={slide.image}
          alt={slide.title}
          className="h-full w-full object-contain object-center md:object-right"
        />
      </div>

      {/* Image overlay */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#2b101b] via-[#2b101b]/90 to-[#2b101b]/10" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#2b101b]/60 via-transparent to-[#2b101b]/20" />

      {/* Decorative frame */}
      <div className="pointer-events-none absolute right-5 top-5 hidden h-[calc(100%-40px)] w-[45%] border border-[#d9b77f]/20 md:block lg:right-10 lg:w-[48%]" />

      {/* Main content */}
      <div className="relative z-20 mx-auto flex min-h-[680px] max-w-[1500px] items-center px-6 py-24 sm:px-10 md:min-h-[740px] md:px-16 lg:min-h-[790px] lg:px-24">

        <div
          key={`content-${active}`}
          className="w-full max-w-[600px] animate-[fadeIn_0.7s_ease]"
        >
          {/* Collection label */}
          <div className="mb-8 flex items-center gap-4">
            <span className="h-px w-12 bg-[#d8b47d]" />
            <span className="text-[10px] font-semibold tracking-[0.38em] text-[#e6c99d] sm:text-xs">
              {slide.subtitle}
            </span>
          </div>

          {/* Heading */}
          <h1 className="max-w-[600px] font-serif text-[48px] font-normal leading-[1.08] tracking-[-0.04em] sm:text-6xl md:text-7xl lg:text-[88px]">
            {slide.title.split(" ").map((word, index) => (
              <span
                key={index}
                className={
                  index === slide.title.split(" ").length - 1
                    ? "block italic text-[#e4c397]"
                    : "block"
                }
              >
                {word}
              </span>
            ))}
          </h1>

          {/* Description */}
          <p className="mt-7 max-w-[390px] text-sm leading-8 text-white/75 sm:text-base">
            {slide.description}
          </p>

          {/* CTA */}
          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link
              to={`/shop?category=${slide.category}`}
              className="group inline-flex items-center gap-5 bg-[#dfbd8d] px-7 py-4 text-[10px] font-bold tracking-[0.19em] text-[#32121e] transition duration-300 hover:bg-white sm:px-9"
            >
              EXPLORE COLLECTION
              <MoveUpRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>

            <span className="flex items-center gap-2 text-[10px] tracking-[0.18em] text-white/60">
              <Sparkles size={14} className="text-[#dfbd8d]" />
              CURATED WITH ELEGANCE
            </span>
          </div>

          {/* Brand signature */}
          <div className="mt-16 flex items-center gap-4">
            <span className="h-px w-9 bg-white/30" />
            <span className="text-[9px] font-medium tracking-[0.35em] text-white/60">
              MITHI FASHION DELHI
            </span>
          </div>
        </div>
      </div>

      {/* Slide number */}
      <div className="absolute right-7 top-8 z-30 flex items-center gap-3 sm:right-12 md:right-20">
        <span className="font-serif text-2xl text-[#e4c397]">
          {slide.number}
        </span>
        <span className="h-px w-8 bg-white/30" />
        <span className="text-xs tracking-widest text-white/50">
          05
        </span>
      </div>

      {/* Bottom controls */}
      <div className="absolute bottom-8 left-6 right-6 z-30 flex items-center justify-between sm:left-10 sm:right-10 md:left-16 md:right-20 lg:left-24">

        {/* Indicators */}
        <div className="flex items-center gap-3">
          {slides.map((item, index) => (
            <button
              key={item.number}
              onClick={() => setActive(index)}
              aria-label={`Show ${item.title}`}
              aria-current={active === index ? "true" : undefined}
              className={`h-[3px] transition-all duration-500 ${
                active === index
                  ? "w-12 bg-[#e4c397]"
                  : "w-6 bg-white/35 hover:bg-white/80"
              }`}
            />
          ))}
        </div>

        {/* Navigation */}
        <div className="flex gap-2">
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="flex h-11 w-11 items-center justify-center border border-white/30 text-white transition hover:border-[#dfbd8d] hover:bg-[#dfbd8d] hover:text-[#32121e]"
          >
            <ArrowLeft size={17} />
          </button>

          <button
            onClick={next}
            aria-label="Next slide"
            className="flex h-11 w-11 items-center justify-center border border-white/30 text-white transition hover:border-[#dfbd8d] hover:bg-[#dfbd8d] hover:text-[#32121e]"
          >
            <ArrowRight size={17} />
          </button>
        </div>
      </div>
    </section>
  );
}

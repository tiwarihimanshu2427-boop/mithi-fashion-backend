import { useEffect, useState } from "react";
import { Search, UserRound, Heart, ShoppingBag, Menu, X, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import logo from "../assets/New Mithi Fashion Delhi Logo.png";

const navItems = [
  { name: "HOME", href: "/" },
  { name: "OUR COLLECTION", href: "/shop" },
  { name: "SAREES", href: "/shop?category=Sarees" },
  { name: "SUITS", href: "/shop?category=Suits" },
  { name: "LEHENGAS", href: "/shop?category=Lehengas" },
  { name: "KURTIS", href: "/shop?category=Kurtis" },
  { name: "CONTACT US", href: "/contact" },
];

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    const updateCount = () => {
      try {
        const cart = JSON.parse(localStorage.getItem("mithi-cart") || "[]");
        setCartCount(cart.reduce((sum, item) => sum + Number(item.quantity || 1), 0));
      } catch { setCartCount(0); }
    };
    updateCount();
    window.addEventListener("storage", updateCount);
    window.addEventListener("mithi-cart-updated", updateCount);
    return () => {
      window.removeEventListener("storage", updateCount);
      window.removeEventListener("mithi-cart-updated", updateCount);
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-[#fffaf5] text-[#541927] shadow-[0_2px_12px_rgba(60,20,30,0.06)]">
      <div className="flex h-8 items-center justify-center bg-[#541927] px-2 text-center text-[9px] font-semibold tracking-[0.18em] text-[#f0d5a0] sm:text-[10px]">
        DISCOVER TIMELESS ELEGANCE AT MITHI FASHION
      </div>
      <div className="mx-auto max-w-[1600px] px-4 sm:px-7 xl:px-12">
        <div className="flex h-[76px] items-center justify-between gap-4 lg:h-[86px]">
          <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 lg:hidden" aria-label="Toggle navigation">
            {mobileOpen ? <X size={22}/> : <Menu size={22}/>}
          </button>
          <Link to="/" className="shrink-0">
            <img src={logo} alt="Mithi Fashion Delhi" className="h-[65px] w-[115px] object-contain sm:w-[145px] lg:w-[185px]"/>
          </Link>
          <nav className="hidden flex-1 items-center justify-center gap-4 lg:flex xl:gap-7">
            {navItems.map(item => <Link key={item.name} to={item.href} className="whitespace-nowrap text-[9px] font-semibold hover:text-[#b18a50] xl:text-[10px]">{item.name}</Link>)}
          </nav>
          <div className="flex shrink-0 items-center gap-3 sm:gap-4 lg:gap-5">
            <Link to="/search" aria-label="Search"><Search size={21} strokeWidth={1.7}/></Link>
            <Link to="/account" aria-label="Account" className="hidden sm:block"><UserRound size={21} strokeWidth={1.7}/></Link>
            <Link to="/wishlist" aria-label="Wishlist"><Heart size={22} strokeWidth={1.7}/></Link>
            <Link to="/cart" aria-label="Shopping bag" className="relative">
              <ShoppingBag size={22} strokeWidth={1.7}/>
              <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#bd9456] px-1 text-[9px] text-white">{cartCount}</span>
            </Link>
          </div>
        </div>
        {mobileOpen && (
          <nav className="border-t border-[#eee3d8] bg-[#fffaf5] px-5 py-2 lg:hidden">
            {navItems.map(item => <Link key={item.name} to={item.href} onClick={() => setMobileOpen(false)} className="flex items-center justify-between border-b border-[#eee3d8] py-3 text-[11px] tracking-wider">{item.name}<ArrowRight size={14}/></Link>)}
            <Link to="/account" onClick={() => setMobileOpen(false)} className="block border-b border-[#eee3d8] py-3 text-[11px]">MY ACCOUNT</Link>
          </nav>
        )}
      </div>
    </header>
  );
}



import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const Footer = () => {
  const socialLinks = [
    { name: "Instagram", url: "https://instagram.com/" },
    { name: "Facebook", url: "https://facebook.com/" },
    { name: "YouTube", url: "https://youtube.com/" }
  ];

  return (
    <footer className="site-footer">
      <div className="footer-grid">
        <div>
          <Link to="/" className="inline-block">
            <h2 className="font-serif text-4xl tracking-[0.16em]">
              MITHI
            </h2>
            <p className="mt-2 text-[10px] tracking-[0.45em] text-[#d6b17c]">
              FASHION DELHI
            </p>
          </Link>

          <p className="footer-copy">
            Discover timeless Indian elegance with beautifully curated
            fashion for every occasion. A celebration of tradition,
            confidence and contemporary style.
          </p>
        </div>

        <div>
          <h4>EXPLORE</h4>
          <Link to="/">Home</Link>
          <Link to="/shop">Shop Collections</Link>
          <Link to="/shop">Sarees</Link>
          <Link to="/shop">Designer Suits</Link>
          <Link to="/shop">Lehengas</Link>
        </div>

        <div>
          <h4>CUSTOMER CARE</h4>
          <Link to="/contact">Contact Us</Link>
          <Link to="/contact">Shipping Information</Link>
          <Link to="/contact">Returns & Exchange</Link>
          <Link to="/contact">Customer Support</Link>
        </div>

        <div>
          <h4>STAY CONNECTED</h4>
          <p className="footer-copy mt-0">
            Follow Mithi Fashion Delhi for collection updates and
            fashion inspiration.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            {socialLinks.map(({ name, url }) => (
              <a
                key={name}
                href={url}
                target="_blank"
                rel="noreferrer"
                className="border border-[#a77c4a] px-3 py-2 text-xs text-[#e6c18f] transition hover:bg-[#d6b17c] hover:text-[#35101d]"
              >
                {name}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="footer-bottom flex flex-col items-center justify-between gap-4 md:flex-row">
        <p>
          © {new Date().getFullYear()} Mithi Fashion Delhi. All Rights Reserved.
        </p>

        <Link to="/" className="flex items-center gap-2 hover:text-[#e6c18f]">
          CRAFTED FOR TIMELESS ELEGANCE
          <ArrowUpRight size={13} />
        </Link>
      </div>
    </footer>
  );
};

export default Footer;

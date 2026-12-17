
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  Mail,
  MapPin,
  Clock,
  Send,
  Sparkles,
} from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function Contact() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const subject = encodeURIComponent(
      form.subject || "Customer Enquiry - Mithi Fashion Delhi"
    );

    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\n\nMessage:\n${form.message}`
    );

    window.location.href =
      `mailto:contact@mithifashion.com?subject=${subject}&body=${body}`;

    setSubmitted(true);
  };

  const contactItems = [
    {
      icon: Mail,
      label: "WRITE TO US",
      title: "Email Enquiries",
      detail: "contact@mithifashion.com",
      description: "For product and general enquiries.",
      link: "mailto:contact@mithifashion.com",
    },
    {
      icon: MapPin,
      label: "OUR LOCATION",
      title: "Delhi, India",
      detail: "Mithi Fashion Delhi",
      description: "Discover our world of ethnic fashion.",
      link: null,
    },
    {
      icon: Clock,
      label: "WE ARE HERE",
      title: "Customer Support",
      detail: "We would love to hear from you.",
      description: "Send us your enquiry using the form.",
      link: null,
    },
  ];

  return (
    <>
      <Header />

      <main className="overflow-hidden bg-[#fffdf9] text-[#35101d]">

        {/* HERO */}
        <section className="relative bg-[#35101d] px-6 py-24 text-center text-white sm:py-32">
          <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,.2)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.2)_1px,transparent_1px)] [background-size:65px_65px]" />

          <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-[#a77b4e]/20 blur-[100px]" />
          <div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-[#a77b4e]/20 blur-[100px]" />

          <div className="relative mx-auto max-w-4xl">
            <div className="mb-7 flex items-center justify-center gap-3">
              <span className="h-px w-10 bg-[#dfbd8d]" />
              <span className="text-[10px] tracking-[0.4em] text-[#dfbd8d]">
                WE WOULD LOVE TO HEAR FROM YOU
              </span>
              <span className="h-px w-10 bg-[#dfbd8d]" />
            </div>

            <h1 className="font-serif text-5xl leading-tight sm:text-7xl lg:text-8xl">
              Let's Start a
              <span className="block italic text-[#dfbd8d]">
                Conversation.
              </span>
            </h1>

            <p className="mx-auto mt-7 max-w-xl text-sm leading-8 text-white/70 sm:text-base">
              Have a question about our collections or need assistance?
              We are here to make your experience with Mithi Fashion special.
            </p>

            <div className="mt-10 flex items-center justify-center gap-2 text-[10px] tracking-[0.25em] text-white/50">
              <Link to="/" className="transition hover:text-[#dfbd8d]">
                HOME
              </Link>
              <span>/</span>
              <span className="text-[#dfbd8d]">CONTACT</span>
            </div>
          </div>
        </section>

        {/* INTRO AND CONTACT DETAILS */}
        <section className="px-6 py-20 sm:px-10 lg:px-20 lg:py-28">
          <div className="mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-2 lg:gap-24">

            <div>
              <div className="mb-6 flex items-center gap-3">
                <span className="h-px w-10 bg-[#a77b4e]" />
                <span className="text-[10px] font-semibold tracking-[0.35em] text-[#a77b4e]">
                  GET IN TOUCH
                </span>
              </div>

              <h2 className="font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">
                Every beautiful
                <span className="block italic text-[#a77b4e]">
                  connection begins here.
                </span>
              </h2>

              <p className="mt-7 max-w-lg text-sm leading-8 text-[#755e60]">
                At Mithi Fashion Delhi, we believe that every detail matters.
                Whether you are exploring our collections or looking for
                assistance, we would be delighted to connect with you.
              </p>

              <div className="mt-10 space-y-5">
                {contactItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div
                      key={item.label}
                      className="group flex gap-5 border-b border-[#eadfd5] pb-6"
                    >
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#f5eee6] text-[#8b5b48] transition duration-300 group-hover:bg-[#35101d] group-hover:text-[#dfbd8d]">
                        <Icon size={21} strokeWidth={1.5} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-[9px] font-semibold tracking-[0.25em] text-[#a77b4e]">
                          {item.label}
                        </p>

                        <h3 className="mt-1 font-serif text-xl">
                          {item.title}
                        </h3>

                        {item.link ? (
                          <a
                            href={item.link}
                            className="mt-1 inline-block break-all text-sm text-[#755e60] transition hover:text-[#a77b4e]"
                          >
                            {item.detail}
                          </a>
                        ) : (
                          <p className="mt-1 text-sm text-[#755e60]">
                            {item.detail}
                          </p>
                        )}

                        <p className="mt-1 text-xs text-[#9b8581]">
                          {item.description}
                        </p>
                      </div>

                      {item.link && (
                        <a
                          href={item.link}
                          aria-label={`Contact via ${item.title}`}
                          className="mt-2 text-[#a77b4e]"
                        >
                          <ArrowUpRight size={19} />
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* CONTACT FORM */}
            <div className="relative">
              <div className="absolute -right-4 -top-4 h-full w-full border border-[#dfbd8d]/60" />

              <div className="relative bg-[#f5eee6] p-7 sm:p-10 lg:p-12">
                <div className="mb-9">
                  <div className="mb-4 flex items-center gap-2 text-[#a77b4e]">
                    <Sparkles size={15} />
                    <span className="text-[9px] font-semibold tracking-[0.3em]">
                      SEND AN ENQUIRY
                    </span>
                  </div>

                  <h2 className="font-serif text-4xl">
                    Tell us what's on your mind.
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-[#806c68]">
                    Fill in the details below and get in touch with our team.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                  {/* NAME */}
                  <div>
                    <label className="mb-2 block text-[9px] font-bold tracking-[0.2em] text-[#755e60]">
                      YOUR NAME *
                    </label>

                    <input
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      placeholder="Enter your full name"
                      className="w-full border-b border-[#d9c9bd] bg-transparent px-0 py-3 text-sm outline-none transition placeholder:text-[#b5a39b] focus:border-[#8b5b48]"
                    />
                  </div>

                  {/* EMAIL AND PHONE */}
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-[9px] font-bold tracking-[0.2em] text-[#755e60]">
                        EMAIL ADDRESS *
                      </label>

                      <input
                        type="email"
                        name="email"
                        value={form.email}
                        onChange={handleChange}
                        required
                        placeholder="Your email"
                        className="w-full border-b border-[#d9c9bd] bg-transparent px-0 py-3 text-sm outline-none transition placeholder:text-[#b5a39b] focus:border-[#8b5b48]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-[9px] font-bold tracking-[0.2em] text-[#755e60]">
                        PHONE NUMBER
                      </label>

                      <input
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="Your phone number"
                        className="w-full border-b border-[#d9c9bd] bg-transparent px-0 py-3 text-sm outline-none transition placeholder:text-[#b5a39b] focus:border-[#8b5b48]"
                      />
                    </div>
                  </div>

                  {/* SUBJECT */}
                  <div>
                    <label className="mb-2 block text-[9px] font-bold tracking-[0.2em] text-[#755e60]">
                      SUBJECT
                    </label>

                    <input
                      type="text"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      placeholder="How can we help you?"
                      className="w-full border-b border-[#d9c9bd] bg-transparent px-0 py-3 text-sm outline-none transition placeholder:text-[#b5a39b] focus:border-[#8b5b48]"
                    />
                  </div>

                  {/* MESSAGE */}
                  <div>
                    <label className="mb-2 block text-[9px] font-bold tracking-[0.2em] text-[#755e60]">
                      YOUR MESSAGE *
                    </label>

                    <textarea
                      name="message"
                      value={form.message}
                      onChange={handleChange}
                      required
                      rows="4"
                      placeholder="Write your message here..."
                      className="w-full resize-none border-b border-[#d9c9bd] bg-transparent px-0 py-3 text-sm outline-none transition placeholder:text-[#b5a39b] focus:border-[#8b5b48]"
                    />
                  </div>

                  {/* SUBMIT */}
                  <button
                    type="submit"
                    className="group flex w-full items-center justify-between bg-[#35101d] px-7 py-5 text-[10px] font-bold tracking-[0.22em] text-white transition duration-300 hover:bg-[#5a2938]"
                  >
                    SEND YOUR MESSAGE

                    <Send
                      size={17}
                      className="text-[#dfbd8d] transition-transform group-hover:translate-x-1"
                    />
                  </button>

                  {submitted && (
                    <p className="text-xs leading-6 text-[#755e60]">
                      Your email application should open with your enquiry.
                      Please send the email to complete your enquiry.
                    </p>
                  )}
                </form>

                <p className="mt-7 text-center text-[9px] tracking-[0.16em] text-[#9b8581]">
                  MITHI FASHION DELHI · MADE WITH ELEGANCE
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* BRAND STRIP */}
        <section className="bg-[#35101d] px-6 py-16 text-center text-white">
          <div className="mx-auto max-w-3xl">
            <Sparkles className="mx-auto mb-5 text-[#dfbd8d]" size={22} />

            <p className="text-[9px] tracking-[0.4em] text-[#dfbd8d]">
              MITHI FASHION DELHI
            </p>

            <h2 className="mt-5 font-serif text-3xl leading-tight sm:text-5xl">
              Elegance is in every detail.
            </h2>

            <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/60">
              Thank you for being a part of our journey. We look forward
              to connecting with you.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 border border-[#dfbd8d] px-7 py-4 text-[10px] font-semibold tracking-[0.2em] text-[#dfbd8d] transition hover:bg-[#dfbd8d] hover:text-[#35101d]"
            >
              EXPLORE COLLECTION
              <ArrowRight size={15} />
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

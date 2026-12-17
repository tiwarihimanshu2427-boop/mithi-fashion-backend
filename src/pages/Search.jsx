import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search as SearchIcon, ArrowRight } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function Search() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const submit = (event) => {
    event.preventDefault();
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <>
      <Header />
      <main className="min-h-[65vh] bg-[#fffdf9] px-5 py-20 text-center text-[#541927]">
        <p className="text-xs tracking-[0.3em] text-[#a77b4e]">FIND YOUR STYLE</p>
        <h1 className="mt-4 font-serif text-4xl md:text-6xl">Search Mithi</h1>
        <form onSubmit={submit} className="mx-auto mt-10 flex max-w-2xl border border-[#dfd0c2] bg-white p-2">
          <SearchIcon className="ml-3 mt-3 shrink-0" size={20}/>
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search sarees, suits, kurtis..." className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none"/>
          <button className="flex items-center gap-2 bg-[#541927] px-5 text-xs tracking-widest text-white">SEARCH <ArrowRight size={15}/></button>
        </form>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          {["Sarees", "Suits", "Lehengas", "Kurtis"].map(item => (
            <button key={item} onClick={() => navigate(`/shop?category=${item.toLowerCase()}`)} className="border border-[#dfd0c2] px-5 py-3 text-xs hover:bg-[#541927] hover:text-white">{item}</button>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}

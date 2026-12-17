import { useState } from "react";
import { UserRound } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";

export default function Account() {
  const [mode, setMode] = useState("login");
  const [notice, setNotice] = useState("");

  const submit = (event) => {
    event.preventDefault();
    setNotice("Account login will be activated after the customer authentication backend is connected.");
  };

  return (
    <>
      <Header />
      <main className="flex min-h-[65vh] items-center justify-center bg-[#f8f3ed] px-5 py-16 text-[#541927]">
        <section className="w-full max-w-md bg-white p-7 shadow-sm md:p-10">
          <UserRound size={30} className="mx-auto text-[#a77b4e]"/>
          <p className="mt-5 text-center text-[10px] tracking-[0.3em] text-[#a77b4e]">WELCOME TO MITHI</p>
          <h1 className="mt-3 text-center font-serif text-4xl">{mode === "login" ? "My Account" : "Create Account"}</h1>
          <div className="mt-7 flex border-b border-[#eadfd4]">
            <button onClick={() => {setMode("login");setNotice("");}} className={`flex-1 pb-3 text-xs ${mode === "login" ? "border-b-2 border-[#541927] font-bold" : "text-gray-400"}`}>SIGN IN</button>
            <button onClick={() => {setMode("register");setNotice("");}} className={`flex-1 pb-3 text-xs ${mode === "register" ? "border-b-2 border-[#541927] font-bold" : "text-gray-400"}`}>REGISTER</button>
          </div>
          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "register" && <input required placeholder="Full name" className="w-full border border-[#e5d8cb] px-4 py-3 text-sm outline-none"/>}
            <input required type="email" placeholder="Email address" className="w-full border border-[#e5d8cb] px-4 py-3 text-sm outline-none"/>
            <input required type="password" minLength="6" placeholder="Password" className="w-full border border-[#e5d8cb] px-4 py-3 text-sm outline-none"/>
            <button className="w-full bg-[#541927] py-4 text-xs tracking-widest text-white">{mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}</button>
          </form>
          {notice && <p className="mt-5 bg-[#f8f3ed] p-3 text-xs leading-6 text-[#79505a]">{notice}</p>}
          <p className="mt-6 text-center text-xs text-gray-400">Your account and order history will appear here once account services are connected.</p>
        </section>
      </main>
      <Footer />
    </>
  );
}

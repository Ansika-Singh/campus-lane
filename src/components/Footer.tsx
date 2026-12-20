"use client";

export function Footer({ dark = false }: { dark?: boolean }) {
  return (
    <footer
      className={`px-4 py-3 text-center text-[11px] leading-snug border-t ${
        dark
          ? "bg-[#231F20] text-[#d9cfc7] border-[#3B2F2A]"
          : "bg-[#FFF1E6]/60 text-[#5C534F] border-[#EAD9CC]"
      }`}
    >
      Student concept by Team Pixel Pirates. Not an official Swiggy product.
      Simulated data.
    </footer>
  );
}

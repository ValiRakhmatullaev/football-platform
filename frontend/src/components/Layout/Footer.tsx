import React from "react";

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-[#0077CC] via-[#003087] to-[#000000] text-white shadow-2xl">
      <div className="max-w-7xl mx-auto px-6 py-6 text-center">
        <p className="text-sm font-medium animate-fade-in">
          © {new Date().getFullYear()} Football Platform. Все права защищены.
        </p>
      </div>
    </footer>
  );
}
import React from "react";
import { Link, useLocation } from "react-router-dom";

export default function Header() {
  const location = useLocation();

  const navLink = (to: string, label: string) => (
    <Link
      to={to}
      className={`relative group hover:text-[#FFC107] transition-all duration-300 ${
        location.pathname === to ? "text-[#FFC107] font-semibold" : "text-white"
      } font-poppins`}
    >
      {label}
      <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[#FFC107] group-hover:w-full transition-all duration-300"></span>
    </Link>
  );

  return (
    <header className="fixed top-0 left-0 w-full bg-gradient-to-r from-[#0077CC] via-[#003087] to-[#000000] text-white z-50 shadow-2xl rounded-b-2xl overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <div className="font-poppins font-extrabold text-3xl flex items-center gap-3">
          <span className="text-3xl">⚽</span>
          <span className="bg-gradient-to-r from-[#FFC107] to-[#FFD700] bg-clip-text text-transparent">
            Football Hub
          </span>
        </div>
        <nav className="flex space-x-8">
          {navLink("/", "Таблица")}
          {navLink("/stats", "Статистика")}
          {navLink("/leagues", "Лиги")}
          {navLink("/teams", "Команды")}
          {navLink("/players", "Игроки")}
          {navLink("/matches", "Матчи")}
        </nav>
      </div>
    </header>
  );
}
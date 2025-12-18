import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Table from "./pages/Table"; // ✅ новая страница
import Leagues from "./pages/Leagues";
import Teams from "./pages/Teams";
import Players from "./pages/Players";
import Matches from "./pages/Matches";
import Playerstat from "./pages/Playerstat"; // Исправлено на Playerstat с маленькой "s"

import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer"; // Убедитесь, что файл существует

function App() {
  return (
    <Router>
      <div className="flex flex-col min-h-screen bg-white">
        <Header />

        <main className="flex-grow pt-[80px] pb-10">
          <div className="max-w-7xl mx-auto px-6 w-full">
            <Routes>
              <Route path="/" element={<Table />} /> {/* ✅ дефолт */}
              <Route path="/leagues" element={<Leagues />} />
              <Route path="/teams" element={<Teams />} />
              <Route path="/players" element={<Players />} />
              <Route path="/matches" element={<Matches />} />
              <Route path="/stats" element={<Playerstat />} /> {/* Исправлено на Playerstat */}
            </Routes>
          </div>
        </main>

        <Footer />
      </div>
    </Router>
  );
}

export default App;
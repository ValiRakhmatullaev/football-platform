import Navbar from "../components/Navbar";
import Hero from "../components/Hero";

export default function Home() {
  return (
    <div>
      <Navbar />
      <Hero />
      <section className="py-12 bg-white">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 px-4">
          <div className="p-6 bg-white rounded-xl shadow-lg hover:shadow-2xl transition">
            <h2 className="text-xl font-semibold text-purple-700">Teams</h2>
            <p className="text-gray-600 mt-2">Посмотреть все команды</p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-lg hover:shadow-2xl transition">
            <h2 className="text-xl font-semibold text-purple-700">Players</h2>
            <p className="text-gray-600 mt-2">Статистика игроков</p>
          </div>
          <div className="p-6 bg-white rounded-xl shadow-lg hover:shadow-2xl transition">
            <h2 className="text-xl font-semibold text-purple-700">Matches</h2>
            <p className="text-gray-600 mt-2">Результаты и расписание</p>
          </div>
        </div>
      </section>
    </div>
  );
}

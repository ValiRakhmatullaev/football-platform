export default function Hero() {
  return (
    <section
      className="h-screen bg-cover bg-center relative flex items-center justify-center"
      style={{ backgroundImage: "url('/hero.jpg')" }}
    >
      <div className="absolute inset-0 bg-black/60"></div>
      <h1 className="relative text-white text-5xl font-bold text-center">
        Welcome to Football Platform
      </h1>
    </section>
  );
}

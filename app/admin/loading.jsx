// Kerangka abu-abu selama data diambil, supaya sentuhan langsung terasa
export default function Memuat() {
  return (
    <div role="status" className="motion-safe:animate-pulse">
      <span className="sr-only">Memuat</span>
      <div className="mb-4 h-36 rounded-3xl bg-tinta/8 lg:rounded-lg" />
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="mb-3 h-20 rounded-2xl bg-tinta/6 lg:rounded" />
      ))}
    </div>
  );
}

import { Lambang } from "@/components/landing/Logo";

export default function BingkaiFormulir({ children }) {
  return (
    <main
      data-aplikasi
      className="min-h-dvh bg-kabut px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-16 md:px-8"
    >
      <div className="mx-auto max-w-3xl">
        <p className="mb-6 flex items-center gap-2.5 text-xl font-bold tracking-[-0.03em]">
          <Lambang className="size-9" />
          Reka
        </p>
        {children}
      </div>
    </main>
  );
}

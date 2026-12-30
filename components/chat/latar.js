// Latar obrolan: warna hangat dengan coretan tipis bertema pernikahan
const coretan = encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="220" fill="none" stroke="#b80f3a" stroke-opacity=".13" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="34" cy="38" r="12"/><circle cx="48" cy="38" r="12"/><path d="M30 24l4-6 4 6z"/><path d="M118 30h34v24h-34zM118 30l17 14 17-14"/><path d="M196 92c-8-7-13-11-13-17a7 7 0 0 1 13-4 7 7 0 0 1 13 4c0 6-5 10-13 17z"/><path d="M74 110c0-8 12-8 12 0 8 0 8 12 0 12 0 8-12 8-12 0-8 0-8-12 0-12z"/><circle cx="80" cy="116" r="3"/><path d="M20 172h30v26H20zM16 162h38v10H16zM35 162v36M35 162c-14-2-12-14-4-12 4 1 4 8 4 12 0-4 0-11 4-12 8-2 10 10-4 12z"/><path d="M128 120v28a6 6 0 1 1-4-6v-20l20-5v26a6 6 0 1 1-4-6v-20"/><path d="M112 190c12-14 28-14 40 0M124 178c-2-8 4-12 8-14 4 2 10 6 8 14M176 168l3 7 7 1-5 5 1 8-6-4-7 4 2-8-6-5 8-1z"/><path d="M84 66l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM166 128l1 4 4 1-4 2-1 4-2-4-4-2 4-1z"/></svg>`,
);
export const LATAR_CHAT = {
  background: `url("data:image/svg+xml,${coretan}") 0 0 / 220px, linear-gradient(165deg, #fff0d4 0%, #ffe1e5 48%, #e3ecff 100%)`,
};

// Bar atas chat, warnanya sama di halaman admin dan pelanggan
export const BAR_CHAT =
  "bg-linear-to-r from-ceri-tua via-ceri to-[#cf3a3a] text-white";
export const IKON_BAR =
  "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full transition-colors hover:bg-white/15 active:bg-white/25 outline-offset-0 focus-visible:outline-3 focus-visible:outline-white";

"use client";

import {
  Clock3,
  Hand,
  Heart,
  PartyPopper,
  Smile,
  UtensilsCrossed,
} from "lucide-react";
import { useState } from "react";
import { FOKUS } from "@/components/landing/gaya";

const KUNCI = "reka-emoji";
const BANYAK = 24;

const KELOMPOK = [
  [
    "wajah",
    "Wajah",
    Smile,
    "😀 😃 😄 😁 😆 😅 😂 🤣 🥲 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😋 😛 😜 🤪 🤗 🤭 🤫 🤔 🫡 🤐 😐 😑 😶 😏 😒 🙄 😬 😪 😴 😷 🤒 🥳 😎 🤓 🧐 😕 😟 🙁 😮 😯 😲 😳 🥺 🥹 😦 😨 😰 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤯",
  ],
  [
    "tangan",
    "Tangan dan orang",
    Hand,
    "👍 👎 👌 🤌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 👋 🤝 🙏 👏 🙌 🫶 👐 🤲 💪 ✊ 👊 ✍️ 💅 🤳 👀 🙋 🙋‍♂️ 🙆 🙅 🤷 🤷‍♂️ 🤦 🤦‍♂️ 🙇 🧕 👳 👰 🤵 👩‍❤️‍👨 👪 👶 🚶 🏃",
  ],
  [
    "hati",
    "Hati",
    Heart,
    "❤️ 🩷 🧡 💛 💚 💙 🩵 💜 🤎 🖤 🩶 🤍 💕 💞 💓 💗 💖 💘 💝 💟 ❣️ 💔 ❤️‍🔥 💌 💋 ✨ ⭐ 🌟 💫 🔥 💯 ✅ ❌ ❓ ❗ ⚠️",
  ],
  [
    "pesta",
    "Pernikahan",
    PartyPopper,
    "💍 💒 🎉 🎊 🎈 🎁 🎀 🪅 💐 🌸 🌷 🌹 🌺 🌻 🌼 🪷 🌿 🍃 🌙 ☀️ 🌈 ☔ 📸 📷 🎥 🎵 🎶 🎤 🎸 💃 🕺 👗 👔 👠 👑 📅 ⏰ 📍 🗺️ 🕌 ⛪ 🏠 🚗 ✈️ 💸 💳 🧾 📱 💻 📩",
  ],
  [
    "makan",
    "Makanan dan hewan",
    UtensilsCrossed,
    "🍽️ 🍚 🍛 🍜 🍲 🍢 🍡 🍗 🥘 🥗 🌶️ 🥥 🍌 🍉 🍓 🥭 🍰 🎂 🧁 🍩 🍪 🍫 🍦 ☕ 🍵 🧋 🥤 🐱 😺 😹 😻 🙀 🐶 🐰 🐼 🐻 🐥 🦋 🐢 🐟",
  ],
].map(([id, nama, Ikon, isi]) => ({ id, nama, Ikon, isi: isi.split(" ") }));

const terakhir = () => {
  try {
    return (localStorage.getItem(KUNCI) ?? "").split(" ").filter(Boolean);
  } catch {
    return [];
  }
};

// Yang pernah dipakai muncul lebih dulu
export default function PilihEmoji({ onPilih }) {
  const [sering] = useState(terakhir);
  const [buka, setBuka] = useState(sering.length ? "sering" : "wajah");
  const semua = [
    ...(sering.length
      ? [{ id: "sering", nama: "Terakhir dipakai", Ikon: Clock3, isi: sering }]
      : []),
    ...KELOMPOK,
  ];
  const kini = semua.find((k) => k.id === buka);
  const pilih = (e) => {
    onPilih(e);
    try {
      localStorage.setItem(
        KUNCI,
        [e, ...terakhir().filter((x) => x !== e)].slice(0, BANYAK).join(" "),
      );
    } catch {
      // Penyimpanan ditutup browser: cukup tidak diingat
    }
  };
  return (
    <div className="border-t border-garis bg-white">
      <div role="group" aria-label="Kelompok emoji" className="flex px-2 pt-1">
        {semua.map(({ id, nama, Ikon }) => (
          <button
            key={id}
            type="button"
            aria-label={nama}
            aria-pressed={buka === id}
            // Papan ketik dan letak kursor di kolom pesan tidak hilang
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => setBuka(id)}
            className={`grid min-h-11 flex-1 cursor-pointer place-items-center border-b-2 transition-colors ${buka === id ? "border-ceri text-ceri" : "border-transparent text-redup hover:text-tinta"} ${FOKUS}`}
          >
            <Ikon aria-hidden="true" size={21} />
          </button>
        ))}
      </div>
      <div
        key={buka}
        className="grid h-52 grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] content-start overflow-y-auto overscroll-contain p-2"
      >
        {kini.isi.map((e) => (
          <button
            key={e}
            type="button"
            onMouseDown={(x) => x.preventDefault()}
            onClick={() => pilih(e)}
            className={`grid h-11 cursor-pointer place-items-center rounded-lg text-[26px] leading-none transition-transform hover:bg-kabut active:scale-90 ${FOKUS}`}
          >
            {e}
          </button>
        ))}
      </div>
    </div>
  );
}

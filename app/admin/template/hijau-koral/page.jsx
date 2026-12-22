"use client";

import React, { useState, useEffect } from "react";
import {
  Heart,
  Calendar,
  MapPin,
  Clock,
  Gift,
  MessageSquare,
  Send,
  Copy,
  Check,
  Music,
  VolumeX,
  Edit3,
  Eye,
  Sparkles,
  UserCheck,
  BookOpen,
  X,
} from "lucide-react";

export default function SundaWeddingTemplate() {
  // State untuk mode tampilan: 'split' (Form + Preview), 'edit' (Hanya Form), 'preview' (Hanya Undangan)
  const [viewMode, setViewMode] = useState("split");

  // State untuk Cover Undangan (Tutup / Buka)
  const [isOpened, setIsOpened] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // State Data Utama Undangan (Terhubung langsung ke Form Input)
  const [weddingData, setWeddingData] = useState({
    namaTamu: "Bapak/Ibu/Saudara/i",
    panggilanPria: "Fulan",
    namaLengkapPria: "Fulan bin Fulan, S.Kom.",
    ortuPria: "Putra pertama dari Bapak H. Ahmad & Ibu Hj. Siti",
    panggilanWanita: "Fulannah",
    namaLengkapWanita: "Fulannah binti Fulan, S.Pd.",
    ortuWanita: "Putri pertama dari Bapak H. Mahmud & Ibu Hj. Aminah",
    tanggalAcara: "2026-12-20",
    teksTanggal: "Minggu, 20 Desember 2026",
    jamAkad: "08.00 - 10.00 WIB",
    jamResepsi: "11.00 - 14.00 WIB",
    namaGedung: "Bale Asri Pusdai Bandung",
    alamatLengkap:
      "Jl. Diponegoro No.63, Cihaur Geulis, Kec. Cibeunying Kaler, Kota Bandung, Jawa Barat",
    linkMaps: "https://maps.google.com",
    ayatQuran:
      "“Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu istri-istri dari jenismu sendiri, supaya kamu cenderung dan merasa tentram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.” (QS. Ar-Rum: 21)",
    namaBank: "Bank BCA",
    noRekening: "1234567890",
    atasNamaRekening: "Fulan & Fulannah",
    ceritaPertemuan:
      "2022 - Awal Perkenalan di Bandung. Dari pertemuan singkat yang tak terduga, kami mulai saling mengenal dan menemukan kecocokan visi.",
    ceritaLamaran:
      "2025 - Khitbah & Lamaran. Dengan restu kedua orang tua, kami mantap melangkah ke jenjang yang lebih serius.",
  });

  // State Countdown
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // State Fitur Interaktif Tamu (RSVP, Ucapan, & Modal Hadiah)
  const [rsvpData, setRsvpData] = useState({
    nama: "",
    status: "Hadir",
    jumlah: "2",
  });
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [showGiftModal, setShowGiftModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // State Buku Tamu / Best Wishes
  const [wishInput, setWishInput] = useState({ nama: "", pesan: "" });
  const [wishes, setWishes] = useState([
    {
      nama: "Kang Ridwan",
      pesan:
        "Wilujeng ngawangun rumah tangga enggal. Mugia janten kulawarga anu sakinah, mawaddah, warahmah.",
      waktu: "Baru saja",
    },
    {
      nama: "Teh Nisa",
      pesan:
        "Barakallah! Selamat menempuh hidup baru Fulan & Fulannah, lancar sampai hari H ya!",
      waktu: "1 jam lalu",
    },
  ]);

  // Efek Hitung Mundur Otomatis berdasarkan tanggalAcara
  useEffect(() => {
    const timer = setInterval(() => {
      const target = new Date(`${weddingData.tanggalAcara}T08:00:00`).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff > 0) {
        setTimeLeft({
          days: Math.floor(diff / (1000 * 60 * 60 * 24)),
          hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((diff / 1000 / 60) % 60),
          seconds: Math.floor((diff / 1000) % 60),
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [weddingData.tanggalAcara]);

  // Handler Perubahan Form Editor
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setWeddingData((prev) => ({ ...prev, [name]: value }));
  };

  // Handler Salin Rekening
  const handleCopyRekening = () => {
    navigator.clipboard.writeText(weddingData.noRekening);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Handler Submit RSVP
  const handleRsvpSubmit = (e) => {
    e.preventDefault();
    if (!rsvpData.nama.trim()) return;
    setRsvpSubmitted(true);
  };

  // Handler Submit Ucapan
  const handleWishSubmit = (e) => {
    e.preventDefault();
    if (!wishInput.nama.trim() || !wishInput.pesan.trim()) return;
    setWishes([
      { nama: wishInput.nama, pesan: wishInput.pesan, waktu: "Baru saja" },
      ...wishes,
    ]);
    setWishInput({ nama: "", pesan: "" });
  };

  return (
    <div className="min-h-screen bg-stone-900 text-stone-800 font-sans flex flex-col">
      {/* Top Bar Navigasi Mode (Editor vs Preview) */}
      <header className="bg-[#0F2920] text-[#FAF7F0] px-4 py-3 border-b border-[#C59B27]/30 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#C59B27]" />
          <span className="font-serif font-bold tracking-wide text-lg">
            Sunda-01{" "}
            <span className="text-xs font-sans font-normal text-[#C59B27] bg-[#C59B27]/10 px-2 py-0.5 rounded-full ml-1">
              Invitation Builder
            </span>
          </span>
        </div>

        <div className="flex bg-[#14362B] p-1 rounded-lg border border-[#C59B27]/30 text-xs">
          <button
            onClick={() => setViewMode("edit")}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition ${viewMode === "edit" ? "bg-[#C59B27] text-[#0F2920] font-semibold" : "text-stone-300 hover:text-white"}`}
          >
            <Edit3 className="w-3.5 h-3.5" /> Form Data
          </button>
          <button
            onClick={() => setViewMode("split")}
            className={`hidden md:flex px-3 py-1.5 rounded-md items-center gap-1.5 transition ${viewMode === "split" ? "bg-[#C59B27] text-[#0F2920] font-semibold" : "text-stone-300 hover:text-white"}`}
          >
            Split View
          </button>
          <button
            onClick={() => setViewMode("preview")}
            className={`px-3 py-1.5 rounded-md flex items-center gap-1.5 transition ${viewMode === "preview" ? "bg-[#C59B27] text-[#0F2920] font-semibold" : "text-stone-300 hover:text-white"}`}
          >
            <Eye className="w-3.5 h-3.5" /> Live Preview
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* ========================================================= */}
        {/* BAGIAN 1: FORM INPUT DATA UNDANGAN (EDITOR)               */}
        {/* ========================================================= */}
        {(viewMode === "edit" || viewMode === "split") && (
          <div
            className={`${viewMode === "split" ? "w-full md:w-1/2 lg:w-5/12 border-r border-stone-700" : "w-full max-w-3xl mx-auto"} bg-stone-100 h-[calc(100vh-57px)] overflow-y-auto p-6`}
          >
            <div className="mb-6">
              <h2 className="text-xl font-bold text-[#14362B]">
                Formulir Data Undangan
              </h2>
              <p className="text-sm text-stone-500">
                Ubah isian di bawah ini, tampilan undangan akan otomatis
                menyesuaikan secara real-time.
              </p>
            </div>

            <div className="space-y-6">
              {/* Group 1: Nama Tamu */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 space-y-3">
                <h3 className="font-semibold text-sm text-[#14362B] uppercase tracking-wider border-b pb-2">
                  1. Tujuan Tamu Undangan
                </h3>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Kepada Yth. (Nama Tamu)
                  </label>
                  <input
                    type="text"
                    name="namaTamu"
                    value={weddingData.namaTamu}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] focus:border-transparent outline-none"
                  />
                </div>
              </div>

              {/* Group 2: Data Mempelai */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 space-y-4">
                <h3 className="font-semibold text-sm text-[#14362B] uppercase tracking-wider border-b pb-2">
                  2. Profil Kedua Mempelai
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Panggilan Mempelai Wanita
                    </label>
                    <input
                      type="text"
                      name="panggilanWanita"
                      value={weddingData.panggilanWanita}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Panggilan Mempelai Pria
                    </label>
                    <input
                      type="text"
                      name="panggilanPria"
                      value={weddingData.panggilanPria}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Nama Lengkap & Gelar (Wanita)
                  </label>
                  <input
                    type="text"
                    name="namaLengkapWanita"
                    value={weddingData.namaLengkapWanita}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Nama Orang Tua (Wanita)
                  </label>
                  <input
                    type="text"
                    name="ortuWanita"
                    value={weddingData.ortuWanita}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                  />
                </div>

                <hr className="border-stone-100" />

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Nama Lengkap & Gelar (Pria)
                  </label>
                  <input
                    type="text"
                    name="namaLengkapPria"
                    value={weddingData.namaLengkapPria}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Nama Orang Tua (Pria)
                  </label>
                  <input
                    type="text"
                    name="ortuPria"
                    value={weddingData.ortuPria}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                  />
                </div>
              </div>

              {/* Group 3: Waktu & Tempat Acara */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 space-y-3">
                <h3 className="font-semibold text-sm text-[#14362B] uppercase tracking-wider border-b pb-2">
                  3. Waktu & Lokasi Acara
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Tanggal (Untuk Countdown)
                    </label>
                    <input
                      type="date"
                      name="tanggalAcara"
                      value={weddingData.tanggalAcara}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Teks Hari & Tanggal
                    </label>
                    <input
                      type="text"
                      name="teksTanggal"
                      value={weddingData.teksTanggal}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Waktu Akad Nikah
                    </label>
                    <input
                      type="text"
                      name="jamAkad"
                      value={weddingData.jamAkad}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Waktu Resepsi
                    </label>
                    <input
                      type="text"
                      name="jamResepsi"
                      value={weddingData.jamResepsi}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Nama Gedung / Lokasi
                  </label>
                  <input
                    type="text"
                    name="namaGedung"
                    value={weddingData.namaGedung}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Alamat Lengkap
                  </label>
                  <textarea
                    rows="2"
                    name="alamatLengkap"
                    value={weddingData.alamatLengkap}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                  />
                </div>
              </div>

              {/* Group 4: Cerita & Amplop Digital */}
              <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 space-y-3">
                <h3 className="font-semibold text-sm text-[#14362B] uppercase tracking-wider border-b pb-2">
                  4. Kisah Cinta & Amplop Digital
                </h3>

                <div>
                  <label className="block text-xs font-medium text-stone-600 mb-1">
                    Kisah Pertemuan
                  </label>
                  <textarea
                    rows="2"
                    name="ceritaPertemuan"
                    value={weddingData.ceritaPertemuan}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Nama Bank / E-Wallet
                    </label>
                    <input
                      type="text"
                      name="namaBank"
                      value={weddingData.namaBank}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Nomor Rekening
                    </label>
                    <input
                      type="text"
                      name="noRekening"
                      value={weddingData.noRekening}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">
                      Atas Nama
                    </label>
                    <input
                      type="text"
                      name="atasNamaRekening"
                      value={weddingData.atasNamaRekening}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 text-sm border border-stone-300 rounded-lg focus:ring-2 focus:ring-[#C59B27] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* BAGIAN 2: PREVIEW UNDANGAN DIGITAL (TEMA SUNDA-01)        */}
        {/* ========================================================= */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div
            className={`${viewMode === "split" ? "w-full md:w-1/2 lg:w-7/12" : "w-full"} bg-stone-950 h-[calc(100vh-57px)] overflow-y-auto flex justify-center p-0 sm:p-4`}
          >
            {/* Frame Mobile Undangan */}
            <div className="w-full max-w-[440px] bg-[#FAF7F0] text-[#14362B] shadow-2xl relative overflow-x-hidden sm:rounded-3xl border border-[#C59B27]/40 min-h-full">
              {/* COVER UNDANGAN (Muncul sebelum klik Buka Undangan) */}
              {!isOpened ? (
                <div className="min-h-[820px] h-full bg-[#14362B] text-[#FAF7F0] flex flex-col items-center justify-between p-8 text-center relative overflow-hidden">
                  {/* Dekorasi Sudut Ornamen Emas */}
                  <div className="absolute top-3 left-3 w-16 h-16 border-t-2 border-l-2 border-[#C59B27] rounded-tl-xl opacity-70" />
                  <div className="absolute top-3 right-3 w-16 h-16 border-t-2 border-r-2 border-[#C59B27] rounded-tr-xl opacity-70" />
                  <div className="absolute bottom-3 left-3 w-16 h-16 border-b-2 border-l-2 border-[#C59B27] rounded-bl-xl opacity-70" />
                  <div className="absolute bottom-3 right-3 w-16 h-16 border-b-2 border-r-2 border-[#C59B27] rounded-br-xl opacity-70" />

                  <div className="mt-8 space-y-2 z-10">
                    <p className="text-xs uppercase tracking-[0.3em] text-[#C59B27]">
                      The Wedding Of
                    </p>
                    {/* Ilustrasi Siger Sunda Minimalis (SVG) */}
                    <svg
                      className="w-20 h-12 mx-auto text-[#C59B27]"
                      viewBox="0 0 100 50"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path d="M10 40 C25 40, 35 15, 50 5 C65 15, 75 40, 90 40" />
                      <path d="M22 40 C32 38, 40 22, 50 14 C60 22, 68 38, 78 40" />
                      <circle cx="50" cy="5" r="2.5" fill="currentColor" />
                      <circle cx="35" cy="22" r="1.5" fill="currentColor" />
                      <circle cx="65" cy="22" r="1.5" fill="currentColor" />
                    </svg>
                  </div>

                  <div className="my-auto z-10 space-y-4">
                    <div className="w-40 h-48 mx-auto rounded-t-full border-2 border-[#C59B27] p-1.5 bg-[#0F2920]">
                      <div className="w-full h-full rounded-t-full bg-[#1C4739] flex flex-col items-center justify-center text-[#C59B27]/80">
                        <Heart className="w-10 h-10 mb-2 stroke-1" />
                        <span className="text-[10px] tracking-widest uppercase">
                          Foto Mempelai
                        </span>
                      </div>
                    </div>

                    <h1 className="font-serif text-4xl text-[#E5C158] tracking-wide">
                      {weddingData.panggilanWanita}{" "}
                      <span className="text-2xl italic font-light">&</span>{" "}
                      {weddingData.panggilanPria}
                    </h1>
                    <p className="text-xs tracking-widest text-stone-300">
                      {weddingData.teksTanggal}
                    </p>
                  </div>

                  <div className="w-full bg-[#0F2920]/90 border border-[#C59B27]/40 rounded-2xl p-5 backdrop-blur-sm z-10 space-y-3">
                    <p className="text-xs text-stone-300">
                      Kepada Yth. Bapak/Ibu/Saudara/i:
                    </p>
                    <p className="font-semibold text-base text-[#E5C158]">
                      {weddingData.namaTamu}
                    </p>
                    <button
                      onClick={() => {
                        setIsOpened(true);
                        setIsPlaying(true);
                      }}
                      className="w-full py-2.5 px-4 bg-[#C59B27] hover:bg-[#d6ab33] text-[#0F2920] font-semibold text-sm rounded-full transition flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" /> Buka Undangan
                    </button>
                  </div>
                </div>
              ) : (
                /* ISI UTAMA UNDANGAN (Setelah dibuka) */
                <div className="pb-20">
                  {/* Tombol Floating Musik & Tutup Cover */}
                  <div className="sticky top-3 z-40 px-4 flex justify-between pointer-events-none">
                    <button
                      onClick={() => setIsOpened(false)}
                      className="pointer-events-auto bg-[#14362B]/90 text-[#FAF7F0] text-[10px] px-3 py-1.5 rounded-full border border-[#C59B27]/50 shadow"
                    >
                      ← Cover
                    </button>
                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="pointer-events-auto bg-[#14362B]/90 text-[#C59B27] p-2 rounded-full border border-[#C59B27]/50 shadow"
                    >
                      {isPlaying ? (
                        <Music className="w-4 h-4 animate-spin" />
                      ) : (
                        <VolumeX className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  {/* SECTION 1: HERO & AYAT SUCI */}
                  <section className="bg-[#14362B] text-[#FAF7F0] pt-10 pb-14 px-6 text-center rounded-b-[40px] border-b-4 border-[#C59B27] -mt-8">
                    <p className="text-xs uppercase tracking-[0.25em] text-[#C59B27] mb-2">
                      Walimatul 'Ursy
                    </p>
                    <h2 className="font-serif text-3xl text-[#E5C158] mb-1">
                      {weddingData.panggilanWanita} &{" "}
                      {weddingData.panggilanPria}
                    </h2>
                    <p className="text-xs text-stone-300 mb-6">
                      {weddingData.teksTanggal}
                    </p>

                    {/* Countdown Timer */}
                    <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto mb-8">
                      {[
                        { label: "Hari", val: timeLeft.days },
                        { label: "Jam", val: timeLeft.hours },
                        { label: "Menit", val: timeLeft.minutes },
                        { label: "Detik", val: timeLeft.seconds },
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          className="bg-[#0F2920] border border-[#C59B27]/40 rounded-xl py-2.5"
                        >
                          <div className="font-serif text-xl font-bold text-[#E5C158]">
                            {item.val}
                          </div>
                          <div className="text-[10px] uppercase tracking-wider text-stone-400">
                            {item.label}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="bg-[#0F2920]/70 p-4 rounded-2xl border border-[#C59B27]/20">
                      <p className="text-xs italic leading-relaxed text-stone-200">
                        {weddingData.ayatQuran}
                      </p>
                    </div>
                  </section>

                  {/* SECTION 2: PROFIL MEMPELAI */}
                  <section className="py-12 px-6 text-center space-y-6">
                    <div className="space-y-1">
                      <p className="font-serif italic text-lg text-[#8C6D1F]">
                        Assalamu'alaikum Warahmatullahi Wabarakatuh
                      </p>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        Dengan memohon rahmat dan ridho Allah SWT, kami
                        bermaksud menyelenggarakan pernikahan putra-putri kami:
                      </p>
                    </div>

                    {/* Mempelai Wanita */}
                    <div className="bg-white p-6 rounded-2xl border border-[#C59B27]/30 shadow-sm space-y-2">
                      <div className="w-20 h-20 mx-auto rounded-full bg-[#14362B] border-2 border-[#C59B27] flex items-center justify-center text-[#E5C158] font-serif text-2xl">
                        {weddingData.panggilanWanita.charAt(0)}
                      </div>
                      <h3 className="font-serif text-xl font-bold text-[#14362B]">
                        {weddingData.namaLengkapWanita}
                      </h3>
                      <p className="text-xs text-stone-500">
                        {weddingData.ortuWanita}
                      </p>
                    </div>

                    <div className="font-serif text-2xl text-[#C59B27] italic">
                      &
                    </div>

                    {/* Mempelai Pria */}
                    <div className="bg-white p-6 rounded-2xl border border-[#C59B27]/30 shadow-sm space-y-2">
                      <div className="w-20 h-20 mx-auto rounded-full bg-[#14362B] border-2 border-[#C59B27] flex items-center justify-center text-[#E5C158] font-serif text-2xl">
                        {weddingData.panggilanPria.charAt(0)}
                      </div>
                      <h3 className="font-serif text-xl font-bold text-[#14362B]">
                        {weddingData.namaLengkapPria}
                      </h3>
                      <p className="text-xs text-stone-500">
                        {weddingData.ortuPria}
                      </p>
                    </div>
                  </section>

                  {/* SECTION 3: WAKTU & LOKASI ACARA */}
                  <section className="py-10 px-6 bg-[#14362B] text-[#FAF7F0] space-y-6">
                    <div className="text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#C59B27]">
                        Rangkaian Acara
                      </p>
                      <h3 className="font-serif text-2xl text-[#E5C158]">
                        Akad & Resepsi
                      </h3>
                    </div>

                    {/* Card Akad */}
                    <div className="bg-[#0F2920] border border-[#C59B27]/40 rounded-2xl p-5 text-center space-y-2">
                      <h4 className="font-serif text-xl text-[#E5C158]">
                        Akad Nikah
                      </h4>
                      <div className="flex items-center justify-center gap-2 text-xs text-stone-300">
                        <Calendar className="w-3.5 h-3.5 text-[#C59B27]" />
                        <span>{weddingData.teksTanggal}</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 text-xs text-stone-300">
                        <Clock className="w-3.5 h-3.5 text-[#C59B27]" />
                        <span>{weddingData.jamAkad}</span>
                      </div>
                    </div>

                    {/* Card Resepsi */}
                    <div className="bg-[#0F2920] border border-[#C59B27]/40 rounded-2xl p-5 text-center space-y-2">
                      <h4 className="font-serif text-xl text-[#E5C158]">
                        Resepsi Pernikahan
                      </h4>
                      <div className="flex items-center justify-center gap-2 text-xs text-stone-300">
                        <Calendar className="w-3.5 h-3.5 text-[#C59B27]" />
                        <span>{weddingData.teksTanggal}</span>
                      </div>
                      <div className="flex items-center justify-center gap-2 text-xs text-stone-300">
                        <Clock className="w-3.5 h-3.5 text-[#C59B27]" />
                        <span>{weddingData.jamResepsi}</span>
                      </div>
                    </div>

                    {/* Lokasi */}
                    <div className="bg-[#FAF7F0] text-[#14362B] rounded-2xl p-5 text-center space-y-3">
                      <MapPin className="w-6 h-6 text-[#C59B27] mx-auto" />
                      <h4 className="font-bold text-base">
                        {weddingData.namaGedung}
                      </h4>
                      <p className="text-xs text-stone-600 leading-relaxed">
                        {weddingData.alamatLengkap}
                      </p>
                      <a
                        href={weddingData.linkMaps}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 bg-[#14362B] text-[#FAF7F0] text-xs px-4 py-2 rounded-full font-medium hover:bg-[#1e4d3e] transition"
                      >
                        <MapPin className="w-3.5 h-3.5 text-[#C59B27]" /> Lihat
                        Google Maps
                      </a>
                    </div>
                  </section>

                  {/* SECTION 4: LOVE STORY */}
                  <section className="py-10 px-6 space-y-4">
                    <div className="text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-[#8C6D1F]">
                        Perjalanan Cinta
                      </p>
                      <h3 className="font-serif text-2xl text-[#14362B]">
                        Our Story
                      </h3>
                    </div>

                    <div className="space-y-3 border-l-2 border-[#C59B27] pl-4 ml-2">
                      <div className="bg-white p-4 rounded-xl border border-[#C59B27]/30 shadow-sm">
                        <p className="text-xs text-stone-700 leading-relaxed">
                          {weddingData.ceritaPertemuan}
                        </p>
                      </div>
                      <div className="bg-white p-4 rounded-xl border border-[#C59B27]/30 shadow-sm">
                        <p className="text-xs text-stone-700 leading-relaxed">
                          {weddingData.ceritaLamaran}
                        </p>
                      </div>
                    </div>
                  </section>

                  {/* SECTION 5: RSVP (KONFIRMASI KEHADIRAN) */}
                  <section className="py-10 px-6 bg-white border-y border-[#C59B27]/30 space-y-4">
                    <div className="text-center">
                      <UserCheck className="w-6 h-6 text-[#C59B27] mx-auto mb-1" />
                      <h3 className="font-serif text-2xl text-[#14362B]">
                        Konfirmasi Kehadiran
                      </h3>
                      <p className="text-xs text-stone-500">
                        Mohon konfirmasi kehadiran Anda untuk membantu kami
                        mempersiapkan acara.
                      </p>
                    </div>

                    {rsvpSubmitted ? (
                      <div className="bg-[#14362B] text-[#FAF7F0] p-4 rounded-xl text-center space-y-1">
                        <p className="font-semibold text-sm text-[#E5C158]">
                          Terima Kasih, {rsvpData.nama}!
                        </p>
                        <p className="text-xs">
                          Konfirmasi kehadiran Anda ({rsvpData.status} -{" "}
                          {rsvpData.jumlah} Orang) telah tercatat.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleRsvpSubmit} className="space-y-3">
                        <input
                          type="text"
                          required
                          placeholder="Nama Lengkap Anda"
                          value={rsvpData.nama}
                          onChange={(e) =>
                            setRsvpData({ ...rsvpData, nama: e.target.value })
                          }
                          className="w-full px-3 py-2 text-xs border border-stone-300 rounded-lg focus:ring-1 focus:ring-[#C59B27] outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={rsvpData.status}
                            onChange={(e) =>
                              setRsvpData({
                                ...rsvpData,
                                status: e.target.value,
                              })
                            }
                            className="px-3 py-2 text-xs border border-stone-300 rounded-lg outline-none bg-white"
                          >
                            <option value="Hadir">Hadir</option>
                            <option value="Berhalangan Hadir">
                              Berhalangan Hadir
                            </option>
                          </select>
                          <select
                            value={rsvpData.jumlah}
                            onChange={(e) =>
                              setRsvpData({
                                ...rsvpData,
                                jumlah: e.target.value,
                              })
                            }
                            className="px-3 py-2 text-xs border border-stone-300 rounded-lg outline-none bg-white"
                          >
                            <option value="1">1 Orang</option>
                            <option value="2">2 Orang</option>
                            <option value="3">3 Orang</option>
                            <option value="4">4 Orang</option>
                          </select>
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2.5 bg-[#14362B] text-[#E5C158] text-xs font-semibold rounded-lg hover:bg-[#1e4d3e] transition"
                        >
                          Kirim Konfirmasi RSVP
                        </button>
                      </form>
                    )}
                  </section>

                  {/* SECTION 6: WEDDING GIFT */}
                  <section className="py-10 px-6 text-center space-y-3">
                    <Gift className="w-7 h-7 text-[#C59B27] mx-auto" />
                    <h3 className="font-serif text-2xl text-[#14362B]">
                      Wedding Gift
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed">
                      Doa restu Anda merupakan karunia yang sangat berarti bagi
                      kami. Namun jika memberi adalah ungkapan tanda kasih, Anda
                      dapat mengirimkannya secara cashless.
                    </p>
                    <button
                      onClick={() => setShowGiftModal(true)}
                      className="inline-flex items-center gap-2 bg-[#C59B27] text-[#0F2920] font-semibold text-xs px-5 py-2.5 rounded-full shadow hover:bg-[#d6ab33] transition"
                    >
                      <Gift className="w-4 h-4" /> Kirim Hadiah
                    </button>
                  </section>

                  {/* SECTION 7: BEST WISHES (UCAPAN & DOA) */}
                  <section className="py-10 px-6 bg-[#14362B] text-[#FAF7F0] space-y-5">
                    <div className="text-center">
                      <MessageSquare className="w-6 h-6 text-[#C59B27] mx-auto mb-1" />
                      <h3 className="font-serif text-2xl text-[#E5C158]">
                        Best Wishes
                      </h3>
                      <p className="text-xs text-stone-300">
                        Kirimkan ucapan & doa restu untuk kedua mempelai
                      </p>
                    </div>

                    <form onSubmit={handleWishSubmit} className="space-y-2.5">
                      <input
                        type="text"
                        required
                        placeholder="Nama Anda"
                        value={wishInput.nama}
                        onChange={(e) =>
                          setWishInput({ ...wishInput, nama: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#0F2920] border border-[#C59B27]/40 rounded-lg text-white placeholder-stone-400 outline-none"
                      />
                      <textarea
                        rows="3"
                        required
                        placeholder="Tulis ucapan & doa restu..."
                        value={wishInput.pesan}
                        onChange={(e) =>
                          setWishInput({ ...wishInput, pesan: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs bg-[#0F2920] border border-[#C59B27]/40 rounded-lg text-white placeholder-stone-400 outline-none"
                      />
                      <button
                        type="submit"
                        className="w-full py-2 bg-[#C59B27] text-[#0F2920] font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 hover:bg-[#d6ab33] transition"
                      >
                        <Send className="w-3.5 h-3.5" /> Kirim Ucapan
                      </button>
                    </form>

                    {/* Daftar Ucapan */}
                    <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                      {wishes.map((w, i) => (
                        <div
                          key={i}
                          className="bg-[#0F2920] border border-[#C59B27]/20 p-3 rounded-xl space-y-1"
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-semibold text-xs text-[#E5C158]">
                              {w.nama}
                            </span>
                            <span className="text-[10px] text-stone-400">
                              {w.waktu}
                            </span>
                          </div>
                          <p className="text-xs text-stone-200 leading-relaxed">
                            {w.pesan}
                          </p>
                        </div>
                      ))}
                    </div>
                  </section>

                  {/* FOOTER */}
                  <footer className="py-8 px-6 text-center space-y-2 bg-[#0F2920] text-stone-400 border-t border-[#C59B27]/30">
                    <p className="text-xs">Hatur Nuhun • Terima Kasih</p>
                    <p className="font-serif text-lg text-[#E5C158]">
                      {weddingData.panggilanWanita} &{" "}
                      {weddingData.panggilanPria}
                    </p>
                  </footer>
                </div>
              )}

              {/* MODAL REKENING HADIAH */}
              {showGiftModal && (
                <div className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4">
                  <div className="bg-[#FAF7F0] text-[#14362B] w-full max-w-xs rounded-2xl p-6 text-center space-y-4 relative border-2 border-[#C59B27]">
                    <button
                      onClick={() => setShowGiftModal(false)}
                      className="absolute top-3 right-3 text-stone-400 hover:text-stone-700"
                    >
                      <X className="w-5 h-5" />
                    </button>
                    <h4 className="font-serif text-xl font-bold">
                      Amplop Digital
                    </h4>
                    <div className="bg-white p-4 rounded-xl border border-stone-200 space-y-1">
                      <p className="text-xs font-semibold text-[#8C6D1F]">
                        {weddingData.namaBank}
                      </p>
                      <p className="text-lg font-mono font-bold tracking-wider">
                        {weddingData.noRekening}
                      </p>
                      <p className="text-xs text-stone-500">
                        a/n {weddingData.atasNamaRekening}
                      </p>
                    </div>
                    <button
                      onClick={handleCopyRekening}
                      className="w-full py-2 bg-[#14362B] text-[#E5C158] text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5"
                    >
                      {copied ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                      {copied
                        ? "Nomor Rekening Tersalin!"
                        : "Salin Nomor Rekening"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

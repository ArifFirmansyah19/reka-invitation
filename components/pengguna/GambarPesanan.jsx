import Sampul from "@/components/landing/Sampul";

// Sampul undangan yang dipesan, berisi nama, tanggal, dan foto pasangannya.
// Tema yang sudah dimatikan admin cukup tampil sebagai warna.
export default function GambarPesanan({ u, tema, alamatFoto, className = "" }) {
  const f = u.isi?.foto?.utama ?? u.foto;
  return (
    <span
      aria-hidden="true"
      className={`block shrink-0 overflow-hidden rounded-xl ${className}`}
    >
      {tema ? (
        <Sampul
          tema={tema}
          wanita={u.wanita}
          pria={u.pria}
          tanggal={u.tanggal_acara}
          foto={
            f?.url
              ? [
                  {
                    url: f.url.startsWith("/") ? f.url : alamatFoto + f.url,
                    posisi: `50% ${f.y ?? 30}%`,
                  },
                ]
              : []
          }
        />
      ) : (
        <span
          className="block aspect-9/16"
          style={{ background: u.tema?.gelap }}
        />
      )}
    </span>
  );
}

import {
  Acara,
  AjakBooth,
  Amplop,
  Busana,
  Cerita,
  Galeri,
  Siaran,
  Turut,
  Ucapan,
} from "./Bagian";

// Bagian dari acara sampai amplop, sama untuk semua tema bersusunan khusus
export default function Rangkai({ tema, data, slug, booth, titipSuara }) {
  return (
    <>
      <Acara tema={tema} data={data} />
      <Turut tema={tema} data={data} />
      <Busana tema={tema} data={data} />
      {data.cerita.length > 0 && <Cerita tema={tema} data={data} />}
      <Galeri tema={tema} />
      {booth && <AjakBooth tema={tema} href={booth} />}
      <Ucapan tema={tema} data={data} slug={slug} />
      {titipSuara}
      <Siaran tema={tema} data={data} />
      <Amplop tema={tema} data={data} />
    </>
  );
}

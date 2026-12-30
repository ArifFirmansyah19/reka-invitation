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

// Bagian dari acara sampai amplop yang sama untuk banyak tema, untuk <Susun>
export const bagianBiasa = ({ tema, data, slug, booth, titipSuara }) => ({
  acara: <Acara tema={tema} data={data} />,
  turut: <Turut tema={tema} data={data} />,
  busana: <Busana tema={tema} data={data} />,
  cerita: data.cerita.length > 0 && <Cerita tema={tema} data={data} />,
  galeri: <Galeri tema={tema} />,
  booth: booth && <AjakBooth tema={tema} href={booth} />,
  ucapan: <Ucapan tema={tema} data={data} slug={slug} />,
  suara: titipSuara,
  siaran: <Siaran tema={tema} data={data} />,
  hadiah: <Amplop tema={tema} data={data} />,
});

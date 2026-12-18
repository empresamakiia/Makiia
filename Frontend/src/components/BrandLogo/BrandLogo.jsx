import { useEffect, useState } from "react";
import { getToken } from "../../services/auth";
import { fetchBrandLogo } from "../../services/brandKits";
import "./BrandLogo.css";

/** Logo do Brand Kit. Sem logo (ou se ele não carregar), mostra a inicial na cor da marca. */
export default function BrandLogo({ kit, size = 44 }) {
  const { id_brand_kit: id, logo_url: logoUrl } = kit;
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (!logoUrl) return;
    const controller = new AbortController();
    let url = null;
    fetchBrandLogo(id, getToken(), controller.signal)
      .then(blob => {
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
      })
      .catch(() => { /* fica a inicial da marca */ });
    return () => {
      controller.abort();
      if (url) URL.revokeObjectURL(url);
      setSrc(null);
    };
  }, [id, logoUrl]);

  return (
    <span className="brand-kit-logo" style={{ width: size, height: size, fontSize: size * 0.42 }} aria-hidden="true">
      {src
        ? <img src={src} alt="" />
        : <span style={{ background: kit.cor_primaria }}><b>{kit.nome.trim()[0]?.toUpperCase()}</b></span>}
    </span>
  );
}

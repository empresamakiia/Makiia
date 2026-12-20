/** Ícones de traço usados no chat. */
export default function AppIcon({ name, size = 17 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    plus: <path d="M12 5v14M5 12h14" />,
    folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" />,
    download: (
      <>
        <path d="M12 3v12m-4-4 4 4 4-4" />
        <path d="M4 17v3h16v-3" />
      </>
    ),
    send: (
      <>
        <path d="m12 19 0-14m-6 6 6-6 6 6" />
      </>
    ),
    spark: (
      <>
        <path d="m12 2 2 7 7 3-7 2-2 8-3-8-7-2 7-3 3-7Z" />
      </>
    ),
    refresh: (
      <>
        <path d="M20 11a8 8 0 1 1-2-5" />
        <path d="M20 3v6h-6" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    palette: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="8" cy="9" r="1" />
        <circle cx="14" cy="7" r="1" />
        <circle cx="18" cy="12" r="1" />
        <path d="M12 21a3 3 0 0 1-2-5c1-1 3-1 4 0" />
      </>
    ),
    share: (
      <>
        <circle cx="18" cy="5" r="2.6" />
        <circle cx="6" cy="12" r="2.6" />
        <circle cx="18" cy="19" r="2.6" />
        <path d="m8.3 10.7 7.4-4.4M8.3 13.3l7.4 4.4" />
      </>
    ),
    more: <path strokeWidth="2.6" d="M5 12h.01M12 12h.01M19 12h.01" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="M5 5 19 19M19 5 5 19" />,
    chevron: <path d="m6 9 6 6 6-6" />,
    clip: (
      <path d="m21 11.5-8.6 8.6a6 6 0 0 1-8.5-8.5L13 2.5a4 4 0 0 1 5.7 5.7l-9 9a2 2 0 0 1-2.8-2.8l8.3-8.3" />
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="3" />
        <circle cx="8.5" cy="8.5" r="1.5" />
        <path d="m21 16-5.5-5.5L5 21" />
      </>
    ),
    mic: (
      <>
        <rect x="9" y="2" width="6" height="13" rx="3" />
        <path d="M5 10a7 7 0 0 0 14 0M12 17v5m-4 0h8" />
      </>
    ),
    file: (
      <>
        <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
        <path d="M13 2v7h7M8 14h8m-8 4h5" />
      </>
    ),
    presentation: (
      <>
        <rect x="3" y="3" width="18" height="13" rx="2" />
        <path d="M12 16v5m-5 0h10M7 8h10m-10 4h7" />
      </>
    ),
    pen: (
      <>
        <path d="m4 20 5-1 11-11a3 3 0 0 0-4-4L5 15l-1 5Z" />
        <path d="m14 6 4 4" />
      </>
    ),
    plug: (
      <>
        <path d="M8 2v6m8-6v6M7 8h10v4a5 5 0 0 1-10 0V8Zm5 9v5" />
      </>
    ),
    sliders: (
      <>
        <path d="M4 7h16M4 17h16" />
        <circle cx="9" cy="7" r="2" fill="#161020" />
        <circle cx="15" cy="17" r="2" fill="#161020" />
      </>
    ),
    check: <path d="m5 12 4 4L19 6" />,
    volume: (
      <>
        <path d="m3 9 4 0 5-4v14l-5-4H3zM16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 2.3 6.7L21 12l-6.7 2.3L12 21l-2.3-6.7L3 12l6.7-2.3L12 3Z" />
        <path d="m19 2 1 2 2 1-2 1-1 2-1-2-2-1 2-1 1-2Z" />
      </>
    ),
  };
  return <svg {...common}>{paths[name]}</svg>;
}

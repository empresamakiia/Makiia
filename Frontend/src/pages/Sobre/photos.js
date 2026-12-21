/* Fotos exclusivas da página Sobre. Lista e origem: src/assets/sobre/LEIA-ME.md */
const files = import.meta.glob("../../assets/sobre/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });
const photosByName = Object.fromEntries(
    Object.entries(files).map(([path, url]) => [path.split("/").pop().replace(/\.[^.]+$/, ""), url]),
);

export const photo = (name) => photosByName[name];

import { photo as showcasePhoto } from "../Home/vitrine.js";

const files = import.meta.glob("../../assets/blog/*.{jpg,jpeg,png,webp}", { eager: true, import: "default" });
const photosByName = Object.fromEntries(
    Object.entries(files).map(([path, url]) => [path.split("/").pop().replace(/\.[^.]+$/, ""), url]),
);

/** URL da foto do blog com esse nome; se não houver, procura entre as fotos da Home. */
export function blogPhoto(name) {
    return photosByName[name] || showcasePhoto(name);
}

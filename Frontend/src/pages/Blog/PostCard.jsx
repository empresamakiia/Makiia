import { blogPhoto } from "./photos.js";

/** Cartão de matéria: foto, tema, título e resumo. O cartão inteiro é o link. */
export default function PostCard({ post }) {
    return (
        <a className="blog-card" href={`/blog/${post.id}`}>
            <span className="blog-card-media">
                <img src={blogPhoto(post.cover)} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="blog-card-body">
                <span className="blog-meta"><b>{post.category}</b>{post.minutes} min de leitura</span>
                <strong className="blog-card-title">{post.title}</strong>
                <span className="blog-card-summary">{post.summary}</span>
            </span>
        </a>
    );
}

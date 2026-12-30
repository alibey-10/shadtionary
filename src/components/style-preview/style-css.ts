/**
 * The rules of every style. Import `base.css` before this, never in this file:
 * Vite puts what a glob finds above the other imports, and a style has to come
 * after the plain hero that it dresses.
 */
import.meta.glob("./styles/*/style.css", { eager: true });

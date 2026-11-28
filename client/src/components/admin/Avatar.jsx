export default function Avatar({ src, name, size = "" }) {
    const initial = (name || "?").trim().charAt(0).toUpperCase();
    return (
        <span className={`avatar ${size}`} aria-hidden="true">
            {src ? <img src={src} alt="" /> : initial}
        </span>
    );
}

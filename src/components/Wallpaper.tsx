/** Animated colour fields behind everything — what the glass surfaces blur and refract. Pure CSS (GPU transforms). */
export function Wallpaper() {
  return (
    <div className="wallpaper" aria-hidden>
      <div className="blob blob-1" />
      <div className="blob blob-2" />
      <div className="blob blob-3" />
    </div>
  );
}

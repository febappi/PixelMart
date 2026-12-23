import PixelLoader from "@/components/shared/PixelLoader";

// The first loading screen. It fills the window, because the header and footer are not there yet,
// so the logo sits in the exact middle, the same place as the loader between pages.
export default function Loading() {
  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-paper">
      <PixelLoader />
    </div>
  );
}

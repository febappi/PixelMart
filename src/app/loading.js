import { LogoMark } from "@/components/layout/Logo";
import ScanLoader from "@/components/shared/ScanLoader";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-5">
      <LogoMark className="size-12" />
      <ScanLoader label="Loading" />
    </div>
  );
}

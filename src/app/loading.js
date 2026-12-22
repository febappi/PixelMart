import ScanLoader from "@/components/shared/ScanLoader";

export default function Loading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <ScanLoader label="Loading" />
    </div>
  );
}

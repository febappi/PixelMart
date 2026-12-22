import Panel from "@/components/dashboard/Panel";
import PageHeader from "@/components/dashboard/PageHeader";
import SellerApplication from "@/components/seller/SellerApplication";

export const metadata = { title: "Become a seller" };

export default function BuyerBecomeSellerPage() {
  return (
    <>
      <PageHeader title="Become a seller" description="Tell us about your store. An admin reviews every application before you can list products." />
      <Panel>
        <SellerApplication />
      </Panel>
    </>
  );
}

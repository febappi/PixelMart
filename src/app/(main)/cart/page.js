import CartView from "@/components/checkout/CartView";

export const metadata = { title: "Cart" };

export default function CartPage() {
  return (
    <div className="shell py-12 md:py-16">
      <h1 className="mb-8 text-[clamp(2.2rem,1.6rem+2.4vw,3.2rem)]">Your cart</h1>
      <CartView />
    </div>
  );
}

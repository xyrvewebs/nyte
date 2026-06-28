import { Container } from "@/components/ui/container";
import { RedeemScanner } from "./redeem-scanner";

export default function VendorRedeemPage() {
  return (
    <Container size="narrow" className="py-10">
      <h1 className="font-display text-xl text-nyte-offwhite">Redeem a gift</h1>
      <div className="mt-6">
        <RedeemScanner />
      </div>
    </Container>
  );
}

import type { Metadata } from "next";
import { DesignChrome } from "@/components/design/html";
import { ProviderApplicationForm } from "@/app/components/provider-application-form";

export const metadata: Metadata = {
  title: "Provider application · Indura Health",
  description:
    "Apply to join Indura and accept wallet payments at your clinic, hospital, lab or pharmacy in Nigeria.",
};

export default function BecomeAProviderApplyPage() {
  return (
    <DesignChrome bodyClass="become-a-provider">
      <main className="provider-apply-shell">
        <ProviderApplicationForm />
      </main>
    </DesignChrome>
  );
}

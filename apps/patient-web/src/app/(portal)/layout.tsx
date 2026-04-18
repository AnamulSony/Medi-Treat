import { AuthModal } from "@/components/patient-web/auth-modal";
import { PatientPortalProvider } from "@/components/patient-web/patient-portal-provider";
import { PatientPortalShell } from "@/components/patient-web/patient-portal-shell";

export default function PortalLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <PatientPortalProvider>
      <PatientPortalShell>{children}</PatientPortalShell>
      <AuthModal />
    </PatientPortalProvider>
  );
}

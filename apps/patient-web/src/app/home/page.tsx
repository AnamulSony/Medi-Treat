import { AuthModal } from "@/components/patient-web/auth-modal";
import { PatientHomeWebsite } from "@/components/patient-web/patient-home-website";
import { PatientPortalProvider } from "@/components/patient-web/patient-portal-provider";

export default function HomePage() {
  return (
    <PatientPortalProvider>
      <PatientHomeWebsite />
      <AuthModal />
    </PatientPortalProvider>
  );
}

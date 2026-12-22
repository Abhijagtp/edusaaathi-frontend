import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EnquiryPopup } from "@/components/enquiry-popup";
import { FloatingExpertButton } from "@/components/floating-expert-button";
import { MobileConversionBar } from "@/components/mobile-conversion-bar";

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <SiteHeader />
      {children}
      <SiteFooter />
      <EnquiryPopup />
      <FloatingExpertButton />
      <MobileConversionBar />
    </>
  );
}

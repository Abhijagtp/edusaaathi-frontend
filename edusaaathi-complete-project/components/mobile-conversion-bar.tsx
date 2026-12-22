"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { EnquiryTrigger } from "@/components/enquiry-trigger";
import { ArrowRightIcon } from "@/components/icons";

export function MobileConversionBar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/consultant")) {
    return null;
  }

  return (
    <div className="mobile-cta-bar" role="region" aria-label="Quick actions">
      <EnquiryTrigger className="button button--primary mobile-cta-bar__primary">
        Free Counselling <ArrowRightIcon />
      </EnquiryTrigger>
      <Link href="/universities" className="button button--outline mobile-cta-bar__secondary">
        Universities
      </Link>
    </div>
  );
}

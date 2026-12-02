"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { useSidebar } from "@/lib/context/SidebarContext";

// Kelas wadah logo sidebar
const sidebarLogoClass = [
  "flex h-14 items-center lg:-mx-3 lg:h-[57px] lg:border-b",
  "lg:border-gray-200 lg:px-3 dark:lg:border-gray-800",
].join(" ");

const SidebarLogo: React.FC = () => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();
  const isFullView = isExpanded || isHovered || isMobileOpen;

  return (
    <div className={`${sidebarLogoClass} ${isFullView ? "justify-start" : "justify-center"}`}>
      <Link href="/" className="hidden lg:block" aria-label="Dashboard">
        {isFullView ? (
          <>
            <Image
              className="dark:hidden"
              src="/images/logo/logo-banner.png"
              alt="Logo"
              width={168}
              height={34}
            />
            <Image
              className="hidden dark:block"
              src="/images/logo/logo-banner-dark.png"
              alt="Logo"
              width={168}
              height={34}
            />
          </>
        ) : (
          <Image src="/images/logo/logo-image.png" alt="Logo" width={36} height={36} />
        )}
      </Link>
    </div>
  );
};

export default SidebarLogo;

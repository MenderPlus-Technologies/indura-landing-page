"use client";

import { EcosystemHashLink } from "@/app/components/ecosystem-hash-link";
import { getHashFromHref } from "@/lib/ecosystem-navigation";
import Link from "next/link";
import { JSX } from "react";

export function FooterLinkColumn({
  title,
  links,
}: {
  title: string;
  links: { name: string; href: string; external?: boolean }[];
}): JSX.Element {
  return (
    <div className="flex min-w-0 flex-col gap-3">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gray-400">
        {title}
      </p>
      <ul className="flex flex-col gap-2.5">
        {links.map((link) => (
          <li key={link.name}>
            {link.external ? (
              <a
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="break-words text-sm font-medium text-gray-600 transition-colors hover:text-[#009688]"
              >
                {link.name}
              </a>
            ) : getHashFromHref(link.href) ? (
              <EcosystemHashLink
                href={link.href}
                className="break-words text-sm font-medium text-gray-600 transition-colors hover:text-[#009688]"
              >
                {link.name}
              </EcosystemHashLink>
            ) : (
              <Link
                href={link.href}
                className="break-words text-sm font-medium text-gray-600 transition-colors hover:text-[#009688]"
              >
                {link.name}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

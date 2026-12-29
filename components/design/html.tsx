import fs from "node:fs";
import path from "node:path";
import { DesignBodyClass } from "./body-class";
import meta from "@/content/design/meta.json";

type DesignPageName = keyof typeof meta;

export function designMetadata(name: DesignPageName) {
  const page = meta[name];
  return {
    title: page.title,
    description: page.description,
  };
}

export function DesignHtml({ name }: { name: DesignPageName }) {
  const html = fs.readFileSync(
    path.join(process.cwd(), "content/design", `${name}.html`),
    "utf8",
  );

  return (
    <>
      <DesignBodyClass name={meta[name].bodyClass} />
      <div
        className="indura"
        data-page={meta[name].bodyClass}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </>
  );
}

export function DesignChrome({
  children,
  bodyClass,
}: {
  children: React.ReactNode;
  bodyClass: string;
}) {
  const before = fs.readFileSync(
    path.join(process.cwd(), "content/design/chrome-before.html"),
    "utf8",
  );
  const after = fs.readFileSync(
    path.join(process.cwd(), "content/design/chrome-after.html"),
    "utf8",
  );
  const footer = after.replace(/^<\/main>/, "");

  return (
    <>
      <DesignBodyClass name={bodyClass} />
      <div
        className="indura"
        data-page={bodyClass}
        dangerouslySetInnerHTML={{ __html: before }}
      />
      {children}
      <div className="indura" dangerouslySetInnerHTML={{ __html: footer }} />
    </>
  );
}

import NavbarClient from "./NavbarClient";
import { getNavigation } from "@/lib/navigation";

export default async function Navbar() {
  const { logo, links, cta } = await getNavigation();
  return <NavbarClient logo={logo} links={links} cta={{ label: cta.label, href: cta.href }} />;
}

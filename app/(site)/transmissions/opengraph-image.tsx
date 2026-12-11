import { renderOgCard, OG_SIZE, OG_CONTENT_TYPE } from "@/lib/og-card";

export const runtime = "nodejs";
export const revalidate = 86400;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Transmissions: 6DOF Reviews, Human Impact and Savage Impulse";

export default function TransmissionsOg() {
  return renderOgCard({
    label: "TRANSMISSIONS",
    title: "6DOF Reviews, Human Impact, Savage Impulse",
    subtitle: "Built and run by Omar Kamel",
  });
}

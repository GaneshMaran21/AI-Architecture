import { notFound } from "next/navigation";
import { architectures, type ArchitectureId } from "@/lib/architectures";
import { ArchitectureViewer } from "@/components/architecture/ArchitectureViewer";

const IDS: ArchitectureId[] = ["mcp", "rag", "text-to-sql", "hybrid"];

export function generateStaticParams() {
  return IDS.map((id) => ({ id }));
}

export default async function ArchitectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!IDS.includes(id as ArchitectureId)) notFound();
  const architecture = architectures[id as ArchitectureId];

  return <ArchitectureViewer architecture={architecture} />;
}

import { notFound } from "next/navigation";
import { architectures, exampleQuestions, type ArchitectureId } from "@/lib/architectures";
import { sampleSql } from "@/lib/architectures/text-to-sql";
import { ArchitectureViewer } from "@/components/architecture/ArchitectureViewer";
import { requireSession } from "@/lib/access/store";

export default async function ArchitectureDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireSession();
  const { id } = await params;
  if (!Object.hasOwn(architectures, id)) notFound();

  return (
    <ArchitectureViewer
      architecture={architectures[id as ArchitectureId]}
      exampleQuestions={exampleQuestions}
      sampleSql={id === "text-to-sql" ? sampleSql : undefined}
    />
  );
}

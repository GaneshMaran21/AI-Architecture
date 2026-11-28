import { ArchitectureSelection } from "@/components/architecture/ArchitectureSelection";
import { architectureList } from "@/lib/architectures";
import { requireSession } from "@/lib/access/store";

export default async function ArchitecturesPage() {
  await requireSession();
  return <ArchitectureSelection architectures={architectureList} />;
}

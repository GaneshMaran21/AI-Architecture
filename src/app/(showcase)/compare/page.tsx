import { ComparisonView } from "@/components/comparison/ComparisonView";
import { architectureList } from "@/lib/architectures";
import { requireSession } from "@/lib/access/store";

export default async function ComparePage() {
  await requireSession();
  return <ComparisonView architectures={architectureList} />;
}

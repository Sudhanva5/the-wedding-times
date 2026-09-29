import { EditionPage } from "@/components/EditionPage";
import { DEFAULT_GUEST } from "@/lib/guests";

export default function Home() {
  return <EditionPage guest={DEFAULT_GUEST} personal={false} />;
}

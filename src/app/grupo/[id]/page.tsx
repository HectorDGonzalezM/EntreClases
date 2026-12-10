import { GrupoMatrixView } from "@/components/GrupoMatrixView";

export default function GrupoPage({ params }: { params: { id: string } }) {
  return <GrupoMatrixView initialGroupId={params.id} />;
}

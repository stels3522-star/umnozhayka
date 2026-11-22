import type { Metadata } from "next";

import { AppHeader } from "@/components/AppHeader";
import { ChildWorldMap } from "@/components/game/ChildWorldMap";
import { getChildById } from "@/lib/children";

interface ChildPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ChildPageProps): Promise<Metadata> {
  const { id } = await params;
  const child = getChildById(id);

  return {
    title: `${child.name} — карта островов`,
    description: `Острова умножения для ${child.name}: уроки, звёзды и битвы с драконом.`,
  };
}

export default async function ChildPage({ params }: ChildPageProps) {
  const { id } = await params;
  const child = getChildById(id);

  return (
    <>
      <AppHeader active="dashboard" />
      <ChildWorldMap childId={child.id} />
    </>
  );
}

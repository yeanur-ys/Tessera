import { notFound } from "next/navigation";
import { api } from "@/api";
import { CaseDetail } from "@/features/console/CaseDetail";

export const dynamicParams = false;

export function generateStaticParams() {
  return api.cases().map((c) => ({ id: c.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Case ${id}` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const c = api.caseFile(id);
  if (!c) notFound();
  return <CaseDetail id={c.id} />;
}

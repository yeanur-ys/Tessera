import { notFound } from "next/navigation";
import { api } from "@/api";
import { DisputeDetail } from "@/features/regulator/Disputes";

export const dynamicParams = false;

export function generateStaticParams() {
  return api.disputes().disputes.map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Dispute ${id}` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!api.dispute(id)) notFound();
  return <DisputeDetail id={id} />;
}

import Catalog from "@/components/Catalog";
import { categories } from "@/data/navigation";

type Props = { params: Promise<{ category: string }> };
export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}
export async function generateMetadata({ params }: Props) {
  const { category } = await params;
  return { title: categories.find((c) => c.slug === category)?.name };
}
export default async function Category({ params }: Props) {
  return <Catalog category={(await params).category} />;
}

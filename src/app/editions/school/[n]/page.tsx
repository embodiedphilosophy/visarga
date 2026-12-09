import { notFound, redirect } from "next/navigation";

/** Old lesson links (/editions/school/4) go to the module page. */
export default async function Old({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  if (!Number.isInteger(n) || n < 1 || n > 10) notFound();
  redirect(`/editions/school/creating-critical-editions/module-${n}`);
}

import type { Metadata } from "next";
import { CourseLanding } from "../../../../components/editions/school/CourseLanding";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Creating Critical Editions" };
export default function Page() { return <CourseLanding slug="creating-critical-editions" />; }

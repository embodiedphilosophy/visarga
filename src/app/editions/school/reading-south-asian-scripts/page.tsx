import type { Metadata } from "next";
import { CourseLanding } from "../../../../components/editions/school/CourseLanding";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Reading South Asian Scripts" };
export default function Page() { return <CourseLanding slug="reading-south-asian-scripts" />; }

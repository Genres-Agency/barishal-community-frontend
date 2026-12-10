import { redirect } from "next/navigation";

/** The admin area currently has one tool: notice review. */
export default function AdminIndex() {
  redirect("/admin/notices");
}

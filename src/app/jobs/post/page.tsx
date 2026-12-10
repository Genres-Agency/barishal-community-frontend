import type { Metadata } from "next";
import JobPostForm from "@/components/jobs/JobPostForm";

export const metadata: Metadata = {
  title: "চাকরির বিজ্ঞাপন দিন — বিনামূল্যে",
  description: "বরিশালের দোকান, প্রতিষ্ঠান বা অফিসের শূন্যপদ বিনামূল্যে পোস্ট করুন। যাচাইয়ের পর প্রকাশ হয়।",
  alternates: { canonical: "/jobs/post" },
};

export default function JobPostPage() {
  return (
    <div className="container py-5 sm:py-8">
      <JobPostForm />
    </div>
  );
}

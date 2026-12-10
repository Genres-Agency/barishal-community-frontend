import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import JobPostForm from "@/components/jobs/JobPostForm";

export const metadata: Metadata = pageMetadata({
  title: "চাকরির বিজ্ঞাপন দিন — বিনামূল্যে",
  description: "বরিশালের দোকান, প্রতিষ্ঠান বা অফিসের শূন্যপদ বিনামূল্যে পোস্ট করুন। যাচাইয়ের পর প্রকাশ হয়।",
  path: "/jobs/post",
  image: "/og/jobs.png",
});

export default function JobPostPage() {
  return (
    <div className="container py-5 sm:py-8">
      <JobPostForm />
    </div>
  );
}

"use client";

import { LegalList } from "@/components/legal/LegalPage";
import { usePrivacyConfig } from "@/lib/privacyConfig";

export default function PrivacyPublicDetails() {
  const cfg = usePrivacyConfig();

  return (
    <LegalList
      items={[
        `A school's ratings, review count, and public reviews only appear once at least ${cfg.min_reviews_for_scores} reviews have been collected for that school, and category averages only appear once a category has at least ${cfg.min_reviews_for_category} ratings.`,
        `New reviews, review counts, and aggregate scores publish in batches of ${cfg.aggregate_batch_size} review changes or every ${cfg.aggregate_max_age_days} days (whichever comes first), rather than immediately after each submission.`,
        "Individual public review cards never display numeric star ratings. Ratings are only published as college-level and category-level averages so aggregates-only reviews cannot be worked out by subtraction.",
        `On public reviews, we coarsen dates to month and year, show attendance as broad recency buckets instead of exact years, and group rare campus roles (such as faculty or staff) into "Campus Community Member" when fewer than ${cfg.min_reviews_for_role} reviews share that role.`,
        "What you write appears on a public review only after a person on our team has approved it.",
        `Your optional answers about yourself default to private. You choose separately whether your disability answers and your other identity answers (age, race or ethnicity, LGBTQ+, or first-generation status) appear on your individual public review, only in anonymous college-level totals (shown once at least ${cfg.min_reviews_for_identity_group} reviewers share that identity), or are not shared. Self-described identity text on public reviews also requires human approval.`,
      ]}
    />
  );
}

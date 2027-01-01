"use client";

import { useEffect, useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export interface PrivacyConfig {
  min_reviews_for_scores: number;
  min_reviews_for_category: number;
  min_reviews_for_identity_group: number;
  min_reviews_for_role: number;
  aggregate_batch_size: number;
  aggregate_max_age_days: number;
}

export const DEFAULT_PRIVACY_CONFIG: PrivacyConfig = {
  min_reviews_for_scores: 10,
  min_reviews_for_category: 10,
  min_reviews_for_identity_group: 30,
  min_reviews_for_role: 5,
  aggregate_batch_size: 5,
  aggregate_max_age_days: 7,
};

let cachedConfig: PrivacyConfig | null = null;
let inflightRequest: Promise<PrivacyConfig> | null = null;

async function fetchPrivacyConfig(): Promise<PrivacyConfig> {
  if (cachedConfig) return cachedConfig;
  if (!inflightRequest) {
    inflightRequest = fetch(`${API_BASE_URL}/v0/privacy-config`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        const merged: PrivacyConfig = {
          ...DEFAULT_PRIVACY_CONFIG,
          ...(data && typeof data === "object" ? data : {}),
        };
        cachedConfig = merged;
        return merged;
      })
      .catch((err) => {
        console.warn(
          "Failed to fetch privacy config from server; using defaults.",
          err,
        );
        return DEFAULT_PRIVACY_CONFIG;
      })
      .finally(() => {
        inflightRequest = null;
      });
  }
  return inflightRequest;
}

export function usePrivacyConfig(): PrivacyConfig {
  const [config, setConfig] = useState<PrivacyConfig>(
    cachedConfig ?? DEFAULT_PRIVACY_CONFIG,
  );

  useEffect(() => {
    let active = true;
    fetchPrivacyConfig().then((next) => {
      if (active) setConfig(next);
    });
    return () => {
      active = false;
    };
  }, []);

  return config;
}

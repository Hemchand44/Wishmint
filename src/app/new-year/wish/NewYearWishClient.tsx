"use client";

import { useSearchParams } from "next/navigation";
import NewYearWish from "./NewYearWish";

function clean(value: string | null, fallback: string) {
  const trimmed = (value ?? "").trim().slice(0, 40);
  return trimmed || fallback;
}

export default function NewYearWishClient() {
  const params = useSearchParams();
  return (
    <NewYearWish
      senderName={clean(params.get("name"), "Someone who loves you")}
      relation={clean(params.get("relation"), "Friend")}
    />
  );
}

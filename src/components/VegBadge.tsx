"use client";

export function VegBadge({ veg }: { veg: boolean }) {
  return (
    <span
      className={`inline-flex items-center justify-center w-4 h-4 rounded-[3px] border shrink-0 ${
        veg ? "border-[#2E7D5B]" : "border-[#B42318]"
      }`}
      title={veg ? "Vegetarian" : "Non-vegetarian"}
      aria-label={veg ? "Vegetarian" : "Non-vegetarian"}
    >
      <span
        className={`w-2 h-2 rounded-full ${
          veg ? "bg-[#2E7D5B]" : "bg-[#B42318]"
        }`}
      />
    </span>
  );
}

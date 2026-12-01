import { adPlacements, type AdPlacement } from "@/lib/ad-placements";

export function AdReservation({ placement }: { placement: AdPlacement }) {
  const reservation = adPlacements[placement];
  return (
    <div
      className="ad-reservation"
      data-ad-reservation={reservation.id}
      data-ad-format={reservation.format}
      data-ad-surface={reservation.surface}
      data-ad-state="dormant"
      hidden
      aria-hidden="true"
    />
  );
}

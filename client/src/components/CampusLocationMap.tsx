import { useCallback, useEffect, useRef, useState } from "react";
import {
  AdvancedMarker,
  APILoadingStatus,
  InfoWindow,
  Map as GoogleMap,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from "@vis.gl/react-google-maps";
import { ExternalLink, MapPin, Navigation } from "lucide-react";
import { useLanguage } from "./SiteShell";

interface ResolvedCampusPlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
}

const FALLBACK_CENTER: google.maps.LatLngLiteral = { lat: 24.8607, lng: 67.0011 };
const CAMPUS_TEXT_QUERIES = [
  "Al Mujeeb Garden Model Colony Karachi Pakistan",
  "Model Colony Karachi Pakistan",
];

function isQuotaError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("RESOURCE_EXHAUSTED") ||
    msg.includes("OVER_QUERY_LIMIT") ||
    msg.includes("QuotaExceeded") ||
    msg.includes("429")
  );
}

function CampusPlaceMarker({
  onResolved,
}: {
  onResolved: (place: ResolvedCampusPlace | null) => void;
}) {
  const map = useMap();
  const placesLib = useMapsLibrary("places");
  const { language } = useLanguage();
  const urdu = language === "ur";

  const [place, setPlace] = useState<ResolvedCampusPlace | null>(null);
  const [infoOpen, setInfoOpen] = useState(true);
  const [markerInstance, setMarkerInstance] =
    useState<google.maps.marker.AdvancedMarkerElement | null>(null);

  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{ key: string; promise: Promise<void> } | null>(null);
  const onResolvedRef = useRef(onResolved);
  onResolvedRef.current = onResolved;

  const markerRefCallback = useCallback(
    (marker: google.maps.marker.AdvancedMarkerElement | null) => {
      setMarkerInstance(marker);
    },
    [],
  );

  useEffect(() => {
    if (!placesLib || !map) return;

    const requestKey = CAMPUS_TEXT_QUERIES[0];
    if (lastFetchedKeyRef.current === requestKey) return;

    if (inFlightRef.current && inFlightRef.current.key === requestKey) {
      return;
    }

    let cancelled = false;

    const runLookup = async () => {
      try {
        for (const query of CAMPUS_TEXT_QUERIES) {
          const response = await placesLib.Place.searchByText({
            textQuery: query,
            fields: ["id", "displayName", "formattedAddress", "location"],
            region: "PK",
            maxResultCount: 1,
          });
          const match = response.places?.[0];
          if (match?.location) {
            const loc = {
              lat:
                typeof match.location.lat === "function"
                  ? match.location.lat()
                  : Number(match.location.lat),
              lng:
                typeof match.location.lng === "function"
                  ? match.location.lng()
                  : Number(match.location.lng),
            };
            const resolved: ResolvedCampusPlace = {
              id: match.id,
              displayName: match.displayName || "Darul Ifta Irshad-us-Saileen Karachi",
              formattedAddress:
                match.formattedAddress || "Al-Mujeeb Garden A-31, Model Colony, Karachi",
              location: loc,
            };
            if (!cancelled) {
              lastFetchedKeyRef.current = requestKey;
              setPlace(resolved);
              onResolvedRef.current(resolved);
              map.panTo(loc);
              map.setZoom(15);
            }
            return;
          }
        }

        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          onResolvedRef.current(null);
        }
      } catch (err) {
        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          if (isQuotaError(err)) {
            window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
          }
          onResolvedRef.current(null);
        }
      } finally {
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
      }
    };

    const promise = runLookup();
    inFlightRef.current = { key: requestKey, promise };

    return () => {
      cancelled = true;
    };
  }, [map, placesLib]);

  if (!place) return null;

  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    place.formattedAddress,
  )}&destination_place_id=${encodeURIComponent(place.id)}`;

  return (
    <>
      <AdvancedMarker
        ref={markerRefCallback}
        position={place.location}
        title="Darul Ifta Irshad-us-Saileen Karachi"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <div className="flex flex-col items-center drop-shadow-md transition-transform hover:scale-105">
          <svg
            width="36"
            height="44"
            viewBox="0 0 36 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path
              d="M18 1.5C8.887 1.5 1.5 8.887 1.5 18C1.5 29.74 15.86 41.22 17.36 42.39C17.74 42.68 18.26 42.68 18.64 42.39C20.14 41.22 34.5 29.74 34.5 18C34.5 8.887 27.113 1.5 18 1.5Z"
              fill="#075A9B"
              stroke="#D1AC5B"
              strokeWidth="2.5"
            />
            <circle cx="18" cy="17.5" r="6" fill="#FFF7DB" />
          </svg>
        </div>
      </AdvancedMarker>

      {infoOpen && markerInstance && (
        <InfoWindow
          anchor={markerInstance}
          maxWidth={270}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#10223A]" dir={urdu ? "rtl" : "ltr"}>
            <p className="font-display text-sm font-bold text-[#075A9B]">
              {urdu
                ? "دارالافتاء ارشاد السائلین کراچی"
                : "Darul Ifta Irshad-us-Saileen"}
            </p>
            <p className="mt-1 font-sans text-xs leading-5 text-[#475569]">
              Al-Mujeeb Garden A-31, Model Colony, Karachi
            </p>
            <p className="mt-0.5 font-sans text-[11px] text-[#64748B]">
              {place.formattedAddress}
            </p>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 font-sans text-xs font-bold text-[#075A9B] underline"
            >
              <span>{urdu ? "سمت معلوم کریں" : "Get Directions"}</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function CampusLocationMap({ heightClass = "h-[340px]" }: { heightClass?: string }) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const status = useApiLoadingStatus();
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedCampusPlace | null>(null);
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
    }
  }, [status]);

  const externalMapsUrl = resolvedPlace
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        resolvedPlace.formattedAddress,
      )}&query_place_id=${encodeURIComponent(resolvedPlace.id)}`
    : "https://www.google.com/maps/search/?api=1&query=Al+Mujeeb+Garden+A31+Model+Colony+Karachi+Pakistan";

  const mapUnavailable =
    !apiKey ||
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE;

  if (mapUnavailable) {
    return (
      <div
        className={`flex ${heightClass} w-full flex-col justify-between border border-[#D7CEC0] dark:border-white/15 bg-[#FCFAF5] dark:bg-[#071F3D] p-6`}
        dir={urdu ? "rtl" : "ltr"}
      >
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#D1AC5B]/50 bg-[#075A9B]/10 text-[#075A9B] dark:text-[#D1AC5B]">
            <MapPin className="h-5 w-5" />
          </div>
          <div>
            <p className="font-sans text-[11px] font-bold uppercase tracking-[0.16em] text-[#C89C46]">
              {urdu ? "مرکزی پتہ" : "CAMPUS ADDRESS"}
            </p>
            <h4 className="mt-1 font-display text-xl text-[#10223A] dark:text-white">
              Al-Mujeeb Garden A-31, Model Colony, Karachi
            </h4>
            <p className="mt-1 font-urdu text-base leading-8 text-[#52627A] dark:text-white/75">
              المجیب گارڈن اے-31 ماڈل کالونی کراچی، پاکستان
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DDD0] dark:border-white/10 pt-4">
          <span className="font-sans text-xs text-[#64748B] dark:text-white/60">
            {urdu
              ? "تفصیلی راستے کے لیے گوگل میپس پر کھولیں۔"
              : "Open directions directly in Google Maps."}
          </span>
          <a
            href={externalMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#075A9B] px-4 py-2 font-sans text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0B345B]"
          >
            <Navigation className="h-3.5 w-3.5" />
            <span>{urdu ? "گوگل میپس میں کھولیں" : "Open in Google Maps"}</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden border border-[#D7CEC0] dark:border-white/15 bg-white dark:bg-[#071F3D]">
      <div className={`${heightClass} w-full relative`}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={FALLBACK_CENTER}
          defaultZoom={11}
          gestureHandling="cooperative"
          internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
          style={{ width: "100%", height: "100%" }}
        >
          <CampusPlaceMarker onResolved={setResolvedPlace} />
        </GoogleMap>
      </div>
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5DDD0] dark:border-white/10 bg-[#FCFAF5] dark:bg-[#05162C] px-4 py-3 text-xs"
        dir={urdu ? "rtl" : "ltr"}
      >
        <div className="flex items-center gap-2 text-[#475569] dark:text-white/80">
          <MapPin className="h-4 w-4 shrink-0 text-[#075A9B] dark:text-[#D1AC5B]" />
          <span>
            {resolvedPlace?.formattedAddress ||
              "Al-Mujeeb Garden A-31, Model Colony, Karachi, Pakistan"}
          </span>
        </div>
        <a
          href={externalMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 font-sans font-bold uppercase tracking-wider text-[#075A9B] dark:text-[#F3D794] hover:underline"
        >
          <span>{urdu ? "سمت معلوم کریں" : "Directions"}</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
}

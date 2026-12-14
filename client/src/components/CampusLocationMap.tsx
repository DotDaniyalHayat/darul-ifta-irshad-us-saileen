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
import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink, MapPin, Navigation } from "lucide-react";
import { useSpecularPointer } from "@/lib/appleMotion";
import { useLanguage } from "./SiteShell";

interface ResolvedCampusPlace {
  id: string;
  displayName: string;
  formattedAddress: string;
}

export const VERIFIED_COORDINATES: google.maps.LatLngLiteral = {
  lat: 24.909531,
  lng: 67.197787,
};
export const VERIFIED_DMS = '24°54\'34.3"N 67°11\'52.0"E';
export const VERIFIED_PLUS_CODE = "W55X+R47 Surti Housing Society, Karachi, Pakistan";
export const VERIFIED_ADDRESS = "Al-Mujeeb Garden A-31, Model Colony, Karachi, Pakistan";
export const DIRECTIONS_URL =
  "https://www.google.com/maps/dir/?api=1&destination=24.909531,67.197787";
export const GOOGLE_MAPS_SHARE_URL = "https://maps.app.goo.gl/XimsFVa4743Ho5sC9";
export const EMBED_MAP_URL =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3619.5!2d67.197787!3d24.909531!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjTCsDU0JzM0LjMiTiA2N8KwMTEnNTIuMCJF!5e0!3m2!1sen!2s!4v1700000000000";

const CAMPUS_TEXT_QUERY = "Al Mujeeb Garden A-31 Model Colony Karachi Pakistan";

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
  const prefersReducedMotion = useReducedMotion();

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

    const requestKey = CAMPUS_TEXT_QUERY;
    if (lastFetchedKeyRef.current === requestKey) return;
    if (inFlightRef.current && inFlightRef.current.key === requestKey) return;

    let cancelled = false;

    const runLookup = async () => {
      try {
        const response = await placesLib.Place.searchByText({
          textQuery: CAMPUS_TEXT_QUERY,
          fields: ["id", "displayName", "formattedAddress"],
          locationBias: VERIFIED_COORDINATES,
          region: "PK",
          maxResultCount: 1,
        });
        const match = response.places?.[0];
        if (!cancelled) {
          lastFetchedKeyRef.current = requestKey;
          if (match) {
            const resolved: ResolvedCampusPlace = {
              id: match.id,
              displayName: match.displayName || "Darul Ifta Irshad-us-Saileen Karachi",
              formattedAddress: match.formattedAddress || VERIFIED_ADDRESS,
            };
            setPlace(resolved);
            onResolvedRef.current(resolved);
          } else {
            onResolvedRef.current(null);
          }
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

  const directionsHref = place?.id
    ? `${DIRECTIONS_URL}&destination_place_id=${encodeURIComponent(place.id)}`
    : DIRECTIONS_URL;

  return (
    <>
      <AdvancedMarker
        ref={markerRefCallback}
        position={VERIFIED_COORDINATES}
        title="Darul Ifta Irshad-us-Saileen Karachi"
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <motion.div
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={
            prefersReducedMotion
              ? undefined
              : { duration: 2.2, repeat: Infinity, ease: "easeInOut" }
          }
          className="flex flex-col items-center drop-shadow-md transition-transform hover:scale-105"
        >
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
              fill="#123B66"
              stroke="#93C5FD"
              strokeWidth="2.5"
            />
            <circle cx="18" cy="17.5" r="6" fill="#FFFFFF" />
          </svg>
        </motion.div>
      </AdvancedMarker>

      {infoOpen && markerInstance && (
        <InfoWindow
          anchor={markerInstance}
          maxWidth={280}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="p-1 text-[#172B45]" dir={urdu ? "rtl" : "ltr"}>
            <p className={urdu ? "urdu-h3 font-bold text-[#123B66]" : "font-display text-sm font-bold text-[#123B66]"}>
              {urdu
                ? "دارالافتاء ارشاد السائلین کراچی"
                : "Darul Ifta Irshad-us-Saileen Karachi"}
            </p>
            <p className="ltr-isolate mt-1 font-sans text-xs leading-5 text-[#4A6282]">
              {VERIFIED_ADDRESS}
            </p>
            <p className="ltr-isolate mt-0.5 font-mono text-[11px] text-[#64748B]">
              Plus Code: W55X+R47 · 24.909531, 67.197787
            </p>
            <a
              href={directionsHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`mt-2 inline-flex items-center gap-1 font-bold text-[#2878D0] underline hover:text-[#123B66] ${
                urdu ? "urdu-label" : "font-sans text-xs"
              }`}
            >
              <span>{urdu ? "سمت معلوم کریں" : "Get Directions"}</span>
              <ExternalLink className="h-3 w-3 shrink-0" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function CampusLocationMap({
  heightClass = "h-[300px] sm:h-[400px]",
}: {
  heightClass?: string;
}) {
  const { language } = useLanguage();
  const urdu = language === "ur";
  const status = useApiLoadingStatus();
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedCampusPlace | null>(null);
  const { ref: mapCardRef, handlers: mapSpecular } = useSpecularPointer<HTMLDivElement>();
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "";

  useEffect(() => {
    if (status === APILoadingStatus.AUTH_FAILURE) {
      window.dispatchEvent(new CustomEvent("gmp-quota-exceeded"));
    }
  }, [status]);

  const mapUnavailable =
    !apiKey ||
    status === APILoadingStatus.FAILED ||
    status === APILoadingStatus.AUTH_FAILURE;

  const directionsHref = resolvedPlace?.id
    ? `${DIRECTIONS_URL}&destination_place_id=${encodeURIComponent(resolvedPlace.id)}`
    : DIRECTIONS_URL;

  return (
    <div
      ref={mapCardRef}
      {...mapSpecular}
      className="map-container liquid-glass-strong liquid-specular-track relative overflow-hidden rounded-2xl border border-[#2878D0]/24 dark:border-white/18"
    >
      <div className={`${heightClass} relative z-10 w-full`}>
        {mapUnavailable ? (
          <iframe
            src={EMBED_MAP_URL}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Darul Ifta Irshad-us-Saileen Karachi Location"
            className="h-full w-full"
          />
        ) : (
          <GoogleMap
            mapId="DEMO_MAP_ID"
            defaultCenter={VERIFIED_COORDINATES}
            defaultZoom={16}
            gestureHandling="cooperative"
            internalUsageAttributionIds={["gmp_mcp_codeassist_v1_aistudio"]}
            style={{ width: "100%", height: "100%" }}
          >
            <CampusPlaceMarker onResolved={setResolvedPlace} />
          </GoogleMap>
        )}
      </div>

      <div
        className="relative z-10 flex flex-col justify-between gap-4 border-t border-[#2878D0]/18 dark:border-white/12 bg-white/92 dark:bg-[#0A192F]/92 px-4 py-4 text-xs sm:flex-row sm:items-center sm:px-5"
        dir={urdu ? "rtl" : "ltr"}
      >
        <div className="space-y-1 text-[#334E6E] dark:text-white/85">
          <div className="flex items-start gap-2 font-sans font-semibold text-[#172B45] dark:text-white">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2878D0] dark:text-[#93C5FD]" />
            <span className="ltr-isolate">{VERIFIED_ADDRESS}</span>
          </div>
          <p className="ltr-isolate font-sans text-[11px] text-[#4A6282] dark:text-white/70">
            Plus Code: <span className="font-mono font-semibold">{VERIFIED_PLUS_CODE}</span>
          </p>
          <p className="ltr-isolate font-mono text-[11px] text-[#4A6282] dark:text-white/60">
            Coordinates: 24.909531, 67.197787 ({VERIFIED_DMS})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className={`apple-press-btn inline-flex items-center gap-2 rounded-xl bg-[#123B66] px-4 py-2 font-bold text-white transition-colors hover:bg-[#2878D0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2878D0] focus-visible:ring-offset-2 ${
              urdu ? "urdu-btn" : "font-sans text-xs"
            }`}
          >
            <Navigation className="h-3.5 w-3.5 shrink-0" />
            <span>{urdu ? "سمت معلوم کریں" : "Get Directions"}</span>
          </a>
          <a
            href={GOOGLE_MAPS_SHARE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`apple-press-btn inline-flex items-center gap-1.5 rounded-xl border border-[#2878D0]/30 dark:border-white/24 bg-white/88 dark:bg-[#123B66] px-3.5 py-2 font-semibold text-[#123B66] dark:text-[#DCEBFA] transition hover:border-[#2878D0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2878D0] focus-visible:ring-offset-2 ${
              urdu ? "urdu-btn" : "font-sans text-xs"
            }`}
          >
            <span>{urdu ? "گوگل میپس" : "Google Maps"}</span>
            <ExternalLink className="h-3 w-3 shrink-0" />
          </a>
        </div>
      </div>
    </div>
  );
}

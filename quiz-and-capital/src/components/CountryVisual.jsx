import { useId, useMemo } from "react";
import { feature } from "topojson-client";
import { geoNaturalEarth1, geoMercator, geoPath, geoGraticule10 } from "d3-geo";
import worldAtlas from "world-atlas/countries-110m.json";

// Parse TopoJSON once for the entire app (0ms per question)
const WORLD_GEO = feature(worldAtlas, worldAtlas.objects.countries);
const FEATURES_BY_ID = new Map();
for (const f of WORLD_GEO.features) {
  const padded = String(f.id ?? "").padStart(3, "0");
  FEATURES_BY_ID.set(padded, f);
}

const REGION_PALETTE = {
  Africa: { fill: "#E07A5F", stroke: "#FFF8F4", oceanA: "#E6F3F8", oceanB: "#F4F9FC", badge: "bg-[#E07A5F]/15 text-[#9B3D26]" },
  Europe: { fill: "#2563EB", stroke: "#F8FAFF", oceanA: "#E3EEFC", oceanB: "#F2F7FE", badge: "bg-[#2563EB]/12 text-[#1D4ED8]" },
  Asia: { fill: "#D97706", stroke: "#FFFDF5", oceanA: "#E6F2F4", oceanB: "#F4FAFA", badge: "bg-[#F59E0B]/20 text-[#92400E]" },
  Americas: { fill: "#059669", stroke: "#F2FDF8", oceanA: "#E1F3F5", oceanB: "#F1FAFB", badge: "bg-[#10B981]/18 text-[#065F46]" },
  Oceania: { fill: "#7C3AED", stroke: "#FAF7FF", oceanA: "#DFEEFB", oceanB: "#F0F6FE", badge: "bg-[#7C3AED]/14 text-[#5B21B6]" },
};

// Custom bounding boxes for countries with distant overseas territories or antimeridian wraps
const CUSTOM_BOUNDS = {
  "250": [[-5.5, 41.2], [9.8, 51.3]], // Metropolitan France
  "840": [[-126, 24], [-66, 50]], // Contiguous United States
  "643": [[26, 42], [180, 77]], // Russia main span
  "528": [[3.1, 50.6], [7.4, 53.7]], // European Netherlands
  "208": [[7.8, 54.4], [15.4, 57.9]], // Denmark proper
  "578": [[4.2, 57.7], [31.5, 71.3]], // Mainland Norway
  "242": [[176.8, -19.2], [180.0, -16.0]], // Fiji main islands
  "554": [[166, -47.5], [179, -34]], // New Zealand
};

function buildFitFeature(country, geoFeature) {
  const box = CUSTOM_BOUNDS[country.isoNumeric];
  if (box) {
    const [[minLon, minLat], [maxLon, maxLat]] = box;
    return {
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [minLon, minLat],
            [maxLon, minLat],
            [maxLon, maxLat],
            [minLon, maxLat],
            [minLon, minLat],
          ],
        ],
      },
    };
  }
  return geoFeature;
}

function getZoomedBoundsFeature(country, geoFeature) {
  const target = buildFitFeature(country, geoFeature);
  if (!target) return null;

  // For tiny island nations / small countries where 110m map might be small or missing
  if (country.coords && ["fj", "sb", "vu", "lb", "jm", "ht", "do", "si", "sk", "be", "nl", "ch", "rw", "sv", "cr", "pa", "lk", "qa"].includes(country.iso2)) {
    const [lon, lat] = country.coords;
    const padLon = country.iso2 === "qa" || country.iso2 === "lb" || country.iso2 === "rw" || country.iso2 === "sv" ? 4.5 : 6.5;
    const padLat = padLon * 0.62;
    return {
      type: "Feature",
      geometry: {
        type: "Polygon",
        coordinates: [
          [
            [lon - padLon, lat - padLat],
            [lon + padLon, lat - padLat],
            [lon + padLon, lat + padLat],
            [lon - padLon, lat + padLat],
            [lon - padLon, lat - padLat],
          ],
        ],
      },
    };
  }

  return target;
}

export function FlagBadge({ iso2, className = "w-10 h-7", rounded = "rounded-md" }) {
  return (
    <span
      className={`fi fi-${iso2} fi-cover ${rounded} ${className} shadow-sm border border-[#14213D]/12 shrink-0`}
      aria-hidden="true"
    />
  );
}

export function CountryVisual({
  country,
  variant = "large", // "large" | "card" | "mini"
  mode = "atlas", // "atlas" | "flag" | "map"
  showCapitalDot = true,
  className = "",
}) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const palette = REGION_PALETTE[country.region] || REGION_PALETTE.Europe;
  const dims =
    variant === "large"
      ? { w: 560, h: 310, pad: 34 }
      : variant === "mini"
        ? { w: 180, h: 112, pad: 14 }
        : { w: 360, h: 205, pad: 24 };

  const mapData = useMemo(() => {
    const targetFeature = FEATURES_BY_ID.get(country.isoNumeric);
    const fitTarget = getZoomedBoundsFeature(country, targetFeature);

    const isWideHighLat = ["643", "124", "578", "352", "752", "246"].includes(country.isoNumeric);
    const projection = isWideHighLat ? geoNaturalEarth1() : geoMercator();

    if (country.isoNumeric === "643") {
      projection.rotate([-95, 0]);
    } else if (country.isoNumeric === "242") {
      projection.rotate([-178, 0]);
    }

    if (fitTarget) {
      projection.fitExtent(
        [
          [dims.pad, dims.pad],
          [dims.w - dims.pad, dims.h - dims.pad],
        ],
        fitTarget
      );
    } else if (country.coords) {
      projection.center(country.coords).scale(550).translate([dims.w / 2, dims.h / 2]);
    }
    projection.clipExtent([
      [-20, -20],
      [dims.w + 20, dims.h + 20],
    ]);

    const pathGen = geoPath(projection);
    const neighbors = WORLD_GEO.features
      .filter((f) => String(f.id ?? "").padStart(3, "0") !== country.isoNumeric)
      .map((f) => ({ id: f.id, d: pathGen(f) }))
      .filter((item) => Boolean(item.d));

    const targetPath = targetFeature ? pathGen(targetFeature) : null;
    const graticulePath = pathGen(geoGraticule10());
    const capitalPoint = country.coords ? projection(country.coords) : null;

    return { neighbors, targetPath, graticulePath, capitalPoint };
  }, [country, dims.h, dims.pad, dims.w]);

  const gradId = `ocean_${reactId}`;
  const shadowId = `shadow_${reactId}`;

  if (mode === "flag") {
    return (
      <div
        className={`relative overflow-hidden bg-[#EFF4FA] flex items-center justify-center ${className}`}
        aria-label={`Flag of ${country.name}`}
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_25%,rgba(255,255,255,0.8),rgba(20,33,61,0.06))]" />
        <span
          className={`fi fi-${country.iso2} fi-cover w-full h-full block`}
          role="img"
          aria-label={`Flag of ${country.name}`}
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `linear-gradient(155deg, ${palette.oceanA} 0%, ${palette.oceanB} 100%)`,
      }}
    >
      <svg
        viewBox={`0 0 ${dims.w} ${dims.h}`}
        className="w-full h-full block"
        role="img"
        aria-label={`Map picture of ${country.name}`}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={palette.oceanA} />
            <stop offset="100%" stopColor={palette.oceanB} />
          </linearGradient>
          <filter id={shadowId} x="-15%" y="-15%" width="130%" height="130%">
            <feDropShadow dx="0" dy={variant === "large" ? 5 : 2.5} stdDeviation={variant === "large" ? 6 : 3} floodColor="#14213D" floodOpacity="0.22" />
          </filter>
        </defs>

        <rect width={dims.w} height={dims.h} fill={`url(#${gradId})`} />

        {/* Subtle latitude / longitude grid */}
        {mapData.graticulePath && (
          <path
            d={mapData.graticulePath}
            fill="none"
            stroke="#2563EB"
            strokeOpacity="0.1"
            strokeWidth={variant === "mini" ? 0.6 : 0.9}
          />
        )}

        {/* Neighboring landmasses for authentic atlas context */}
        <g>
          {mapData.neighbors.map((n, idx) => (
            <path
              key={`${n.id}_${idx}`}
              d={n.d}
              fill="#EFE9DC"
              stroke="#D5C8AF"
              strokeWidth={variant === "mini" ? 0.55 : 0.9}
              strokeLinejoin="round"
            />
          ))}
        </g>

        {/* Highlighted target country */}
        {mapData.targetPath && (
          <path
            d={mapData.targetPath}
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth={variant === "large" ? 2.4 : variant === "mini" ? 1.1 : 1.7}
            strokeLinejoin="round"
            filter={`url(#${shadowId})`}
          />
        )}

        {/* Subtle compass star marking the capital location (no text label!) */}
        {showCapitalDot &&
          mapData.capitalPoint &&
          Number.isFinite(mapData.capitalPoint[0]) &&
          Number.isFinite(mapData.capitalPoint[1]) && (
            <g transform={`translate(${mapData.capitalPoint[0]}, ${mapData.capitalPoint[1]})`}>
              <circle
                r={variant === "large" ? 12 : variant === "mini" ? 5 : 8}
                fill="#FCD34D"
                fillOpacity="0.32"
              />
              <circle
                r={variant === "large" ? 5.5 : variant === "mini" ? 2.5 : 4}
                fill="#F59E0B"
                stroke="#FFFFFF"
                strokeWidth={variant === "mini" ? 1 : 2}
              />
            </g>
          )}
      </svg>

      {/* Subtle corner flag badge when in atlas (Map + Flag) mode */}
      {mode === "atlas" && variant !== "mini" && (
        <div
          className={`absolute ${
            variant === "large" ? "bottom-3.5 left-3.5 p-1 rounded-xl" : "bottom-2.5 left-2.5 p-0.5 rounded-lg"
          } bg-white/95 backdrop-blur-sm shadow-md border border-[#14213D]/10 flex items-center`}
        >
          <FlagBadge
            iso2={country.iso2}
            className={variant === "large" ? "w-14 h-9 sm:w-16 sm:h-11" : "w-9 h-6"}
            rounded={variant === "large" ? "rounded-lg" : "rounded-md"}
          />
        </div>
      )}

      {/* Subtle decorative compass rose mark in large atlas cards */}
      {variant === "large" && (
        <div className="pointer-events-none absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/80 backdrop-blur-sm border border-[#14213D]/10 flex items-center justify-center text-[#14213D]/60 text-[10px] font-bold tracking-tighter">
          <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" fill="#2563EB" fillOpacity="0.16" stroke="#14213D" strokeOpacity="0.45" />
            <circle cx="12" cy="12" r="1.5" fill="#14213D" />
          </svg>
        </div>
      )}
    </div>
  );
}

export function getRegionBadgeClass(region) {
  return (REGION_PALETTE[region] || REGION_PALETTE.Europe).badge;
}

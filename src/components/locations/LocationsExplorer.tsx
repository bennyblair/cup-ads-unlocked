import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import type {
  GeoJSONSource,
  IControl,
  Map as MapLibreMap,
  MapGeoJSONFeature,
  MapMouseEvent,
} from "maplibre-gl"
import { ArrowRight, Coffee, LocateFixed, MapPin, Search } from "lucide-react"

type AustraliaBounds = [[number, number], [number, number]]

type MapLibreApi = {
  Map: new (options: {
    container: HTMLElement
    style: string
    bounds: AustraliaBounds
    fitBoundsOptions: { padding: number; maxZoom: number }
    minZoom: number
    maxZoom: number
    attributionControl: { compact: boolean }
  }) => MapLibreMap
  NavigationControl: new (options: { showCompass: boolean }) => IControl
}

import {
  getAdvertiserRequestUrl,
  networkLocations,
  type NetworkLocation,
  type NetworkLocationKind,
} from "@/data/locations"
import {
  cafesUpdatedEvent,
  getPublicCafeLocations,
} from "@/lib/cafe-api"
import { cn } from "@/lib/utils"
import type { PublicCafeLocation } from "@/types/cafes"

const mapStyle = "https://tiles.openfreemap.org/styles/positron"
// Southwest then northeast, longitude first. Covers the mainland and Tasmania.
const australiaBounds: AustraliaBounds = [
  [112, -44],
  [154, -10],
]
// Suburb / city-area ceiling. Street zoom stays unavailable.
const coverageMaxZoom = 11
const coverageFocusZoom = 10.2

interface LocationArea {
  id: string
  kind: NetworkLocationKind
  name: string
  address: string
  state: NetworkLocation["state"]
  coordinates: NetworkLocation["coordinates"]
  locations: NetworkLocation[]
}

const getAreaId = (location: NetworkLocation) =>
  location.kind === "cafe"
    ? `cafe:${location.state}:${location.suburb.trim().toLowerCase()}`
    : location.id

const getCafeAreaName = (location: NetworkLocation) => {
  const withoutState = location.address
    .replace(/^Near\s+/i, "")
    .replace(/,\s*(ACT|NSW|NT|QLD|SA|TAS|VIC|WA)$/i, "")
    .replace(/\s+area$/i, "")
    .trim()

  return withoutState || location.suburb
}

const groupLocationsByArea = (locations: NetworkLocation[]) => {
  const groups = new Map<string, LocationArea>()

  locations.forEach((location) => {
    const id = getAreaId(location)
    const existing = groups.get(id)

    if (existing) {
      existing.locations.push(location)
      const count = existing.locations.length
      existing.coordinates = [
        (existing.coordinates[0] * (count - 1) + location.coordinates[0]) /
          count,
        (existing.coordinates[1] * (count - 1) + location.coordinates[1]) /
          count,
      ]
      return
    }

    const name =
      location.kind === "cafe" ? getCafeAreaName(location) : location.name

    groups.set(id, {
      id,
      kind: location.kind,
      name,
      address:
        location.kind === "cafe"
          ? `${name}, ${location.state}`
          : location.address,
      state: location.state,
      coordinates: [...location.coordinates],
      locations: [location],
    })
  })

  return [...groups.values()].sort((first, second) => {
    if (first.kind === "cafe" && second.kind === "cafe") {
      return (
        second.locations.length - first.locations.length ||
        first.name.localeCompare(second.name)
      )
    }

    return first.name.localeCompare(second.name)
  })
}

const median = (values: number[]) => {
  const sorted = [...values].sort((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2
  }
  return sorted[middle]
}

// One coarse centre per area, snapped so a circle cannot sit on a single venue
// or on an outlying scatter point (including the Port Melbourne harbour dot).
const areaDisplayCoordinate = (
  area: LocationArea,
): NetworkLocation["coordinates"] => {
  const step = 0.02
  const longitude = median(
    area.locations.map((location) => location.coordinates[0]),
  )
  const latitude = median(
    area.locations.map((location) => location.coordinates[1]),
  )

  return [
    Math.round(longitude / step) * step,
    Math.round(latitude / step) * step,
  ]
}

const toAreaCollection = (areas: LocationArea[]) => ({
  type: "FeatureCollection" as const,
  features: areas.map((area) => ({
    type: "Feature" as const,
    id: area.id,
    geometry: {
      type: "Point" as const,
      coordinates: areaDisplayCoordinate(area),
    },
    properties: {
      areaId: area.id,
      name: area.name,
      count: area.locations.length,
    },
  })),
})

const LocationsExplorer = ({
  className,
  compact = false,
}: {
  className?: string
  compact?: boolean
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<MapLibreMap | null>(null)
  const areasRef = useRef<LocationArea[]>([])
  const [selectedAreaId, setSelectedAreaId] = useState("")
  const [query, setQuery] = useState("")
  const [publishedCafes, setPublishedCafes] = useState<PublicCafeLocation[]>([])

  const allLocations = useMemo(
    () => [...publishedCafes, ...networkLocations],
    [publishedCafes],
  )

  useEffect(() => {
    let cancelled = false

    const loadPublishedCafes = async () => {
      try {
        const cafes = await getPublicCafeLocations()
        if (!cancelled) {
          setPublishedCafes(cafes)
        }
      } catch {
        if (!cancelled) {
          setPublishedCafes([])
        }
      }
    }

    void loadPublishedCafes()
    window.addEventListener(cafesUpdatedEvent, loadPublishedCafes)

    return () => {
      cancelled = true
      window.removeEventListener(cafesUpdatedEvent, loadPublishedCafes)
    }
  }, [])

  const cafeAreas = useMemo(
    () =>
      groupLocationsByArea(
        allLocations.filter((location) => location.kind === "cafe"),
      ),
    [allLocations],
  )
  const cafeCount = allLocations.filter(
    (location) => location.kind === "cafe",
  ).length

  const filteredLocations = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return allLocations.filter((location) => {
      const isPartnerCafe = location.kind === "cafe"
      const matchesQuery =
        !normalizedQuery ||
        `${location.name} ${location.address} ${location.suburb} ${location.state}`
          .toLowerCase()
          .includes(normalizedQuery)

      return isPartnerCafe && matchesQuery
    })
  }, [allLocations, query])

  const filteredAreas = useMemo(
    () => groupLocationsByArea(filteredLocations),
    [filteredLocations],
  )
  areasRef.current = filteredAreas

  const selectedArea =
    filteredAreas.find((area) => area.id === selectedAreaId) ??
    filteredAreas[0]

  const selectedRequestLocation: NetworkLocation | undefined = selectedArea
    ? {
        ...selectedArea.locations[0],
        id: selectedArea.id,
        name: selectedArea.name,
        address: selectedArea.address,
        coordinates: selectedArea.coordinates,
      }
    : undefined

  useEffect(() => {
    let cancelled = false
    let resizeObserver: ResizeObserver | null = null

    const start = async () => {
      const [loaded] = await Promise.all([
        import("maplibre-gl"),
        import("maplibre-gl/dist/maplibre-gl.css"),
      ])
      const maplibregl = (loaded as { default: MapLibreApi }).default
      if (cancelled || !mapContainerRef.current || mapRef.current) {
        return
      }

      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: mapStyle,
        bounds: australiaBounds,
        fitBoundsOptions: { padding: 24, maxZoom: coverageMaxZoom },
        minZoom: 2,
        maxZoom: coverageMaxZoom,
        attributionControl: { compact: true },
      })

      mapRef.current = map
      map.dragRotate.disable()
      map.touchZoomRotate.disableRotation()
      map.addControl(
        new maplibregl.NavigationControl({ showCompass: false }),
        "top-right",
      )

      let viewingAustralia = true
      const showAustralia = () => {
        if (!viewingAustralia || !map.isStyleLoaded()) return
        map.resize()
        map.fitBounds(australiaBounds, {
          padding: 24,
          maxZoom: coverageMaxZoom,
          duration: 0,
        })
      }
      map.on("movestart", (event) => {
        if (event.originalEvent) viewingAustralia = false
      })
      resizeObserver = new ResizeObserver(() => {
        if (viewingAustralia) showAustralia()
        else map.resize()
      })
      resizeObserver.observe(mapContainerRef.current)

      map.on("load", () => {
        map.addSource("cupspace-areas", {
          type: "geojson",
          data: toAreaCollection(areasRef.current),
        })

        map.addLayer({
          id: "cafe-area-halo",
          type: "circle",
          source: "cupspace-areas",
          paint: {
            "circle-color": "#176746",
            "circle-opacity": 0.22,
            "circle-blur": 0.75,
            "circle-radius": [
              "interpolate",
              ["linear"],
              ["zoom"],
              2.4,
              18,
              6,
              32,
              8,
              48,
              11,
              84,
            ],
          },
        })

        map.addLayer({
          id: "cafe-area",
          type: "circle",
          source: "cupspace-areas",
          paint: {
            "circle-color": "#176746",
            "circle-opacity": 0.72,
            "circle-blur": 0.25,
            "circle-stroke-color": "#ffffff",
            "circle-stroke-width": 2,
            "circle-radius": [
              "interpolate",
              ["linear"],
              ["zoom"],
              2.4,
              10,
              6,
              18,
              8,
              28,
              11,
              52,
            ],
          },
        })

        map.addLayer({
          id: "cafe-area-count",
          type: "symbol",
          source: "cupspace-areas",
          minzoom: 6,
          layout: {
            "text-field": ["to-string", ["get", "count"]],
            "text-size": 12,
          },
          paint: {
            "text-color": "#ffffff",
          },
        })

        map.addLayer({
          id: "cafe-area-hit",
          type: "circle",
          source: "cupspace-areas",
          paint: {
            "circle-radius": [
              "interpolate",
              ["linear"],
              ["zoom"],
              2.4,
              18,
              6,
              32,
              8,
              48,
              11,
              84,
            ],
            "circle-color": "#176746",
            "circle-opacity": 0.01,
          },
        })

        const getFeatureCoordinates = (feature: MapGeoJSONFeature) =>
          (feature.geometry as GeoJSON.Point | undefined)?.coordinates as
            | [number, number]
            | undefined

        const focusCoverage = (feature: MapGeoJSONFeature) => {
          const areaId = feature.properties?.areaId
          if (typeof areaId === "string") {
            setSelectedAreaId(areaId)
          }

          const coordinates = getFeatureCoordinates(feature)
          if (!coordinates) return

          map.flyTo({
            center: coordinates,
            zoom: Math.min(
              coverageMaxZoom,
              Math.max(map.getZoom(), coverageFocusZoom),
            ),
            duration: 850,
            essential: true,
          })
        }

        const getInteractiveFeatures = (event: MapMouseEvent) =>
          map.queryRenderedFeatures(event.point, { layers: ["cafe-area-hit"] })

        map.on("click", (event) => {
          const feature = getInteractiveFeatures(event)[0]
          if (feature) focusCoverage(feature)
        })

        map.on("mousemove", (event) => {
          map.getCanvas().style.cursor = getInteractiveFeatures(event).length
            ? "pointer"
            : ""
        })

        map.on("mouseout", () => {
          map.getCanvas().style.cursor = ""
        })

        showAustralia()
      })
    }

    void start()

    return () => {
      cancelled = true
      resizeObserver?.disconnect()
      mapRef.current?.remove()
      mapRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    if (!map) {
      return
    }

    const updateSources = () => {
      ;(map.getSource("cupspace-areas") as GeoJSONSource | undefined)?.setData(
        toAreaCollection(filteredAreas),
      )
    }

    if (map.isStyleLoaded() && map.getSource("cupspace-areas")) {
      updateSources()
    } else {
      map.once("load", updateSources)
    }
  }, [filteredAreas])

  const focusArea = (area: LocationArea) => {
    setSelectedAreaId(area.id)
    const map = mapRef.current
    if (!map) return

    map.flyTo({
      center: areaDisplayCoordinate(area),
      zoom: coverageFocusZoom,
      essential: true,
    })
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-none border-2 border-foreground bg-card",
        className,
      )}
    >
      <div className="grid lg:h-[680px] lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.75fr)]">
        <div className="relative min-h-[360px] sm:min-h-[430px] lg:min-h-[680px]">
          <div
            ref={mapContainerRef}
            className="absolute inset-0"
            style={{ position: "absolute" }}
            aria-label="Map of CupSpace coverage areas across Australia. Circles show a suburb or city area, not an exact café."
          />

          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-2 sm:right-auto">
            <div className="flex items-center gap-2 border-2 border-foreground bg-background px-3 py-2 text-xs font-bold uppercase tracking-[0.08em] text-primary shadow-[4px_4px_0_hsl(var(--foreground))]">
              <span className="h-3 w-3 rounded-full bg-primary ring-2 ring-white" />
              Area coverage, not exact venues
            </div>
          </div>
        </div>

        <div className="flex min-h-0 flex-col bg-background">
          <div className="border-b border-border p-4 sm:p-5">
            <div className="flex items-center justify-between gap-4 border-2 border-foreground bg-primary p-4 text-primary-foreground">
              <span className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center border border-primary-foreground bg-primary text-primary-foreground">
                  <Coffee className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.14em] text-accent">
                    Live network
                  </span>
                  <span className="mt-0.5 block text-sm font-bold text-primary-foreground">
                    {cafeCount} cafés across {cafeAreas.length} areas
                  </span>
                </span>
              </span>
            </div>

            <label className="relative mt-4 block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <span className="sr-only">Search locations</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search live partner areas"
                className="h-11 w-full rounded-none border-2 border-input bg-card pl-10 pr-4 text-sm outline-none transition focus:ring-2 focus:ring-accent focus:ring-offset-2"
              />
            </label>

            <Link
              to={getAdvertiserRequestUrl()}
              className="group mt-3 inline-flex w-full items-center gap-3 border-2 border-foreground bg-accent px-4 py-3 text-foreground transition hover:bg-foreground hover:text-background"
            >
              <LocateFixed className="h-5 w-5 shrink-0" />
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-sm font-bold">
                  Request a specific suburb
                </span>
                <span className="block text-xs opacity-70">
                  Tell us where your campaign should run
                </span>
              </span>
              <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
            {selectedArea ? (
              <div className="mb-4 border-2 border-foreground bg-secondary p-4 sm:mb-5 sm:p-5">
                <div className="mb-3 flex items-center gap-2">
                  <Coffee className="h-5 w-5 text-primary" />
                  <span className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    Live partner coverage
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-primary">
                  {selectedArea.name}
                </h3>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {selectedArea.locations.length} partner {" "}
                  {selectedArea.locations.length === 1 ? "café" : "cafés"} available
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  Plan a multi-location campaign in this area. Exact venues
                  remain private until campaign confirmation.
                </p>
                <Link
                  to={getAdvertiserRequestUrl(selectedRequestLocation)}
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 border-2 border-foreground bg-primary px-4 py-3 text-sm font-bold uppercase tracking-[0.06em] text-primary-foreground transition hover:bg-foreground"
                >
                  Advertise in {selectedArea.name}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="mb-5 border-2 border-dashed border-border p-5 text-sm text-muted-foreground">
                No locations match those filters.
              </div>
            )}

            {compact ? (
              <Link
                to="/locations"
                className="group flex items-center gap-3 border-2 border-foreground bg-card p-4 transition hover:bg-foreground hover:text-background"
              >
                <MapPin className="h-5 w-5 shrink-0 text-primary group-hover:text-accent" />
                <span className="min-w-0 flex-1">
                  <span className="block font-bold">
                    View all {cafeAreas.length} areas
                  </span>
                  <span className="block text-xs opacity-70">
                    Search and compare the full network
                  </span>
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 transition group-hover:translate-x-0.5" />
              </Link>
            ) : (
              <>
                <div className="mb-3 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
                      Available now
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Grouped by campaign area
                    </p>
                  </div>
                  <span className="shrink-0 border border-foreground bg-secondary px-2.5 py-1 text-xs font-bold text-secondary-foreground">
                    {filteredAreas.length} {filteredAreas.length === 1 ? "area" : "areas"}
                  </span>
                </div>

                <div className="space-y-2" aria-label="Map coverage areas">
                  {filteredAreas.map((area) => (
                    <button
                      key={area.id}
                      type="button"
                      onClick={() => focusArea(area)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-none border-2 p-3 text-left transition",
                        selectedArea?.id === area.id
                          ? "border-primary/30 bg-primary/5"
                          : "border-transparent hover:border-border hover:bg-secondary/60",
                      )}
                    >
                      <MapPin
                        className="h-5 w-5 shrink-0 text-primary"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block font-semibold text-foreground">
                          {area.name}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {area.locations.length} partner {" "}
                          {area.locations.length === 1 ? "café" : "cafés"}
                        </span>
                      </span>
                      <span className="flex h-8 min-w-8 items-center justify-center border border-foreground bg-primary text-xs font-bold text-primary-foreground">
                        {area.locations.length}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

export default LocationsExplorer

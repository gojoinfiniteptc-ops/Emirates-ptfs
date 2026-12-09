import { useState, useMemo, useRef, useEffect } from 'react';
import {
  geoNaturalEarth1,
  geoOrthographic,
  geoPath,
  geoInterpolate,
  geoDistance,
  geoGraticule10,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas from 'world-atlas/countries-110m.json';
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ArrowRight,
  PlaneTakeoff,
  Clock,
  Navigation,
  Sparkles,
  Globe,
  Map as MapIcon,
  Search,
  Play,
  Pause,
  Route,
  Shuffle,
  X,
} from 'lucide-react';
import { AIRPORTS, Airport, DestinationRegion } from '../data/airlineData';
import { formatDuration } from '../data/worldDestinations';

interface InteractiveRouteMapProps {
  selectedRegion: 'All' | DestinationRegion;
  onSelectRegion: (region: 'All' | DestinationRegion) => void;
  onBookDestination: (airportCode: string, fromCode?: string) => void;
}

interface ViewportTransform {
  scale: number;
  tx: number;
  ty: number;
}

type ProjectionMode = 'flat' | 'globe';
type ExplorerMode = 'hub' | 'planner';
type DurationFilter = 'all' | 'short' | 'medium' | 'long';

const MAP_WIDTH = 1040;
const MAP_HEIGHT = 540;

const REGION_VIEWS: Record<'All' | DestinationRegion, ViewportTransform> = {
  All: { scale: 1, tx: 0, ty: 0 },
  'Middle East': { scale: 3.1, tx: -1255, ty: -460 },
  Europe: { scale: 2.9, tx: -975, ty: -145 },
  Asia: { scale: 2.15, tx: -865, ty: -310 },
  Americas: { scale: 1.75, tx: -100, ty: -165 },
  Africa: { scale: 2.1, tx: -655, ty: -420 },
  Australasia: { scale: 2.4, tx: -1285, ty: -585 },
};

const REGION_GLOBE_ROTATION: Record<'All' | DestinationRegion, [number, number]> = {
  All: [-55, -24],
  'Middle East': [-48, -25],
  Europe: [-10, -49],
  Asia: [-100, -22],
  Americas: [82, -16],
  Africa: [-22, 4],
  Australasia: [-144, 28],
};

const REGION_OPTIONS: ('All' | DestinationRegion)[] = [
  'All',
  'Middle East',
  'Europe',
  'Asia',
  'Americas',
  'Africa',
  'Australasia',
];

function buildGeodesicPath(
  from: [number, number],
  to: [number, number],
  projectPoint: (coord: [number, number]) => [number, number] | null,
  isGlobe: boolean,
  globeCenterLngLat: [number, number]
): { d: string; samplePoints: [number, number][] } {
  const interp = geoInterpolate(from, to);
  const steps = 48;
  const samplePoints: [number, number][] = [];
  const segments: string[] = [];
  let currentPath = '';
  let prevProjected: [number, number] | null = null;

  for (let i = 0; i <= steps; i++) {
    const coord = interp(i / steps);
    // For orthographic globe, hide points on the back hemisphere (> 90 deg from view center)
    if (isGlobe && geoDistance(coord, globeCenterLngLat) > Math.PI / 2 - 0.01) {
      if (currentPath) {
        segments.push(currentPath);
        currentPath = '';
      }
      prevProjected = null;
      continue;
    }

    const projected = projectPoint(coord);
    if (!projected) {
      if (currentPath) {
        segments.push(currentPath);
        currentPath = '';
      }
      prevProjected = null;
      continue;
    }

    samplePoints.push(projected);

    if (!prevProjected || (!isGlobe && Math.abs(projected[0] - prevProjected[0]) > MAP_WIDTH * 0.42)) {
      if (currentPath) segments.push(currentPath);
      currentPath = `M ${projected[0].toFixed(1)} ${projected[1].toFixed(1)}`;
    } else {
      currentPath += ` L ${projected[0].toFixed(1)} ${projected[1].toFixed(1)}`;
    }
    prevProjected = projected;
  }

  if (currentPath) segments.push(currentPath);
  return { d: segments.join(' '), samplePoints };
}

export function InteractiveRouteMap({
  selectedRegion,
  onSelectRegion,
  onBookDestination,
}: InteractiveRouteMapProps) {
  const [projectionMode, setProjectionMode] = useState<ProjectionMode>('flat');
  const [explorerMode, setExplorerMode] = useState<ExplorerMode>('hub');
  const [durationFilter, setDurationFilter] = useState<DurationFilter>('all');

  const [selectedCode, setSelectedCode] = useState<string>('LHR');
  const [plannerFrom, setPlannerFrom] = useState<string>('JFK');
  const [plannerTo, setPlannerTo] = useState<string>('SYD');

  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  // Flat map pan/zoom
  const [transform, setTransform] = useState<ViewportTransform>(REGION_VIEWS.All);
  // Globe rotation [lambda, phi] & zoom
  const [globeRotation, setGlobeRotation] = useState<[number, number]>([-55, -24]);
  const [globeZoom, setGlobeZoom] = useState<number>(1);

  // Live animated flight preview along the active route
  const [isSimulating, setIsSimulating] = useState(false);
  const [flightProgress, setFlightProgress] = useState(0);

  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{
    x: number;
    y: number;
    tx: number;
    ty: number;
    rotLambda: number;
    rotPhi: number;
  } | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const hub = useMemo(() => AIRPORTS.find((a) => a.code === 'DXB')!, []);

  const airportsByCode = useMemo(() => {
    const map = new Map<string, Airport>();
    AIRPORTS.forEach((a) => map.set(a.code, a));
    return map;
  }, []);

  const countriesGeo = useMemo(() => {
    const topo = worldAtlas as unknown as Topology<{
      countries: GeometryCollection;
    }>;
    return feature(topo, topo.objects.countries);
  }, []);

  const graticuleGeo = useMemo(() => geoGraticule10(), []);

  const flatProjection = useMemo(
    () =>
      geoNaturalEarth1()
        .scale(190)
        .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2 + 18]),
    []
  );

  const globeProjection = useMemo(
    () =>
      geoOrthographic()
        .scale(235 * globeZoom)
        .translate([MAP_WIDTH / 2, MAP_HEIGHT / 2])
        .rotate([globeRotation[0], globeRotation[1], 0])
        .clipAngle(90),
    [globeRotation, globeZoom]
  );

  const activeProjection = projectionMode === 'globe' ? globeProjection : flatProjection;
  const pathGenerator = useMemo(() => geoPath().projection(activeProjection), [activeProjection]);

  const globeCenterLngLat = useMemo<[number, number]>(
    () => [-globeRotation[0], -globeRotation[1]],
    [globeRotation]
  );

  // Filtered airports by region and flight-time slider
  const visibleAirports = useMemo(() => {
    return AIRPORTS.filter((airport) => {
      if (airport.code === 'DXB') return true;
      if (explorerMode === 'planner' && (airport.code === plannerFrom || airport.code === plannerTo)) {
        return true;
      }
      if (selectedRegion !== 'All' && airport.region !== selectedRegion) return false;
      if (durationFilter === 'short' && airport.flightMinutes > 240) return false;
      if (durationFilter === 'medium' && (airport.flightMinutes <= 240 || airport.flightMinutes > 540)) {
        return false;
      }
      if (durationFilter === 'long' && airport.flightMinutes <= 540) return false;
      return true;
    });
  }, [selectedRegion, durationFilter, explorerMode, plannerFrom, plannerTo]);

  const visibleCodes = useMemo(
    () => new Set(visibleAirports.map((a) => a.code)),
    [visibleAirports]
  );

  const activeAirport: Airport = airportsByCode.get(selectedCode) ?? airportsByCode.get('LHR')!;
  const originAirport: Airport = airportsByCode.get(plannerFrom) ?? airportsByCode.get('JFK')!;
  const destAirport: Airport = airportsByCode.get(plannerTo) ?? airportsByCode.get('SYD')!;
  const hoveredAirport = hoveredCode ? airportsByCode.get(hoveredCode) ?? null : null;

  // Compute planner itinerary metrics (Origin -> DXB -> Dest, or direct if one end is DXB)
  const plannerSummary = useMemo(() => {
    const leg1 = originAirport.code === 'DXB' ? null : originAirport;
    const leg2 = destAirport.code === 'DXB' ? null : destAirport;
    const totalKm = (leg1 ? leg1.distanceKm : 0) + (leg2 ? leg2.distanceKm : 0);
    const totalMinutes = (leg1 ? leg1.flightMinutes : 0) + (leg2 ? leg2.flightMinutes : 0);
    const totalMiles = (leg1 ? leg1.milesFromHub : 0) + (leg2 ? leg2.milesFromHub : 0);
    const stops = leg1 && leg2 ? 1 : 0;
    return { leg1, leg2, totalKm, totalMinutes, totalMiles, stops };
  }, [originAirport, destAirport]);

  // Projected airport screen coordinates
  const projectedAirports = useMemo(() => {
    const isGlobe = projectionMode === 'globe';
    return visibleAirports.map((airport) => {
      if (
        isGlobe &&
        geoDistance([airport.lng, airport.lat], globeCenterLngLat) > Math.PI / 2 - 0.02
      ) {
        return { airport, x: 0, y: 0, visibleOnHemisphere: false };
      }
      const coords = activeProjection([airport.lng, airport.lat]);
      return {
        airport,
        x: coords ? coords[0] : 0,
        y: coords ? coords[1] : 0,
        visibleOnHemisphere: Boolean(coords),
      };
    });
  }, [visibleAirports, projectionMode, globeCenterLngLat, activeProjection]);

  // Compute geodesic flight arcs for visible airports
  const flightArcs = useMemo(() => {
    const isGlobe = projectionMode === 'globe';
    const projectFn = (c: [number, number]) => activeProjection(c);

    if (explorerMode === 'planner') {
      const legs: { id: string; from: Airport; to: Airport; primary: boolean }[] = [];
      if (originAirport.code !== 'DXB') {
        legs.push({ id: `leg1-${originAirport.code}`, from: originAirport, to: hub, primary: true });
      }
      if (destAirport.code !== 'DXB') {
        legs.push({ id: `leg2-${destAirport.code}`, from: hub, to: destAirport, primary: true });
      }
      return legs.map((leg) => ({
        code: leg.to.code === 'DXB' ? leg.from.code : leg.to.code,
        id: leg.id,
        primary: leg.primary,
        ...buildGeodesicPath(
          [leg.from.lng, leg.from.lat],
          [leg.to.lng, leg.to.lat],
          projectFn,
          isGlobe,
          globeCenterLngLat
        ),
      }));
    }

    return visibleAirports
      .filter((a) => a.code !== 'DXB')
      .map((dest) => ({
        code: dest.code,
        id: `arc-${dest.code}`,
        primary: dest.code === selectedCode || dest.code === hoveredCode,
        ...buildGeodesicPath(
          [hub.lng, hub.lat],
          [dest.lng, dest.lat],
          projectFn,
          isGlobe,
          globeCenterLngLat
        ),
      }));
  }, [
    projectionMode,
    activeProjection,
    explorerMode,
    originAirport,
    destAirport,
    hub,
    globeCenterLngLat,
    visibleAirports,
    selectedCode,
    hoveredCode,
  ]);

  // Animate aircraft along active route when simulation is active
  useEffect(() => {
    if (!isSimulating) return;
    let frameId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      setFlightProgress((prev) => {
        const next = prev + dt * 0.18;
        return next >= 1 ? 0 : next;
      });
      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [isSimulating]);

  // Compute simulated plane position & heading angle
  const simulatedPlane = useMemo(() => {
    if (!isSimulating) return null;
    const isGlobe = projectionMode === 'globe';

    let fromCoord: [number, number] = [hub.lng, hub.lat];
    let toCoord: [number, number] = [activeAirport.lng, activeAirport.lat];
    let localT = flightProgress;

    if (explorerMode === 'planner') {
      if (originAirport.code !== 'DXB' && destAirport.code !== 'DXB') {
        if (flightProgress < 0.5) {
          fromCoord = [originAirport.lng, originAirport.lat];
          toCoord = [hub.lng, hub.lat];
          localT = flightProgress * 2;
        } else {
          fromCoord = [hub.lng, hub.lat];
          toCoord = [destAirport.lng, destAirport.lat];
          localT = (flightProgress - 0.5) * 2;
        }
      } else {
        fromCoord = [originAirport.lng, originAirport.lat];
        toCoord = [destAirport.lng, destAirport.lat];
      }
    } else if (activeAirport.code === 'DXB') {
      const london = airportsByCode.get('LHR')!;
      toCoord = [london.lng, london.lat];
    }

    const interp = geoInterpolate(fromCoord, toCoord);
    const currentCoord = interp(localT);
    const aheadCoord = interp(Math.min(1, localT + 0.02));

    if (isGlobe && geoDistance(currentCoord, globeCenterLngLat) > Math.PI / 2 - 0.02) {
      return null;
    }

    const p1 = activeProjection(currentCoord);
    const p2 = activeProjection(aheadCoord);
    if (!p1 || !p2) return null;

    const angle = (Math.atan2(p2[1] - p1[1], p2[0] - p1[0]) * 180) / Math.PI;
    return { x: p1[0], y: p1[1], angle };
  }, [
    isSimulating,
    projectionMode,
    hub,
    activeAirport,
    flightProgress,
    explorerMode,
    originAirport,
    destAirport,
    airportsByCode,
    globeCenterLngLat,
    activeProjection,
  ]);

  // Search autocomplete results
  const searchSuggestions = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    if (!q) return [];
    return AIRPORTS.filter(
      (a) =>
        a.city.toLowerCase().includes(q) ||
        a.country.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.airportName.toLowerCase().includes(q)
    ).slice(0, 7);
  }, [searchText]);

  const clampTransform = (scale: number, tx: number, ty: number): ViewportTransform => {
    const clampedScale = Math.min(5, Math.max(1, scale));
    const maxTx = 40;
    const minTx = MAP_WIDTH - MAP_WIDTH * clampedScale - 40;
    const maxTy = 40;
    const minTy = MAP_HEIGHT - MAP_HEIGHT * clampedScale - 40;
    return {
      scale: clampedScale,
      tx: clampedScale === 1 ? 0 : Math.min(maxTx, Math.max(minTx, tx)),
      ty: clampedScale === 1 ? 0 : Math.min(maxTy, Math.max(minTy, ty)),
    };
  };

  const handleZoom = (factor: number) => {
    if (projectionMode === 'globe') {
      setGlobeZoom((prev) => Math.min(2.6, Math.max(0.85, prev * factor)));
      return;
    }
    setTransform((prev) => {
      const nextScale = Math.min(5, Math.max(1, prev.scale * factor));
      const cx = MAP_WIDTH / 2;
      const cy = MAP_HEIGHT / 2;
      const ratio = nextScale / prev.scale;
      const nextTx = cx - (cx - prev.tx) * ratio;
      const nextTy = cy - (cy - prev.ty) * ratio;
      return clampTransform(nextScale, nextTx, nextTy);
    });
  };

  const focusAirportCamera = (airport: Airport) => {
    if (projectionMode === 'globe') {
      setGlobeRotation([-airport.lng, Math.max(-65, Math.min(65, -airport.lat))]);
      return;
    }
    const projected = flatProjection([airport.lng, airport.lat]);
    if (projected) {
      const targetScale = Math.max(transform.scale, 2.2);
      const nextTx = MAP_WIDTH / 2 - projected[0] * targetScale;
      const nextTy = MAP_HEIGHT / 2 - projected[1] * targetScale;
      setTransform(clampTransform(targetScale, nextTx, nextTy));
    }
  };

  const handleRegionChange = (region: 'All' | DestinationRegion) => {
    onSelectRegion(region);
    if (projectionMode === 'globe') {
      setGlobeRotation(REGION_GLOBE_ROTATION[region]);
      setGlobeZoom(region === 'All' ? 1 : 1.35);
    } else {
      const preset = REGION_VIEWS[region];
      setTransform(clampTransform(preset.scale, preset.tx, preset.ty));
    }
    if (region !== 'All') {
      const firstInRegion = AIRPORTS.find((a) => a.region === region && a.code !== 'DXB');
      if (firstInRegion) setSelectedCode(firstInRegion.code);
    }
  };

  const handleSelectAirport = (airport: Airport) => {
    setSelectedCode(airport.code);
    if (explorerMode === 'planner' && airport.code !== plannerFrom) {
      setPlannerTo(airport.code);
    }
    focusAirportCamera(airport);
  };

  const handleSurpriseDestination = () => {
    const pool = visibleAirports.filter((a) => a.code !== 'DXB' && a.code !== selectedCode);
    const list = pool.length > 0 ? pool : AIRPORTS.filter((a) => a.code !== 'DXB');
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) {
      setExplorerMode('hub');
      setSelectedCode(pick.code);
      focusAirportCamera(pick);
      setFlightProgress(0);
      setIsSimulating(true);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    if ((e.target as HTMLElement).closest('g[data-marker="true"]')) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      tx: transform.tx,
      ty: transform.ty,
      rotLambda: globeRotation[0],
      rotPhi: globeRotation[1],
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore unsupported capture
    }
  };

  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const start = dragStartRef.current;
    if (!isDragging || !start || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    if (projectionMode === 'globe') {
      const sensitivity = 0.32 / globeZoom;
      const nextLambda = start.rotLambda + (e.clientX - start.x) * sensitivity;
      const nextPhi = Math.max(
        -75,
        Math.min(75, start.rotPhi - (e.clientY - start.y) * sensitivity)
      );
      setGlobeRotation([nextLambda, nextPhi]);
      return;
    }

    const scaleX = MAP_WIDTH / rect.width;
    const scaleY = MAP_HEIGHT / rect.height;
    const nextTx = start.tx + (e.clientX - start.x) * scaleX;
    const nextTy = start.ty + (e.clientY - start.y) * scaleY;
    setTransform((prev) => clampTransform(prev.scale, nextTx, nextTy));
  };

  const handlePointerUp = (e?: React.PointerEvent<SVGSVGElement>) => {
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<SVGSVGElement>) => {
    e.preventDefault();
    handleZoom(e.deltaY < 0 ? 1.18 : 0.85);
  };

  const currentScaleFactor = projectionMode === 'globe' ? globeZoom : transform.scale;
  const invMarkerScale = 1 / Math.sqrt(Math.max(1, currentScaleFactor));

  const simulatedDistanceKm =
    explorerMode === 'planner'
      ? Math.round(plannerSummary.totalKm * flightProgress)
      : Math.round(
          (activeAirport.code === 'DXB'
            ? airportsByCode.get('LHR')!.distanceKm
            : activeAirport.distanceKm) * flightProgress
        );

  return (
    <div className="rounded-2xl overflow-hidden border border-neutral-200 dark:border-white/10 shadow-2xl bg-white dark:bg-[#141318]">
      {/* Top Interactive Map Control Deck */}
      <div className="px-5 sm:px-7 py-5 border-b border-neutral-200 dark:border-white/10 bg-gradient-to-r from-[#FAF7F2] via-white to-[#FAF7F2] dark:from-[#1C1821] dark:via-[#15141A] dark:to-[#1C1821] space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-semibold text-[#D71921] dark:text-[#E6C987] tabular-nums">
              Complete Real-World Emirates Network · {AIRPORTS.length} Destinations · Showing{' '}
              {visibleAirports.length} Cities
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
              Interactive Worldwide Route Map & 3D Globe
            </h2>
          </div>

          {/* Search Bar + Map/Globe Toggle + Mode Toggle */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Instant City Jump Search */}
            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchText}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Fly to any city or code..."
                aria-label="Jump to any destination on the map"
                className="w-full h-10 pl-9 pr-8 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs font-medium text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => setSearchText('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}

              {searchFocused && searchSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-lg bg-white dark:bg-[#1A1920] border border-neutral-200 dark:border-white/15 shadow-xl z-40 overflow-hidden">
                  {searchSuggestions.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onMouseDown={() => {
                        if (selectedRegion !== 'All' && item.region !== selectedRegion) {
                          onSelectRegion('All');
                        }
                        if (durationFilter !== 'all') setDurationFilter('all');
                        handleSelectAirport(item);
                        setSearchText('');
                        setSearchFocused(false);
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-xs hover:bg-neutral-100 dark:hover:bg-white/10 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div>
                        <span className="font-semibold text-neutral-900 dark:text-white">
                          {item.city}
                        </span>
                        <span className="text-neutral-500 dark:text-neutral-400 ml-1.5">
                          {item.country}
                        </span>
                      </div>
                      <span className="font-mono font-semibold text-[#D71921] dark:text-[#E6C987]">
                        {item.code}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Explorer Mode: Hub Explorer vs Any-to-Any Route Planner */}
            <div className="flex items-center p-1 rounded-lg bg-neutral-100 dark:bg-white/5 border border-neutral-200/70 dark:border-white/10">
              <button
                type="button"
                onClick={() => {
                  setExplorerMode('hub');
                  setFlightProgress(0);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  explorerMode === 'hub'
                    ? 'emirates-gradient-red text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <PlaneTakeoff className="w-3.5 h-3.5" />
                <span>Dubai Hub</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setExplorerMode('planner');
                  setFlightProgress(0);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  explorerMode === 'planner'
                    ? 'emirates-gradient-red text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <Route className="w-3.5 h-3.5" />
                <span>Route Planner</span>
              </button>
            </div>

            {/* Flat Map vs 3D Spinning Globe Toggle */}
            <div className="flex items-center p-1 rounded-lg bg-neutral-100 dark:bg-white/5 border border-neutral-200/70 dark:border-white/10">
              <button
                type="button"
                onClick={() => setProjectionMode('flat')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  projectionMode === 'flat'
                    ? 'bg-neutral-900 dark:bg-[#E6C987] text-white dark:text-[#161108]'
                    : 'text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <MapIcon className="w-3.5 h-3.5" />
                <span>World Map</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setProjectionMode('globe');
                  setGlobeRotation([
                    -activeAirport.lng,
                    Math.max(-65, Math.min(65, -activeAirport.lat)),
                  ]);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                  projectionMode === 'globe'
                    ? 'bg-neutral-900 dark:bg-[#E6C987] text-white dark:text-[#161108]'
                    : 'text-neutral-600 dark:text-neutral-300'
                }`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>3D Globe</span>
              </button>
            </div>
          </div>
        </div>

        {/* Second Toolbar Row: Continents + Flight Duration Filter + Surprise Me */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-neutral-100 dark:bg-white/5">
            {REGION_OPTIONS.map((reg) => {
              const count =
                reg === 'All'
                  ? AIRPORTS.length
                  : AIRPORTS.filter((a) => a.region === reg).length;
              return (
                <button
                  key={reg}
                  type="button"
                  onClick={() => handleRegionChange(reg)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer tabular-nums ${
                    selectedRegion === reg
                      ? 'emirates-gradient-red text-white shadow-sm'
                      : 'text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {reg} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-neutral-100 dark:bg-white/5 text-xs">
              {(
                [
                  { id: 'all', label: 'All Flight Times' },
                  { id: 'short', label: 'Under 4h' },
                  { id: 'medium', label: '4h–9h' },
                  { id: 'long', label: 'Long-Haul 9h+' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDurationFilter(opt.id)}
                  className={`px-2.5 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    durationFilter === opt.id
                      ? 'bg-white dark:bg-[#272430] text-[#D71921] dark:text-[#E6C987] shadow-sm font-semibold'
                      : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSurpriseDestination}
              className="px-3.5 py-2 rounded-lg border border-[#C69C4E]/60 text-[#8F6820] dark:text-[#E6C987] hover:bg-[#C69C4E]/15 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Surprise Route</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Split: Interactive Map/Globe Canvas + Inspector / Route Planner Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12">
        {/* Interactive Map Viewport */}
        <div className="xl:col-span-8 relative bg-gradient-to-br from-[#EAE4DA] via-[#E3DCCF] to-[#D8CFC0] dark:from-[#0A0B10] dark:via-[#0F1118] dark:to-[#07080C] select-none overflow-hidden min-h-[420px] sm:min-h-[540px]">
          <svg
            ref={svgRef}
            viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
            className={`w-full h-full block touch-none ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onWheel={handleWheel}
            onDoubleClick={() => handleZoom(1.4)}
            role="img"
            aria-label="Interactive real-world Emirates route map showing all 144 worldwide destinations"
          >
            <defs>
              <linearGradient id="emiratesArcActive" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#D71921" />
                <stop offset="50%" stopColor="#F0CF85" />
                <stop offset="100%" stopColor="#D71921" />
              </linearGradient>
              <radialGradient id="hubGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#D71921" stopOpacity="0.7" />
                <stop offset="100%" stopColor="#D71921" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="globeOceanLight" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#F5F1E9" />
                <stop offset="65%" stopColor="#E1D9CB" />
                <stop offset="100%" stopColor="#CEC4B3" />
              </radialGradient>
              <radialGradient id="globeOceanDark" cx="40%" cy="35%" r="65%">
                <stop offset="0%" stopColor="#1B1F2E" />
                <stop offset="65%" stopColor="#10131D" />
                <stop offset="100%" stopColor="#08090F" />
              </radialGradient>
            </defs>

            <g
              transform={
                projectionMode === 'flat'
                  ? `translate(${transform.tx.toFixed(1)}, ${transform.ty.toFixed(
                      1
                    )}) scale(${transform.scale.toFixed(3)})`
                  : undefined
              }
              style={{
                transition:
                  projectionMode === 'flat' && !isDragging
                    ? 'transform 320ms cubic-bezier(0.16, 1, 0.3, 1)'
                    : 'none',
              }}
            >
              {/* Globe Sphere Backdrop */}
              {projectionMode === 'globe' && (
                <>
                  <circle
                    cx={MAP_WIDTH / 2}
                    cy={MAP_HEIGHT / 2}
                    r={235 * globeZoom}
                    className="fill-[url(#globeOceanLight)] dark:fill-[url(#globeOceanDark)] stroke-[#C69C4E]/45"
                    strokeWidth={1.5}
                  />
                  <path
                    d={pathGenerator(graticuleGeo) || ''}
                    fill="none"
                    className="stroke-neutral-500/15 dark:stroke-white/10"
                    strokeWidth={0.6}
                  />
                </>
              )}

              {/* Subtle Flat Graticule */}
              {projectionMode === 'flat' && (
                <path
                  d={pathGenerator(graticuleGeo) || ''}
                  fill="none"
                  className="stroke-neutral-500/15 dark:stroke-white/5"
                  strokeWidth={0.55 / transform.scale}
                />
              )}

              {/* World Landmasses (Accurate TopoJSON Countries) */}
              {countriesGeo.features.map((feat, idx) => {
                const d = pathGenerator(feat) || '';
                if (!d) return null;
                return (
                  <path
                    key={feat.id ?? idx}
                    d={d}
                    className="fill-[#FAF8F4] dark:fill-[#1D202A] stroke-[#CFC6B8] dark:stroke-[#2F3342]"
                    strokeWidth={projectionMode === 'flat' ? 0.5 / transform.scale : 0.6}
                  />
                );
              })}

              {/* Geodesic Great-Circle Flight Arcs */}
              {flightArcs.map((arc) => {
                if (!arc.d) return null;
                const isPrimary = arc.primary;
                return (
                  <path
                    key={arc.id}
                    d={arc.d}
                    fill="none"
                    stroke={isPrimary ? 'url(#emiratesArcActive)' : 'rgba(215, 25, 33, 0.24)'}
                    strokeWidth={
                      (isPrimary ? 2.8 : 0.95) * invMarkerScale
                    }
                    strokeLinecap="round"
                    className="pointer-events-none"
                    opacity={isPrimary ? 1 : 0.72}
                  />
                );
              })}

              {/* Interactive Airport City Pins */}
              {projectedAirports.map(({ airport, x, y, visibleOnHemisphere }) => {
                if (!visibleOnHemisphere) return null;
                const isHub = airport.code === 'DXB';
                const isSelected =
                  explorerMode === 'hub'
                    ? selectedCode === airport.code
                    : airport.code === plannerFrom || airport.code === plannerTo;
                const isHovered = hoveredCode === airport.code;

                return (
                  <g
                    key={airport.code}
                    data-marker="true"
                    transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`}
                    onClick={() => handleSelectAirport(airport)}
                    onMouseEnter={() => setHoveredCode(airport.code)}
                    onMouseLeave={() => setHoveredCode(null)}
                    className="cursor-pointer"
                    role="button"
                    tabIndex={0}
                    aria-label={`${airport.city} (${airport.code}), ${airport.country}`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelectAirport(airport);
                      }
                    }}
                  >
                    <circle r={9 * invMarkerScale} fill="transparent" />

                    {(isHub || isSelected) && (
                      <circle r={(isHub ? 14 : 11) * invMarkerScale} fill="url(#hubGlow)" />
                    )}

                    <circle
                      r={(isHub ? 5.8 : isSelected ? 5.2 : isHovered ? 4.8 : 2.9) * invMarkerScale}
                      className={
                        isHub
                          ? 'fill-[#D71921] stroke-[#F5DFA6]'
                          : isSelected
                          ? 'fill-[#C69C4E] stroke-white dark:stroke-[#141318]'
                          : isHovered
                          ? 'fill-[#F0CF85] stroke-[#D71921]'
                          : 'fill-[#D71921] stroke-white/90 dark:stroke-[#141318]'
                      }
                      strokeWidth={(isSelected || isHub ? 1.6 : 1) * invMarkerScale}
                    />

                    {(isHub || isSelected || isHovered || currentScaleFactor >= 2.6) && (
                      <text
                        y={-8.5 * invMarkerScale}
                        textAnchor="middle"
                        style={{ fontSize: `${Math.max(7.5, 10 * invMarkerScale)}px` }}
                        className="font-mono font-semibold fill-neutral-900 dark:fill-white pointer-events-none"
                      >
                        {airport.code}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Live Animated Aircraft Marker */}
              {simulatedPlane && (
                <g
                  transform={`translate(${simulatedPlane.x.toFixed(1)}, ${simulatedPlane.y.toFixed(
                    1
                  )}) rotate(${simulatedPlane.angle.toFixed(1)}) scale(${(
                    1.15 * invMarkerScale
                  ).toFixed(2)})`}
                  className="pointer-events-none"
                >
                  <circle r="11" fill="rgba(215, 25, 33, 0.25)" />
                  <path
                    d="M 8 0 L -5 -5.5 L -2.5 0 L -5 5.5 Z"
                    fill="#F5DFA6"
                    stroke="#9E0C14"
                    strokeWidth="1.2"
                  />
                </g>
              )}
            </g>
          </svg>

          {/* Floating Map Zoom & Reset Controls */}
          <div className="absolute top-4 right-4 flex flex-col gap-1.5 z-10">
            <button
              type="button"
              onClick={() => handleZoom(1.35)}
              aria-label="Zoom in"
              className="w-10 h-10 rounded-lg bg-white/95 dark:bg-[#1A1920]/95 text-neutral-800 dark:text-white border border-neutral-300 dark:border-white/15 shadow-md flex items-center justify-center hover:border-[#D71921] transition-colors cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.74)}
              aria-label="Zoom out"
              className="w-10 h-10 rounded-lg bg-white/95 dark:bg-[#1A1920]/95 text-neutral-800 dark:text-white border border-neutral-300 dark:border-white/15 shadow-md flex items-center justify-center hover:border-[#D71921] transition-colors cursor-pointer"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectRegion('All');
                setDurationFilter('all');
                setTransform(REGION_VIEWS.All);
                setGlobeRotation(REGION_GLOBE_ROTATION.All);
                setGlobeZoom(1);
              }}
              aria-label="Reset map view"
              className="w-10 h-10 rounded-lg bg-white/95 dark:bg-[#1A1920]/95 text-neutral-800 dark:text-white border border-neutral-300 dark:border-white/15 shadow-md flex items-center justify-center hover:border-[#D71921] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {/* Interactive Flight Simulator HUD Bar (when animating) */}
          {isSimulating && (
            <div className="absolute top-4 left-4 z-10 px-4 py-2.5 rounded-lg bg-[#161215]/90 backdrop-blur-md text-white border border-[#E6C987]/35 shadow-lg space-y-1.5 min-w-[230px]">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#F3D79B]">
                  {explorerMode === 'planner'
                    ? `${originAirport.code} → DXB → ${destAirport.code}`
                    : `DXB → ${activeAirport.code === 'DXB' ? 'LHR' : activeAirport.code}`}
                </span>
                <span className="tabular-nums">{Math.round(flightProgress * 100)}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#D71921] via-[#E6C987] to-[#D71921]"
                  style={{ width: `${Math.round(flightProgress * 100)}%` }}
                />
              </div>
              <div className="text-[11px] text-neutral-300 font-mono tabular-nums">
                Distance Flown: {simulatedDistanceKm.toLocaleString()} km
              </div>
            </div>
          )}

          {/* Bottom Interactive Hover Readout */}
          <div className="absolute bottom-3 left-4 right-4 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
            <div className="px-3.5 py-2 rounded-lg bg-white/94 dark:bg-[#15141A]/94 backdrop-blur-md border border-neutral-200/80 dark:border-white/10 text-xs text-neutral-700 dark:text-neutral-200 shadow-sm">
              {hoveredAirport ? (
                <span className="font-medium tabular-nums">
                  <strong className="font-mono text-[#D71921] dark:text-[#E6C987]">
                    {hoveredAirport.code}
                  </strong>{' '}
                  {hoveredAirport.city}, {hoveredAirport.country} ·{' '}
                  {hoveredAirport.flightTimeFromHub} ·{' '}
                  {hoveredAirport.distanceKm > 0
                    ? `${hoveredAirport.distanceKm.toLocaleString()} km`
                    : 'Global Hub'}
                </span>
              ) : projectionMode === 'globe' ? (
                <span>Drag to spin the 3D globe · Scroll to zoom · Tap any of {visibleAirports.length} cities</span>
              ) : (
                <span>Drag to pan · Double-click or scroll to zoom · Tap any of {visibleAirports.length} city pins</span>
              )}
            </div>
          </div>
        </div>

        {/* Right Interactive Inspector / Route Planner Panel */}
        <aside className="xl:col-span-4 border-t xl:border-t-0 xl:border-l border-neutral-200 dark:border-white/10 bg-gradient-to-b from-white via-[#FAF8F4] to-[#F3ECE1] dark:from-[#18171D] dark:via-[#141319] dark:to-[#100F14] p-6 sm:p-7 flex flex-col justify-between space-y-6">
          {explorerMode === 'hub' ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-[#D71921] dark:text-[#E6C987]">
                    {activeAirport.isHub ? 'PRIMARY GLOBAL HUB' : `DXB → ${activeAirport.code}`} ·{' '}
                    {activeAirport.region}
                  </div>
                  <h3 className="font-serif text-3xl font-semibold text-neutral-900 dark:text-white mt-1">
                    {activeAirport.city}
                  </h3>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
                    {activeAirport.airportName} · {activeAirport.country}
                  </p>
                </div>
                <div className="font-mono text-2xl font-bold text-[#C69C4E] tabular-nums">
                  {activeAirport.code}
                </div>
              </div>

              <p className="text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
                {activeAirport.description}
              </p>

              {/* Real-World Route Metrics */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-lg bg-white dark:bg-[#1D1C23] border border-neutral-200/80 dark:border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <Clock className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987]" />
                    <span>Flight Time</span>
                  </div>
                  <div className="font-mono text-base font-semibold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {activeAirport.flightTimeFromHub}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-[#1D1C23] border border-neutral-200/80 dark:border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <Navigation className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987]" />
                    <span>Distance</span>
                  </div>
                  <div className="font-mono text-base font-semibold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {activeAirport.distanceKm > 0
                      ? `${activeAirport.distanceKm.toLocaleString()} km`
                      : 'Hub Origin'}
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-[#1D1C23] border border-neutral-200/80 dark:border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <PlaneTakeoff className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987]" />
                    <span>Weekly Flights</span>
                  </div>
                  <div className="font-mono text-base font-semibold text-neutral-900 dark:text-white mt-1 tabular-nums">
                    {activeAirport.weeklyFlights} / wk
                  </div>
                </div>

                <div className="p-3.5 rounded-lg bg-white dark:bg-[#1D1C23] border border-neutral-200/80 dark:border-white/10">
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 dark:text-neutral-400">
                    <Sparkles className="w-3.5 h-3.5 text-[#C69C4E]" />
                    <span>Skywards Miles</span>
                  </div>
                  <div className="font-mono text-base font-semibold text-[#9E752B] dark:text-[#E6C987] mt-1 tabular-nums">
                    {activeAirport.milesFromHub > 0
                      ? `+${activeAirport.milesFromHub.toLocaleString()}`
                      : 'All Routes'}
                  </div>
                </div>
              </div>

              {/* Animate Flight Button */}
              <button
                type="button"
                onClick={() => {
                  if (!isSimulating) setFlightProgress(0);
                  setIsSimulating((prev) => !prev);
                }}
                className="w-full py-2.5 px-4 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#1D1C23] hover:border-[#D71921] text-neutral-900 dark:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isSimulating ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987]" />
                    <span>Pause Live Flight Path Preview</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987]" />
                    <span>
                      Animate Flight Path (DXB → {activeAirport.code === 'DXB' ? 'LHR' : activeAirport.code})
                    </span>
                  </>
                )}
              </button>

              {/* Quick City Selector */}
              <div className="space-y-2">
                <div className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                  Featured Worldwide Gateways
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {['LHR', 'JFK', 'CDG', 'HND', 'SYD', 'SIN', 'DPS', 'BOM', 'CMN', 'GRU', 'MRU', 'AKL'].map(
                    (code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => {
                          const target = airportsByCode.get(code);
                          if (target) {
                            if (selectedRegion !== 'All' && target.region !== selectedRegion) {
                              onSelectRegion('All');
                            }
                            if (durationFilter !== 'all') setDurationFilter('all');
                            handleSelectAirport(target);
                          }
                        }}
                        className={`px-2.5 py-1 rounded text-xs font-mono font-semibold transition-colors cursor-pointer ${
                          selectedCode === code
                            ? 'emirates-gradient-red text-white'
                            : 'bg-neutral-200/70 dark:bg-white/10 text-neutral-800 dark:text-neutral-200 hover:bg-neutral-300/80 dark:hover:bg-white/20'
                        }`}
                      >
                        {code}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          ) : (
            /* Any-to-Any Connecting Route Planner Panel */
            <div className="space-y-5">
              <div>
                <div className="text-xs font-mono text-[#D71921] dark:text-[#E6C987]">
                  MULTI-CONTINENT CONNECTION PLANNER
                </div>
                <h3 className="font-serif text-2xl font-semibold text-neutral-900 dark:text-white mt-1">
                  Plan Any Global Journey via Dubai
                </h3>
                <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
                  Pick any two of our {AIRPORTS.length} destinations or click cities directly on the map.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor="planner-origin"
                    className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                  >
                    Departure City
                  </label>
                  <select
                    id="planner-origin"
                    value={plannerFrom}
                    onChange={(e) => {
                      setPlannerFrom(e.target.value);
                      const ap = airportsByCode.get(e.target.value);
                      if (ap) focusAirportCamera(ap);
                    }}
                    className="w-full h-11 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                  >
                    {AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.city}, {a.country} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="planner-dest"
                    className="block text-xs font-medium text-neutral-600 dark:text-neutral-400 mb-1"
                  >
                    Arrival City
                  </label>
                  <select
                    id="planner-dest"
                    value={plannerTo}
                    onChange={(e) => {
                      setPlannerTo(e.target.value);
                      const ap = airportsByCode.get(e.target.value);
                      if (ap) focusAirportCamera(ap);
                    }}
                    className="w-full h-11 px-3 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#100F14] text-xs font-semibold text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#D71921]"
                  >
                    {AIRPORTS.map((a) => (
                      <option key={a.code} value={a.code}>
                        {a.city}, {a.country} ({a.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Connecting Itinerary Breakdown */}
              <div className="p-4 rounded-xl bg-white dark:bg-[#1D1C23] border border-neutral-200 dark:border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs font-mono font-semibold text-[#D71921] dark:text-[#E6C987]">
                  <span>
                    {plannerSummary.stops === 1
                      ? `${originAirport.code} → DXB → ${destAirport.code}`
                      : `${originAirport.code} → ${destAirport.code}`}
                  </span>
                  <span>{plannerSummary.stops === 1 ? '1 Stop (Dubai)' : 'Nonstop'}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-neutral-200 dark:border-white/10 text-center">
                  <div>
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
                      Flying Time
                    </div>
                    <div className="font-mono text-sm font-semibold text-neutral-900 dark:text-white tabular-nums">
                      {formatDuration(plannerSummary.totalMinutes)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
                      Distance
                    </div>
                    <div className="font-mono text-sm font-semibold text-neutral-900 dark:text-white tabular-nums">
                      {plannerSummary.totalKm.toLocaleString()} km
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] text-neutral-500 dark:text-neutral-400">
                      Skywards
                    </div>
                    <div className="font-mono text-sm font-semibold text-[#9E752B] dark:text-[#E6C987] tabular-nums">
                      +{plannerSummary.totalMiles.toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!isSimulating) setFlightProgress(0);
                  setIsSimulating((prev) => !prev);
                }}
                className="w-full py-2.5 px-4 rounded-lg border border-neutral-300 dark:border-white/15 bg-white dark:bg-[#1D1C23] hover:border-[#D71921] text-neutral-900 dark:text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                {isSimulating ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987]" />
                    <span>Pause Journey Preview</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#D71921] dark:text-[#E6C987]" />
                    <span>Animate Connecting Journey</span>
                  </>
                )}
              </button>
            </div>
          )}

          {/* Primary Book CTA */}
          <button
            type="button"
            onClick={() => {
              if (explorerMode === 'planner') {
                onBookDestination(destAirport.code, originAirport.code);
              } else {
                onBookDestination(activeAirport.code === 'DXB' ? 'LHR' : activeAirport.code, 'DXB');
              }
            }}
            className="w-full py-3.5 px-5 rounded-lg emirates-gradient-red hover:brightness-110 text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <span>
              {explorerMode === 'planner'
                ? `Book ${originAirport.code} → ${destAirport.code}`
                : activeAirport.code === 'DXB'
                ? 'Book Flight from Dubai (DXB)'
                : `Book Dubai (DXB) → ${activeAirport.city} (${activeAirport.code})`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </aside>
      </div>
    </div>
  );
}

"use client";

import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Tour } from "@/domain/tour.schema";
import { dayColor } from "@/features/shell/tour-context";
import { arcBetween } from "@/lib/geo";

/**
 * Map tiles. The default is OpenStreetMap's own standard tile layer, which needs
 * no API key and is fine for a low-traffic demo. For production traffic, point
 * NEXT_PUBLIC_MAP_TILE_URL at a licensed or self-hosted XYZ provider instead
 * (see https://operations.osmfoundation.org/policies/tiles/).
 */
const TILE_URL = process.env.NEXT_PUBLIC_MAP_TILE_URL || "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const TILE_ATTRIBUTION =
  process.env.NEXT_PUBLIC_MAP_TILE_ATTRIBUTION || '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

export interface MapPadding {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface TourMapProps {
  tour: Tour;
  /** `null` shows the whole journey. */
  selectedDay: number | null;
  selectedStopId: string | null;
  visited: Record<string, boolean>;
  onSelectStop?(stopId: string): void;
  /** Non-interactive maps are used as previews. */
  interactive?: boolean;
  padding?: MapPadding;
  onStatus?(status: "ready" | "error"): void;
  className?: string;
}

interface PinRecord {
  marker: L.Marker;
  dayNumber: number;
  order: number;
  latlng: L.LatLng;
}

const DEFAULT_PADDING: MapPadding = { top: 40, right: 40, bottom: 40, left: 40 };

function pinIcon(order: number, color: string, state: { active: boolean; dim: boolean; visited: boolean; small: boolean }) {
  const classes = ["jm-pin", state.active && "jm-pin--active", state.dim && "jm-pin--dim", state.visited && "jm-pin--visited"].filter(Boolean).join(" ");
  const size = state.small ? 24 : 30;
  return L.divIcon({
    className: "",
    html: `<div class="${classes}" style="--pin:${color};width:${size}px;height:${size}px"><span class="jm-pin__dot" style="font-size:${state.small ? 10.5 : 12}px">${order}</span></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

export default function TourMap({ tour, selectedDay, selectedStopId, visited, onSelectStop, interactive = true, padding = DEFAULT_PADDING, onStatus, className }: TourMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const pinsRef = useRef(new Map<string, PinRecord>());
  const routesRef = useRef(new Map<number, L.Polyline[]>());
  const linksRef = useRef<L.Polyline[]>([]);
  const onSelectRef = useRef(onSelectStop);
  const onStatusRef = useRef(onStatus);
  const lastViewRef = useRef<string>("");

  useEffect(() => {
    onSelectRef.current = onSelectStop;
    onStatusRef.current = onStatus;
  });

  // Build the map once per tour document.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pins = pinsRef.current;
    const routes = routesRef.current;

    const map = L.map(el, {
      center: [tour.map.center.lat, tour.map.center.lng],
      zoom: tour.map.zoom,
      zoomControl: false,
      attributionControl: true,
      dragging: interactive,
      scrollWheelZoom: interactive,
      doubleClickZoom: interactive,
      touchZoom: interactive,
      boxZoom: interactive,
      keyboard: interactive,
      zoomSnap: 0.25,
      fadeAnimation: !reduceMotion,
      zoomAnimation: !reduceMotion,
      markerZoomAnimation: !reduceMotion,
    });
    map.attributionControl.setPrefix(false);
    if (interactive) L.control.zoom({ position: "topright" }).addTo(map);
    mapRef.current = map;

    let loaded = 0;
    let failed = 0;
    let reported = false;
    const report = (status: "ready" | "error") => {
      if (reported && status === "ready") return;
      reported = true;
      onStatusRef.current?.(status);
    };
    const tiles = L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 18 });
    tiles.on("tileload", () => {
      loaded += 1;
      if (loaded === 1) report("ready");
    });
    tiles.on("tileerror", () => {
      failed += 1;
      if (loaded === 0 && failed >= 4) report("error");
    });
    tiles.addTo(map);

    // Schematic day routes: gently bowed dotted lines, never road geometry.
    let previousEnd: L.LatLng | null = null;
    for (const day of tour.days) {
      const color = dayColor(day.dayNumber);
      const located = day.stops.filter((s) => s.location);
      const dayLines: L.Polyline[] = [];
      if (previousEnd && located[0]) {
        const start = located[0].location!.coordinates;
        const link = L.polyline(
          arcBetween({ lat: previousEnd.lat, lng: previousEnd.lng }, start, 0.1).map((p) => [p.lat, p.lng] as [number, number]),
          { color: "#14181f", weight: 1.5, opacity: 0.28, dashArray: "1 7", lineCap: "round", interactive: false },
        ).addTo(map);
        linksRef.current.push(link);
      }
      for (let i = 1; i < located.length; i++) {
        const a = located[i - 1].location!.coordinates;
        const b = located[i].location!.coordinates;
        if (a.lat === b.lat && a.lng === b.lng) continue;
        const line = L.polyline(
          arcBetween(a, b, i % 2 ? 0.14 : -0.14).map((p) => [p.lat, p.lng] as [number, number]),
          { color, weight: 3, opacity: 0.9, dashArray: "2 9", lineCap: "round", interactive: false, className: "jm-route" },
        ).addTo(map);
        dayLines.push(line);
      }
      routes.set(day.dayNumber, dayLines);

      day.stops.forEach((stop, index) => {
        if (!stop.location) return;
        const latlng = L.latLng(stop.location.coordinates.lat, stop.location.coordinates.lng);
        const marker = L.marker(latlng, {
          icon: pinIcon(index + 1, color, { active: false, dim: false, visited: false, small: true }),
          title: `Day ${day.dayNumber}, stop ${index + 1}: ${stop.title}`,
          alt: `Day ${day.dayNumber}, stop ${index + 1}: ${stop.title}`,
          keyboard: interactive,
          interactive,
          riseOnHover: true,
        }).addTo(map);
        if (interactive) {
          marker.on("click", () => onSelectRef.current?.(stop.id));
          marker.bindTooltip(stop.title, { direction: "top", offset: [0, -14], className: "jm-label", opacity: 1 });
        }
        pins.set(stop.id, { marker, dayNumber: day.dayNumber, order: index + 1, latlng });
      });
      const last = located[located.length - 1];
      if (last) previousEnd = L.latLng(last.location!.coordinates.lat, last.location!.coordinates.lng);
    }

    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(el);

    return () => {
      observer.disconnect();
      map.remove();
      mapRef.current = null;
      pins.clear();
      routes.clear();
      linksRef.current = [];
      lastViewRef.current = "";
    };
  }, [tour, interactive]);

  // Reflect selection and progress on pins and routes, then move the camera.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pins = pinsRef.current;

    pins.forEach((pin, stopId) => {
      const active = stopId === selectedStopId;
      const dim = selectedDay !== null && pin.dayNumber !== selectedDay;
      pin.marker.setIcon(pinIcon(pin.order, dayColor(pin.dayNumber), { active, dim, visited: Boolean(visited[stopId]), small: selectedDay === null && !active }));
      pin.marker.setZIndexOffset(active ? 1000 : dim ? -200 : 0);
    });
    routesRef.current.forEach((lines, dayNumber) => {
      const on = selectedDay === null || dayNumber === selectedDay;
      lines.forEach((line) => {
        line.setStyle({ opacity: on ? 0.9 : 0.14, weight: selectedDay === dayNumber ? 3.5 : 2.5 });
        line.getElement()?.classList.toggle("jm-route--draw", selectedDay === dayNumber && !reduceMotion);
      });
    });
    linksRef.current.forEach((l) => l.setStyle({ opacity: selectedDay === null ? 0.28 : 0.08 }));

    const scope = [...pins.values()].filter((p) => selectedDay === null || p.dayNumber === selectedDay);
    if (scope.length === 0) return;
    const bounds = L.latLngBounds(scope.map((p) => p.latlng));
    const fit: L.FitBoundsOptions = { paddingTopLeft: [padding.left, padding.top], paddingBottomRight: [padding.right, padding.bottom], maxZoom: 15 };
    const viewKey = `${selectedDay}|${selectedStopId}|${padding.top},${padding.right},${padding.bottom},${padding.left}`;
    if (viewKey === lastViewRef.current) return;
    const first = lastViewRef.current === "";
    lastViewRef.current = viewKey;

    const target = selectedStopId ? pins.get(selectedStopId) : null;
    if (target) {
      const fitZoom = map.getBoundsZoom(bounds, false, L.point(padding.left + padding.right, padding.top + padding.bottom));
      const zoom = Math.min(15.5, Math.max(fitZoom + 1.25, 11.5));
      // Offset the centre so the pin sits in the visible part of the map, clear of overlays.
      const point = map.project(target.latlng, zoom).add([(padding.right - padding.left) / 2, (padding.bottom - padding.top) / 2]);
      const centre = map.unproject(point, zoom);
      if (first || reduceMotion) map.setView(centre, zoom, { animate: false });
      else map.flyTo(centre, zoom, { duration: 1.1, easeLinearity: 0.2 });
    } else if (first || reduceMotion) {
      map.fitBounds(bounds, { ...fit, animate: false });
    } else {
      map.flyToBounds(bounds, { ...fit, duration: 1.2, easeLinearity: 0.2 });
    }
  }, [tour, interactive, selectedDay, selectedStopId, visited, padding.top, padding.right, padding.bottom, padding.left]);

  return <div ref={containerRef} className={className} role="application" aria-label={`Map of ${tour.title}`} />;
}

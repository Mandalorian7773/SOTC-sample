"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";
import type { TourMapProps } from "./tour-map";

function MapSkeleton() {
  return (
    <div className="skeleton absolute inset-0 grid place-items-center" aria-label="Loading map" role="status">
      <span className="rounded-full bg-card/80 px-3 py-1.5 text-[12px] font-medium text-muted backdrop-blur">Unfolding the map…</span>
    </div>
  );
}

const TourMap = dynamic(() => import("./tour-map"), { ssr: false, loading: () => <MapSkeleton /> });

/** If the map library itself fails to load or throws, the route list takes over. */
class MapBoundary extends Component<{ onError?(): void; fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError?.();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function LazyTourMap(props: TourMapProps & { onCrash?(): void }) {
  const { onCrash, ...mapProps } = props;
  return (
    <MapBoundary onError={onCrash} fallback={<div className="absolute inset-0 grid place-items-center bg-paper-2 text-[13px] text-muted">The map could not be displayed.</div>}>
      <TourMap {...mapProps} />
    </MapBoundary>
  );
}

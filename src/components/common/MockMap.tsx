import { useState, type MouseEvent } from 'react';
import { MapPin, Car } from 'lucide-react';
import type { Coordinates, Driver, Station } from '@/types';
import { mapService } from '@/services/mapService';
import { driverService } from '@/services/driverService';

export interface MapMarker {
  id: string;
  coordinates: Coordinates;
  kind: 'station' | 'driver';
  label: string;
  driver?: Driver;
  station?: Station;
  status?: 'AVAILABLE' | 'BUSY' | 'OTHER';
}

interface MockMapProps {
  markers: MapMarker[];
  height?: number;
  onSelectCoordinate?: (coord: Coordinates) => void;
  selectedCoordinate?: Coordinates | null;
}

/**
 * MockMap — a Local/offline stand-in for a real map SDK.
 * Renders stations & drivers as positioned pins over a stylized grid "map".
 * mapService.toScreenPercent() is the only place that knows about
 * lat/lng <-> screen projection, so swapping in Google Maps / Mapbox /
 * OpenStreetMap later means replacing this component only.
 */
export function MockMap({ markers, height = 280, onSelectCoordinate, selectedCoordinate }: MockMapProps) {
  const [active, setActive] = useState<MapMarker | null>(null);

  function handleBackgroundClick(e: MouseEvent<HTMLDivElement>) {
    if (!onSelectCoordinate) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    // Reverse-approximate a coordinate within Birjand's mock bounding box.
    const minLat = 32.84, maxLat = 32.9, minLng = 59.18, maxLng = 59.24;
    const lng = minLng + (xPct / 100) * (maxLng - minLng);
    const lat = maxLat - (yPct / 100) * (maxLat - minLat);
    onSelectCoordinate({ lat, lng });
    setActive(null);
  }

  return (
    <div
      className="relative w-full rounded-2xl overflow-hidden border border-gray-200 dark:border-white/10 bg-[#EAF3EC] cursor-crosshair select-none"
      style={{ height }}
      onClick={handleBackgroundClick}
    >
      {/* stylized street grid */}
      <svg className="absolute inset-0 w-full h-full opacity-40" viewBox="0 0 100 100" preserveAspectRatio="none">
        {[15, 30, 45, 60, 75, 90].map((v) => (
          <line key={`h${v}`} x1="0" y1={v} x2="100" y2={v} stroke="#B9D6C0" strokeWidth="0.6" />
        ))}
        {[10, 25, 40, 55, 70, 85].map((v) => (
          <line key={`v${v}`} x1={v} y1="0" x2={v} y2="100" stroke="#B9D6C0" strokeWidth="0.6" />
        ))}
      </svg>

      {selectedCoordinate &&
        (() => {
          const p = mapService.toScreenPercent(selectedCoordinate);
          return (
            <div
              className="absolute -translate-x-1/2 -translate-y-full z-20"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              <MapPin size={28} className="text-red-500 drop-shadow" fill="#EF4444" />
            </div>
          );
        })()}

      {markers.map((m) => {
        const p = mapService.toScreenPercent(m.coordinates);
        const isStation = m.kind === 'station';
        return (
          <button
            key={m.id}
            onClick={(e) => {
              e.stopPropagation();
              setActive(m);
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
            style={{ left: `${p.x}%`, top: `${p.y}%` }}
          >
            {isStation ? (
              <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-brand-black text-brand-yellow shadow-card">
                <MapPin size={16} />
              </span>
            ) : (
              <span
                className={`flex items-center justify-center w-7 h-7 rounded-full shadow-card text-white ${
                  m.status === 'AVAILABLE' ? 'bg-brand-green' : m.status === 'BUSY' ? 'bg-brand-yellow-dark' : 'bg-gray-400'
                }`}
              >
                <Car size={14} />
              </span>
            )}
          </button>
        );
      })}

      {active && (
        <div className="absolute bottom-3 inset-x-3 bg-white rounded-xl shadow-card-lg p-3 z-30 animate-slide-up" onClick={(e) => e.stopPropagation()}>
          {active.kind === 'station' && active.station && (
            <>
              <p className="font-bold text-sm text-brand-black">{active.station.name}</p>
              <p className="text-xs text-gray-400 mt-0.5">{active.station.address}</p>
            </>
          )}
          {active.kind === 'driver' && active.driver && (
            <>
              <p className="font-bold text-sm text-brand-black">{driverService.fullName(active.driver)}</p>
              <p className="text-xs text-gray-400 mt-0.5">
                کد راننده: {active.driver.code} · وضعیت: {active.driver.status}
              </p>
            </>
          )}
          <button className="text-xs text-brand-yellow-dark font-medium mt-1.5" onClick={() => setActive(null)}>
            بستن
          </button>
        </div>
      )}
    </div>
  );
}

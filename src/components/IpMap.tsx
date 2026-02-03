import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import type { LatLngExpression, LatLngBoundsLiteral } from 'leaflet';
import { useEffect, useRef, memo } from 'react';
import 'leaflet/dist/leaflet.css';
import type { Ip } from '../types/Ip';

// Fix para los iconos de Leaflet en Vite
import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

const DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface Props {
  data: Ip[];
}

// Componente para actualizar el mapa cuando cambian las ubicaciones
function MapUpdater({ locations }: { locations: Ip[] }) {
  const map = useMap();
  const previousLocationIds = useRef<string>('');

  useEffect(() => {
    if (locations.length === 0) return;

    // Crear un string único basado en los IDs de las ubicaciones para detectar cambios reales
    const locationIds = locations.map(ip => ip.id).sort().join(',');
    
    // Solo actualizar si las ubicaciones realmente cambiaron (diferentes IDs)
    if (locationIds === previousLocationIds.current) {
      return;
    }
    
    // Actualizar la referencia
    previousLocationIds.current = locationIds;

    // Filtrar ubicaciones válidas
    const validLocations = locations.filter(
      ip => ip.latitude != null && ip.longitude != null && 
            !isNaN(ip.latitude) && !isNaN(ip.longitude) &&
            ip.latitude >= -90 && ip.latitude <= 90 &&
            ip.longitude >= -180 && ip.longitude <= 180
    );

    if (validLocations.length === 0) return;

    // Usar fitBounds para ajustar la vista a todas las ubicaciones
    if (validLocations.length === 1) {
      // Si solo hay una ubicación, centrar y hacer zoom
      map.setView([validLocations[0].latitude, validLocations[0].longitude], 10, { animate: true, duration: 0.5 });
    } else {
      // Si hay múltiples ubicaciones, ajustar los bounds
      const bounds: LatLngBoundsLiteral = validLocations.map(ip => [ip.latitude, ip.longitude] as [number, number]);
      map.fitBounds(bounds, { padding: [50, 50], animate: true, duration: 0.5 });
    }
  }, [locations, map]);

  return null;
}

function IpMap({ data }: Props) {
  // Filtrar datos con coordenadas válidas
  const validLocations = data.filter(
    ip => ip.latitude != null && ip.longitude != null && 
          !isNaN(ip.latitude) && !isNaN(ip.longitude) &&
          ip.latitude >= -90 && ip.latitude <= 90 &&
          ip.longitude >= -180 && ip.longitude <= 180
  );

  // Calcular el centro inicial del mapa
  const initialCenter: LatLngExpression = validLocations.length > 0
    ? [
        validLocations.reduce((sum, ip) => sum + ip.latitude, 0) / validLocations.length,
        validLocations.reduce((sum, ip) => sum + ip.longitude, 0) / validLocations.length
      ]
    : [0, 0];

  const initialZoom = validLocations.length === 0 ? 2 : validLocations.length === 1 ? 10 : 3;

  return (
    <div className="ip-map-container">
      <MapContainer 
        center={initialCenter} 
        zoom={initialZoom} 
        style={{ height: "100%", width: "100%" }}
        zoomControl={false}
        attributionControl={false}
        scrollWheelZoom={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater locations={validLocations} />
        {validLocations.map(ip => (
          <Marker 
            key={ip.id} 
            position={[ip.latitude, ip.longitude] as LatLngExpression}
          >
            <Popup>
              <div>
                <strong>IP:</strong> {ip.ip}<br />
                <strong>Country:</strong> {ip.countryName}<br />
                <strong>Domain:</strong> {ip.domain}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}

export default memo(IpMap);

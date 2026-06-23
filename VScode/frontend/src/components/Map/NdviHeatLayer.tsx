import { useEffect } from "react";
import L from "leaflet";
import "leaflet.heat";

interface Props {
  map: L.Map | null;
  points: [number, number, number][]; // [lat, lng, intensity]
}

const NdviHeatLayer: React.FC<Props> = ({ map, points }) => {
  useEffect(() => {
    if (!map || points.length === 0) return;

    // @ts-ignore
    const heatLayer = L.heatLayer(points, {
      radius: 25,
      blur: 15,
      maxZoom: 18,
      gradient: {
        0.2: "blue",
        0.4: "cyan",
        0.6: "lime",
        0.8: "yellow",
        1.0: "red",
      },
    }).addTo(map);

    return () => {
      map.removeLayer(heatLayer);
    };
  }, [map, points]);

  return null;
};

export default NdviHeatLayer;

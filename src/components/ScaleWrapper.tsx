import type { ReactNode } from "react";
import { useEffect, useState } from "react";

interface ZoomWrapperProps {
  targetWidth?: number;
  minZoom?: number;
  maxZoom?: number;
  children?: ReactNode;
}

const ZoomWrapper = ({
  targetWidth = 1440,
  minZoom = 50,
  maxZoom = 150,
  children,
}: ZoomWrapperProps) => {
  const [zoomLevel, setZoomLevel] = useState(100);

  useEffect(() => {
    const handleResize = () => {
      // Calculate percentage based on current window width vs. your base design width
      const currentRatio = (window.innerWidth / targetWidth) * 100;
      
      // Clamp the zoom so it doesn't get unreadably small or comically large
      const clampedZoom = Math.min(Math.max(currentRatio, minZoom), maxZoom);
      setZoomLevel(clampedZoom);
    };

    handleResize(); // Run once on mount
    window.addEventListener('resize', handleResize);
    
    return () => window.removeEventListener('resize', handleResize);
  }, [targetWidth, minZoom, maxZoom]);

  return (
    <div style={{ zoom: `${zoomLevel}%` }}>
      {children}
    </div>
  );
};

export default ZoomWrapper;

import React, { useEffect, useState } from 'react';
import * as turf from '@turf/turf';
import { clusters, zones, partitions } from "../components/config/data"
import StorePage from '../components/booking/orderpage';
const userCoordinates = [78.41020854790193, 17.533444240895843]; // [lng, lat]

function PoojaItems() {
    const [serviceAvailable, setServiceAvailable] = useState(null);

    useEffect(() => {
        const point = turf.point(userCoordinates);
        let isInside = false;

        for (const cluster of clusters) {
            if (cluster.GEOMETRY.type === 'Polygon') {
                const polygon = turf.polygon(cluster.GEOMETRY.coordinates);
                if (turf.booleanPointInPolygon(point, polygon, { ignoreBoundary: false })) {
                    isInside = true;
                    break;
                }
            }
        }

        setServiceAvailable(isInside);
    }, []);

    if (serviceAvailable === null) return <div className="text-yellow-500 text-center mt-20">Checking availability...</div>;

    if (!serviceAvailable) {
        return <div className="text-red-500 text-center mt-20">Service is not available in your location</div>;
    }


    return (
        <div>
            {/* Your Order Page content goes here */}
            {/* <h1 className="text-green-600 text-center mt-10 text-2xl font-bold">Order Page - Service Available ✅</h1> */}
            <StorePage />
        </div>
    );
}

export default PoojaItems;

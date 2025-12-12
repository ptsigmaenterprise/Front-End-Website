import { useState, useCallback } from "react";

const NOMINATIM_ENDPOINT =
  "https://nominatim.openstreetmap.org/reverse?format=jsonv2";

const formatCoordinates = ({ latitude, longitude }) =>
  `Lat: ${latitude.toFixed(6)}, Lng: ${longitude.toFixed(6)}`;

const mapGeolocationError = (error) => {
  if (!error) {
    return "Tidak dapat menentukan lokasi saat ini.";
  }

  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "Izin lokasi ditolak. Aktifkan izin lokasi di peramban Anda.";
    case error.POSITION_UNAVAILABLE:
      return "Informasi lokasi tidak tersedia.";
    case error.TIMEOUT:
      return "Permintaan lokasi melebihi batas waktu. Coba lagi.";
    default:
      return "Terjadi kesalahan saat mengambil lokasi.";
  }
};

const mapReverseGeocodeError = () =>
  "Gagal mendapatkan detail alamat. Silakan isi lokasi secara manual.";

const reverseGeocode = async ({ latitude, longitude }) => {
  const params = new URLSearchParams({
    lat: latitude,
    lon: longitude,
    format: "jsonv2",
    zoom: "18",
    addressdetails: "1",
    email: "support@sedia.local",
  });

  const response = await fetch(`${NOMINATIM_ENDPOINT}&${params.toString()}`, {
    headers: {
      "Accept-Language": "id",
    },
  });

  if (!response.ok) {
    throw new Error("Reverse geocoding failed");
  }

  const data = await response.json();
  return data?.display_name || "";
};

export default function useCurrentLocation() {
  const [locationText, setLocationText] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState(null);

  const requestLocation = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError("Peramban tidak mendukung fitur lokasi.");
      return;
    }

    setIsLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const coords = { latitude, longitude };
        setLocationText(formatCoordinates(coords));

        reverseGeocode(coords)
          .then((address) => {
            if (address) {
              setLocationText(address);
            }
          })
          .catch(() => {
            setLocationError(mapReverseGeocodeError());
          })
          .finally(() => {
            setIsLocating(false);
          });
      },
      (error) => {
        setLocationError(mapGeolocationError(error));
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  return {
    locationText,
    isLocating,
    locationError,
    requestLocation,
  };
}

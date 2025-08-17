export const getLocationFromIP = async (ip: string | null | undefined) => {
  if (!ip) {
    return null;
  }

  try {
    // Using ip-api.com - free tier, no API key needed
    const response = await fetch(
      `http://ip-api.com/json/${ip}?fields=status,message,country,countryCode,region,regionName,city,zip,lat,lon,timezone,isp`
    );
    const data = await response.json();

    if (data.status === "success") {
      return {
        country: data.country,
        countryCode: data.countryCode,
        region: data.regionName,
        city: data.city,
        zipCode: data.zip,
        latitude: data.lat,
        longitude: data.lon,
        timezone: data.timezone,
        isp: data.isp,
      };
    }
    throw new Error("Failed to get location data");
  } catch (error) {
    console.error("Error fetching location:", error);
    return null;
  }
};

export const validateIP = (ip: string | null | undefined) => {
  if (!ip) {
    return { isValid: false, type: "empty" };
  }

  const localhostPatterns = ["127.0.0.1", "::1", "localhost", "0.0.0.0", "::ffff:127.0.0.1"];

  // Check localhost
  if (localhostPatterns.includes(ip)) {
    return { isValid: false, type: "localhost" };
  }

  // IPv4 validation
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(ip)) {
    const parts = ip.split(".");
    const isValidIPv4: boolean = parts.every((part: string) => {
      const num: number = Number.parseInt(part, 10);
      return num >= 0 && num <= 255;
    });
    return { isValid: isValidIPv4, type: "ipv4" };
  }

  // IPv6 validation (simplified)
  if (/^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/.test(ip)) {
    return { isValid: true, type: "ipv6" };
  }

  return { isValid: false, type: "unknown" };
};

export type SessionLocation = {
  country?: string | null;
  countryCode?: string | null;
  region?: string | null;
  city?: string | null;
  zipCode?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  timezone?: string | null;
  isp?: string | null;
};

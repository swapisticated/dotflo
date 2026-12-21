// the forecast. one request for now, today and tomorrow, made only while the location switch is on.
// source: open-meteo.com. its free service is for non-commercial use and asks for the credit
// "weather data by open-meteo.com"; a paid app needs their paid plan or another source. the place is
// rounded to one decimal (about 11 km) before it is sent, and nothing else about the phone goes with it.
import type { Day, Sky, Wx } from './instr';

/** the world meteorological organisation's weather codes, as words and as one of four pictures */
export function wmo(code: number): { text: string; sky: Sky } {
  if (code === 0) {
    return { text: 'clear', sky: 'clear' };
  }
  if (code === 1) {
    return { text: 'mostly clear', sky: 'clear' };
  }
  if (code === 2) {
    return { text: 'partly cloudy', sky: 'cloud' };
  }
  if (code === 3) {
    return { text: 'overcast', sky: 'cloud' };
  }
  if (code === 45 || code === 48) {
    return { text: 'fog', sky: 'cloud' };
  }
  if (code >= 51 && code <= 57) {
    return { text: 'drizzle', sky: 'rain' };
  }
  if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) {
    return { text: code >= 80 ? 'showers' : 'rain', sky: 'rain' };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { text: 'snow', sky: 'snow' };
  }
  if (code >= 95) {
    return { text: 'thunderstorm', sky: 'rain' };
  }
  return { text: 'cloudy', sky: 'cloud' };
}

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** what the service sent, checked piece by piece. anything missing gives null, never a made-up number */
export function parseWeather(j: unknown): Wx | null {
  const o = j as { current?: { temperature_2m?: unknown; weather_code?: unknown }; daily?: { temperature_2m_max?: unknown[]; temperature_2m_min?: unknown[]; weather_code?: unknown[] } } | null;
  const temp = o?.current?.temperature_2m;
  const code = o?.current?.weather_code;
  const hi = o?.daily?.temperature_2m_max;
  const lo = o?.daily?.temperature_2m_min;
  const codes = o?.daily?.weather_code;
  if (!num(temp) || !num(code) || !Array.isArray(hi) || !Array.isArray(lo) || !num(hi[0]) || !num(lo[0])) {
    return null;
  }
  const day = (i: number): Day | null => {
    const h = hi[i];
    const l = lo[i];
    const c = codes?.[i];
    return num(h) && num(l) ? { hi: Math.round(h), lo: Math.round(l), ...wmo(num(c) ? c : 3) } : null;
  };
  const t = Math.round(temp);
  // the low and high are stretched to hold the reading, so the needle never leaves its scale
  return { temp: t, lo: Math.min(Math.round(lo[0]), t), hi: Math.max(Math.round(hi[0]), t), ...wmo(code), tomorrow: day(1) };
}

export async function fetchWeather(lat: number, lon: number): Promise<Wx | null> {
  const at = (v: number) => (Math.round(v * 10) / 10).toFixed(1);
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${at(lat)}&longitude=${at(lon)}&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=2`;
  try {
    const r = await fetch(url);
    return r.ok ? parseWeather(await r.json()) : null;
  } catch {
    return null;
  }
}

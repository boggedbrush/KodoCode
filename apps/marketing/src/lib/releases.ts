import { APP_RELEASES_URL, APP_REPOSITORY } from "@t3tools/shared/appBrand";

export const RELEASES_URL = APP_RELEASES_URL;
export const LATEST_RELEASE_URL = `${APP_RELEASES_URL}/latest`;

const LATEST_API_URL = `https://api.github.com/repos/${APP_REPOSITORY}/releases/latest`;
const CACHE_KEY = "kodocode-stable-release";

export type DesktopPlatform = "mac" | "win" | "linux";

export interface ReleaseAsset {
  readonly name: string;
  readonly browser_download_url: string;
}

export interface Release {
  readonly tag_name: string;
  readonly html_url: string;
  readonly published_at: string;
  readonly assets: ReadonlyArray<ReleaseAsset>;
}

export function detectDesktopPlatform(): DesktopPlatform | null {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(ua)) return null;
  if (/Mac/i.test(ua) && navigator.maxTouchPoints > 1) return null;
  if (/Win/i.test(ua)) return "win";
  if (/Mac/i.test(ua)) return "mac";
  if (/Linux/i.test(ua)) return "linux";
  return null;
}

export function findAssetBySuffixes(
  assets: ReadonlyArray<ReleaseAsset>,
  suffixes: ReadonlyArray<string>,
): string | null {
  for (const suffix of suffixes) {
    const match = assets.find((asset) => asset.name.endsWith(suffix));
    if (match) return match.browser_download_url;
  }
  return null;
}

export function pickDefaultReleaseAsset(
  assets: ReadonlyArray<ReleaseAsset>,
  platform: DesktopPlatform,
): string | null {
  if (platform === "mac") {
    return findAssetBySuffixes(assets, ["-arm64.dmg", "-x64.dmg", ".dmg"]);
  }
  if (platform === "win") {
    return findAssetBySuffixes(assets, ["-x64.exe", ".exe"]);
  }
  return findAssetBySuffixes(assets, ["-x86_64.AppImage", "-x64.AppImage", ".AppImage"]);
}

export async function fetchLatestRelease(): Promise<Release> {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (cached) return JSON.parse(cached) as Release;
  } catch {
    // Ignore storage access errors in private browsing contexts.
  }

  const response = await fetch(LATEST_API_URL);
  if (!response.ok) {
    throw new Error(`GitHub releases API responded ${response.status}`);
  }
  const data = (await response.json()) as Release;

  if (Array.isArray(data?.assets)) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota or privacy restrictions.
    }
  }

  return data;
}

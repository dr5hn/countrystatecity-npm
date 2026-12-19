/**
 * Helper utilities for @countrystatecity/postalcodes
 */

import type { IPostalCode } from './types';
import {
  getManifest,
  getAllPostalCodesOfCountry,
  getPostalCodesOfState,
} from './loaders';

/** Full postcode formats of the countries whose dataset only has the prefix (group 1). */
const PREFIX_ONLY_FORMATS: Record<string, RegExp> = {
  // UK position rules: https://assets.publishing.service.gov.uk/media/5e3853baed915d095784f4e4/cjs-data-standards-catalogue-6.pdf
  GB: /^(?=(?:GIR ?0AA|(?:[A-PR-UWYZ]\d(?:\d|[A-HJKPSTUW])?|[A-PR-UWYZ][A-HK-Y]\d(?:\d|[ABEHMNPRVWXY])?) ?\d[ABD-HJLNP-UW-Z]{2})$)(GIR|[A-Z]{1,2})/,
  CA: /^([ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]) ?\d[ABCEGHJ-NPRSTV-Z]\d$/,
  NL: /^(\d{4}) ?(?!SA|SD|SS)[A-Z]{2}$/,
};

/**
 * Check whether a postal code exists in the dataset for a country.
 *
 * This is an EXISTENCE check, not a format/regex check — the upstream
 * database doesn't expose postal code format patterns through any versioned
 * release asset, only through a mutable, unversioned branch file that this
 * package deliberately avoids depending on. An existence check also catches
 * typos in otherwise-plausible codes that a format regex would miss.
 *
 * GB, CA and NL are the exception: their dataset only has the area, FSA or
 * 4-digit prefix, so a full code is checked against the national format and
 * its prefix is looked up instead. This cannot confirm that the full code
 * is allocated or deliverable. Bare prefixes are rejected; use lookupPostalCode
 * for prefix records.
 *
 * @param countryCode - ISO2 country code
 * @param code - The postal code to check
 * @param stateCode - Optional state code to narrow the search (faster)
 */
export async function validatePostalCode(
  countryCode: string,
  code: string,
  stateCode?: string
): Promise<boolean> {
  const format = PREFIX_ONLY_FORMATS[countryCode.toUpperCase()];
  if (format) {
    const prefix = format.exec(code.trim().toUpperCase())?.[1];
    if (!prefix) return false;
    code = prefix;
  }
  const matches = await lookupPostalCode(countryCode, code, stateCode);
  return matches.length > 0;
}

/**
 * Look up all records matching an exact postal code.
 * Never assumes uniqueness — the same code can legitimately appear more
 * than once within a country (different localities sharing a code).
 *
 * @param countryCode - ISO2 country code
 * @param code - The postal code to look up
 * @param stateCode - Optional state code to narrow the search (faster)
 */
export async function lookupPostalCode(
  countryCode: string,
  code: string,
  stateCode?: string
): Promise<IPostalCode[]> {
  const pool = stateCode
    ? await getPostalCodesOfState(countryCode, stateCode)
    : await getAllPostalCodesOfCountry(countryCode);
  return pool.filter((p) => p.code === code);
}

/**
 * Search postal codes within a country + state by locality name (case-insensitive substring match).
 * This package omits upstream city_id links, so search uses locality_name.
 */
export async function searchPostalCodesByLocality(
  countryCode: string,
  stateCode: string,
  searchTerm: string
): Promise<IPostalCode[]> {
  const codes = await getPostalCodesOfState(countryCode, stateCode);
  const term = searchTerm.toLowerCase();
  return codes.filter((p) => p.locality_name != null && p.locality_name.toLowerCase().includes(term));
}

/**
 * Search postal codes across an entire country by locality name (case-insensitive substring match).
 */
export async function searchPostalCodesByLocalityInCountry(
  countryCode: string,
  searchTerm: string
): Promise<IPostalCode[]> {
  const codes = await getAllPostalCodesOfCountry(countryCode);
  const term = searchTerm.toLowerCase();
  return codes.filter((p) => p.locality_name != null && p.locality_name.toLowerCase().includes(term));
}

/**
 * Get the list of country codes that have postal code data.
 * Not all countries do — currently ~125 of 250.
 */
export async function getSupportedCountryCodes(): Promise<string[]> {
  const manifest = await getManifest();
  return manifest.map((e) => e.country_code);
}

/**
 * Check whether a country has any postal code data.
 */
export async function isCountrySupported(countryCode: string): Promise<boolean> {
  const codes = await getSupportedCountryCodes();
  return codes.includes(countryCode);
}

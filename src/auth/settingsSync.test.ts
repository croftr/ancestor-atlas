import { describe, expect, it } from "vitest";
import { BASEMAP_THEMES } from "../config";
import { sanitizeSettings } from "./settingsSync";

describe("sanitizeSettings", () => {
  it("keeps valid settings and ignores unknown or invalid values", () => {
    const validBasemap = Object.keys(BASEMAP_THEMES)[0];
    const clean = sanitizeSettings({
      basemap: validBasemap,
      paleo: false,
      geography: true,
      routes: "yes",
      geneFlow: true,
      dna: false,
      dnaColour: "mt",
      climatePanel: false,
      legendPanel: true,
      agesStrip: null,
      geoStrip: true,
      eraChips: false,
      unknownField: 123,
    });
    expect(clean).toEqual({
      basemap: validBasemap,
      paleo: false,
      geography: true,
      geneFlow: true,
      dna: false,
      dnaColour: "mt",
      climatePanel: false,
      legendPanel: true,
      agesStrip: null,
      geoStrip: true,
      eraChips: false,
    });
  });

  it("drops invalid basemap names and non-object inputs", () => {
    expect(sanitizeSettings({ basemap: "nonexistent-theme", dnaColour: "invalid" })).toEqual({});
    expect(sanitizeSettings(null)).toEqual({});
    expect(sanitizeSettings("bad")).toEqual({});
    expect(sanitizeSettings([])).toEqual({});
  });
});

import type { BylawAssessment, ParsedRwhDesignInput } from "@varsha/data-contracts";
import { CITATIONS, SQFT_PER_M2 } from "./constants.js";
import { calculateBwssbCapacityLitres } from "./structures.js";

/**
 * Evaluates statutory Indian RWH bylaws and municipal rebates for the user's
 * jurisdiction, returning machine-readable compliance status and official source URLs.
 */
export function evaluateBylaw(input: ParsedRwhDesignInput): BylawAssessment {
  const plotAreaM2 = input.plotAreaM2 ?? input.roofAreaM2 + input.pavedOpenAreaM2;
  const plotAreaSqFt = plotAreaM2 * SQFT_PER_M2;

  switch (input.jurisdiction) {
    case "KA_BENGALURU_BWSSB": {
      const thresholdSqFt = input.buildingStatus === "existing_pre_2009" ? 2400 : 1200;
      const isMandatory = plotAreaSqFt >= thresholdSqFt;
      const minCapacity = calculateBwssbCapacityLitres(input.roofAreaM2, input.pavedOpenAreaM2);

      return {
        jurisdiction: input.jurisdiction,
        ruleName: "BWSSB (Amendment) Act, 2009 — Section 72A",
        isMandatory,
        minimumRequiredCapacityLitres: isMandatory ? minCapacity : 0,
        estimatedAnnualRebateInr: 0,
        summary: isMandatory
          ? `Mandatory for ${input.buildingStatus === "existing_pre_2009" ? "existing" : "new"} Bengaluru sites >= ${thresholdSqFt} sq.ft. Minimum storage/recharge capacity: ${minCapacity.toLocaleString("en-IN")} L (20 L/m² roof + 10 L/m² paved).`
          : `Plot (${Math.round(plotAreaSqFt)} sq.ft) is below the ${thresholdSqFt} sq.ft statutory threshold, though voluntary RWH is recommended.`,
        sourceCitation: CITATIONS["BWSSB-72A"],
        sourceUrl: "https://www.kscst.org.in/rwh_files/pdf/BWSSB_RWH_Act.pdf",
      };
    }

    case "MH_PUNE_PMC": {
      const isMandatory = plotAreaM2 >= 300;
      const rebateInr = Math.round(input.annualPropertyTaxInr * 0.05);
      // Indicative 20 L/m² roof storage/recharge benchmark aligned with urban norms
      const minCapacity = isMandatory ? Math.round(input.roofAreaM2 * 20) : 0;

      return {
        jurisdiction: input.jurisdiction,
        ruleName: "Maharashtra UDCPR 2020 & PMC 5% Property Tax Rebate",
        isMandatory,
        minimumRequiredCapacityLitres: minCapacity,
        estimatedAnnualRebateInr: rebateInr,
        summary: isMandatory
          ? `Mandatory under Maharashtra UDCPR 2020 for plots >= 300 m² (your plot: ${Math.round(plotAreaM2)} m²). Operational RWH systems qualify for a 5% PMC general property tax rebate.`
          : `Plot (${Math.round(plotAreaM2)} m²) is below the 300 m² UDCPR mandatory threshold, but installing a functional RWH system still qualifies for PMC's 5% general property tax rebate.`,
        sourceCitation: CITATIONS["UDCPR-MH"],
        sourceUrl: "https://www.pmc.gov.in/",
      };
    }

    case "MH_UDCPR_GENERAL": {
      const isMandatory = plotAreaM2 >= 300;
      const minCapacity = isMandatory ? Math.round(input.roofAreaM2 * 20) : 0;

      return {
        jurisdiction: input.jurisdiction,
        ruleName: "Maharashtra Unified Development Control and Promotion Regulations (UDCPR 2020)",
        isMandatory,
        minimumRequiredCapacityLitres: minCapacity,
        estimatedAnnualRebateInr: 0,
        summary: isMandatory
          ? `RWH is mandatory under Maharashtra UDCPR 2020 for plots >= 300 m² as a condition for Occupancy Certificate.`
          : `Plot (${Math.round(plotAreaM2)} m²) is below the 300 m² UDCPR mandatory threshold; check local ULB circulars for voluntary rebates.`,
        sourceCitation: CITATIONS["UDCPR-MH"],
        sourceUrl: "https://mohua.gov.in/site/page/model-building-bye-laws.php",
      };
    }

    case "INDIA_MBBL_GENERAL":
    default: {
      const isMandatory = plotAreaM2 >= 100;
      const minCapacity = isMandatory ? Math.round(input.roofAreaM2 * 20) : 0;

      return {
        jurisdiction: "INDIA_MBBL_GENERAL",
        ruleName: "MoHUA Model Building Bye-Laws (MBBL 2016) — Rainwater Harvesting",
        isMandatory,
        minimumRequiredCapacityLitres: minCapacity,
        estimatedAnnualRebateInr: 0,
        summary: isMandatory
          ? `Model Building Bye-Laws 2016 recommend mandatory RWH provisions for plots >= 100 m². Verify state/ULB adoption with your local municipal corporation.`
          : `Plot (${Math.round(plotAreaM2)} m²) is below the 100 m² MBBL guideline threshold; voluntary rooftop storage is recommended.`,
        sourceCitation: CITATIONS["MBBL-2016"],
        sourceUrl: "https://mohua.gov.in/site/page/model-building-bye-laws.php",
      };
    }
  }
}

import assert from "node:assert/strict";
import test from "node:test";
import { validateIndianGstin, validateUdyamNumber } from "@varsha/data-contracts";
import {
  compareSubmittedQuotes,
  matchBusinessesForDesign,
  validateBusinessOnboarding,
} from "../dist/index.js";

test("GSTIN and Udyam validators accept valid Indian credentials and reject malformed ones", () => {
  const validGst = validateIndianGstin("29AABCV1234F1Z5");
  assert.equal(validGst.valid, true);
  assert.equal(validGst.stateName, "Karnataka");

  assert.equal(validateIndianGstin("INVALID123").valid, false);
  assert.equal(validateUdyamNumber("UDYAM-MH-26-0041821").valid, true);
  assert.equal(validateUdyamNumber("UDYAM-123").valid, false);
});

test("Business onboarding requires valid GSTIN or Udyam and outputs pending verification status", () => {
  const fail = validateBusinessOnboarding({
    legalName: "Varsha Works",
    tradeName: "Varsha Works",
    state: "Maharashtra",
    district: "Pune",
    radiusKm: 60,
    services: ["installer"],
    kscstTrained: true,
  });
  assert.equal(fail.ok, false);

  const ok = validateBusinessOnboarding({
    legalName: "Sahyadri Jal Solutions Pvt Ltd",
    tradeName: "Sahyadri Jal RWH",
    gstNumber: "27AABCS4512K1Z3",
    state: "Maharashtra",
    district: "Pune",
    radiusKm: 75,
    services: ["installer", "civil_contractor"],
    kscstTrained: true,
  });
  assert.equal(ok.ok, true);
  assert.equal(ok.profile?.verificationStatus, "pending");
});

test("Spatial matcher filters out unverified businesses and ranks local verified installers highest", () => {
  const matches = matchBusinessesForDesign(
    [
      {
        id: "b1",
        legalName: "Verified Blr Co",
        tradeName: "Blr RingWell Pros",
        verificationStatus: "verified",
        services: ["installer"],
        minJobInr: 15000,
        serviceArea: {
          label: "Bengaluru",
          states: ["Karnataka"],
          districts: ["Bangalore Urban"],
          centerLat: 12.97,
          centerLon: 77.59,
          radiusKm: 60,
        },
        catalogue: [],
        completedJobsCount: 42,
        averageRating: 4.8,
        yearsExperience: 8,
        responseTimeHours: 6,
        kscstTrained: true,
        isIllustrativeDemo: true,
      },
      {
        id: "b2",
        legalName: "Pending Unverified",
        tradeName: "Unverified Co",
        verificationStatus: "pending",
        services: ["installer"],
        minJobInr: 10000,
        serviceArea: {
          label: "Bengaluru",
          states: ["Karnataka"],
          districts: ["Bangalore Urban"],
          centerLat: 12.97,
          centerLon: 77.59,
          radiusKm: 60,
        },
        catalogue: [],
        completedJobsCount: 0,
        averageRating: 0,
        yearsExperience: 1,
        responseTimeHours: 24,
        kscstTrained: false,
        isIllustrativeDemo: true,
      },
    ],
    {
      stateName: "Karnataka",
      districtName: "Bangalore Urban",
      lat: 13.06,
      lon: 77.56,
      estimatedCapexInr: 65000,
    },
  );
  assert.equal(matches.length, 1);
  assert.equal(matches[0]?.business.id, "b1");
});

test("Quote comparator computes delta vs engine CAPEX and tags lowest price & fastest install", () => {
  const rows = compareSubmittedQuotes(
    [
      {
        id: "q1",
        quoteRequestId: "rfq-1",
        businessId: "b1",
        businessTradeName: "Fast RWH",
        lineItems: [{ label: "Turnkey", amountInr: 62000 }],
        totalInr: 62000,
        estDays: 4,
        warrantyMonths: 24,
        filterBrand: "KSCST PopUp",
        validUntil: "2026-12-31",
        status: "submitted",
      },
      {
        id: "q2",
        quoteRequestId: "rfq-1",
        businessId: "b2",
        businessTradeName: "Value RWH",
        lineItems: [{ label: "Turnkey", amountInr: 54000 }],
        totalInr: 54000,
        estDays: 7,
        warrantyMonths: 36,
        filterBrand: "Vortex SS-304",
        validUntil: "2026-12-31",
        status: "submitted",
      },
    ],
    {
      id: "rfq-1",
      createdAt: "2026-11-28T00:00:00Z",
      talukaName: "Bangalore",
      districtName: "Bangalore Urban",
      stateName: "Karnataka",
      roofAreaM2: 120,
      recommendedTankLitres: 10000,
      ringWellSpecLabel: "1.2 m × 3.0 m",
      engineCapexMidInr: 60000,
      targetBusinessIds: ["b1", "b2"],
      notes: "",
      status: "quoted",
    },
  );
  assert.equal(rows[0]?.quote.id, "q2");
  assert.equal(rows[0]?.deltaVsEnginePct, -10);
  assert.ok(rows[0]?.badges.includes("Lowest Price"));
  assert.ok(rows[0]?.badges.includes("Longest Warranty"));
  assert.ok(rows[1]?.badges.includes("Fastest Install"));
});

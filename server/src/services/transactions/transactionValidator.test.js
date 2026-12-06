import assert from "node:assert/strict";
import { test } from "node:test";
import { transactionPayloadSchema } from "./transactionValidator.js";

const transaction = {
  academicYear: "2026/2027",
  unit: "MI",
  studentName: "Siswa Uji",
  studentClass: "1",
  month: "Juli",
  category: "LKS",
  amount: 1000,
  date: "2026-07-01",
  note: "Tes",
};

test("accepts each configured Indonesian payment month", () => {
  const months = [
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
  ];

  for (const month of months) {
    assert.equal(
      transactionPayloadSchema.validate({ ...transaction, month }).error,
      undefined,
    );
  }
});

test("rejects a free-text value instead of a configured month", () => {
  const { error } = transactionPayloadSchema.validate({
    ...transaction,
    month: "Bulan bebas",
  });

  assert.equal(error?.details[0].type, "any.only");
});

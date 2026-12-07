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

test("requires a configured week only for TK Tabungan transactions", () => {
  for (const week of ["Pekan 1", "Pekan 2"]) {
    assert.equal(
      transactionPayloadSchema.validate({
        ...transaction,
        unit: "TK",
        category: "Tabungan",
        week,
      }).error,
      undefined,
    );
  }

  assert.ok(
    transactionPayloadSchema.validate({
      ...transaction,
      unit: "TK",
      category: "Tabungan",
    }).error,
  );

  for (const category of ["SPP", "Pembayaran"]) {
    const result = transactionPayloadSchema.validate({
      ...transaction,
      unit: "TK",
      category,
      week: "Pekan 1",
    });
    assert.equal(result.error, undefined);
    assert.equal(result.value.week, undefined);
  }

  assert.ok(
    transactionPayloadSchema.validate({
      ...transaction,
      unit: "TK",
      category: "Tabungan",
      week: "Pekan 3",
    }).error,
  );
});

test("removes a week from MI transactions", () => {
  assert.equal(transactionPayloadSchema.validate(transaction).error, undefined);
  assert.equal(
    transactionPayloadSchema.validate({ ...transaction, week: "Pekan 1" })
      .value.week,
    undefined,
  );
});

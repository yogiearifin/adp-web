import { NextResponse } from "next/server";

export type TransactionType = {
  date: string;
  referenceId: string;
  companyName: string;
  personInCharge: string;
  transactionType: string;
  amount: number;
  currency: string;
};

export async function GET() {
  const data: TransactionType[] = [
    {
      date: "2025-09-10",
      referenceId: "TXN-001",
      companyName: "Vault Tec",
      personInCharge: "Hank MacLean",
      transactionType: "DuitNowPayment",
      amount: 1200.0,
      currency: "RM",
    },
    {
      date: "2025-09-09",
      referenceId: "TXN-002",
      companyName: "Trevor Philips Industry",
      personInCharge: "Trevor Phillips",
      transactionType: "DuitNowPayment",
      amount: 54810.16,
      currency: "RM",
    },
    {
      date: "2025-09-08",
      referenceId: "TXN-003",
      companyName: "Umbrella Co",
      personInCharge: "Albert Wesker",
      transactionType: "DuitNowPayment",
      amount: 100,
      currency: "RM",
    },
  ];

  return NextResponse.json(data);
}

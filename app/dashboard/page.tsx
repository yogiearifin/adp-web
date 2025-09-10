"use client";

import { useEffect, useState } from "react";
import { TransactionType } from "../api/transaction/route";
import { useRouter } from "next/navigation";

export default function Dashboard() {
  const [data, setData] = useState<TransactionType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [authChecked, setAuthChecked] = useState(false);
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/login");
      return;
    }
    setAuthChecked(true);
  }, [mounted, router]);

  useEffect(() => {
    if (!authChecked) return;
    async function fetchData() {
      try {
        const res = await fetch("/api/transaction");
        if (!res.ok) throw new Error("Failed to fetch");
        const json = await res.json();
        setData(json);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unknown error occurred");
        }
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [authChecked]);

  if (!mounted || !authChecked) return null;
  if (loading) return <div className="p-6">Loading...</div>;
  if (error) return <div className="p-6 text-red-500">{error}</div>;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4 text-black dark:text-white">
        Transaction History
      </h1>
      <div className="overflow-x-auto">
        <table className="w-full border border-gray-300 dark:border-gray-700 text-black dark:text-gray-200">
          <thead className="bg-gray-100 dark:bg-gray-800">
            <tr>
              <th className="border p-2 text-left dark:border-gray-700">Date</th>
              <th className="border p-2 text-left dark:border-gray-700">Reference ID</th>
              <th className="border p-2 text-left dark:border-gray-700">Company Name</th>
              <th className="border p-2 text-left dark:border-gray-700">Person in Charge</th>
              <th className="border p-2 text-left dark:border-gray-700">Transaction Type</th>
              <th className="border p-2 text-left dark:border-gray-700">Amount</th>
            </tr>
          </thead>
          <tbody>
            {data.map((tx, idx) => (
              <tr
                key={idx}
                className="
                  hover:bg-gray-50 dark:hover:bg-gray-600 dark:hover:text-white transition-colors
                  even:bg-gray-50 even:text-black
                  dark:even:bg-white dark:even:text-black
                  odd:text-black dark:odd:text-white
                "
              >
                <td className="border p-2 dark:border-gray-700">{tx.date}</td>
                <td className="border p-2 dark:border-gray-700">{tx.referenceId}</td>
                <td className="border p-2 dark:border-gray-700">{tx.companyName}</td>
                <td className="border p-2 dark:border-gray-700">{tx.personInCharge}</td>
                <td className="border p-2 dark:border-gray-700">{tx.transactionType}</td>
                <td className="border p-2 dark:border-gray-700">
                  {tx.currency} {Number(tx.amount).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

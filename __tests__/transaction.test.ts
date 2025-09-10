import { GET } from "../app/api/transaction/route";

describe("Transaction API", () => {
  it("should return an array of transactions", async () => {
    const response = await GET();
    const json = await response.json();

    expect(Array.isArray(json)).toBe(true);
    expect(json.length).toBeGreaterThan(0);
    expect(json[0]).toEqual(
      expect.objectContaining({
        date: expect.any(String),
        referenceId: expect.any(String),
        companyName: expect.any(String),
        personInCharge: expect.any(String),
        transactionType: expect.any(String),
        amount: expect.any(Number),
        currency: expect.any(String),
      })
    );
  });
});

"use client";

export default function Home() {
    const token = localStorage.getItem("token");

  return (
    <div>
      {token && <h2>Welcome, User!</h2>}
      <h1>Adb Bank</h1>
    </div>
  );
}

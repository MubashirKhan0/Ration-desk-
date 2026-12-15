import Link from "next/link";

export default function Home() {
  return (
    <main>
      <h1>Ration Desk</h1>
      <p>Register families and check who is eligible for monthly ration.</p>
      <p>
        <Link href="/families">Open Families</Link>
      </p>
      <p>
        <Link href="/stock">Open Stock</Link>
      </p>
      <p>
        <Link href="/distribution">Open Distribution</Link>
      </p>
      <p>
        <Link href="/report">Open Report</Link>
      </p>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  ITEMS,
  createRationDesk,
  maskCnic,
  type RationDesk,
} from "@/lib/ration-desk";
import {
  ITEM_LABELS,
  currentMonth,
  monthError,
  reportFileName,
  reportToCsv,
} from "@/lib/report";

const STORAGE_KEY = "ration-desk.data";

function readSaved(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

export default function ReportPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [month, setMonth] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    deskRef.current = createRationDesk(readSaved());
    setMonth(currentMonth());
    setReady(true);
  }, []);

  const problem = ready ? monthError(month) : null;
  const report =
    ready && !problem && deskRef.current
      ? deskRef.current.getMonthlyReport(month)
      : null;

  function handleDownload(): void {
    const problemNow = monthError(month);
    if (problemNow) {
      setMessage(problemNow);
      return;
    }
    if (!report) return;

    const rows = deskRef.current?.getMonthlyDistributions(month) ?? [];
    const blob = new Blob([reportToCsv(month, report, rows)], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = reportFileName(month);
    link.click();
    URL.revokeObjectURL(url);
    setMessage(null);
  }

  return (
    <main>
      <p>
        <Link href="/">&larr; Home</Link>
      </p>
      <h1>Monthly Report</h1>
      <p>
        Choose a month to see who got ration, what was used and who was missed.
        The report is read-only.
      </p>

      <form className="family-form" onSubmit={(event) => event.preventDefault()}>
        <label>
          Month
          <input
            type="month"
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              setMessage(null);
            }}
          />
        </label>
      </form>

      {problem ? (
        <p className="message-error" role="status">
          {problem}
        </p>
      ) : null}

      {!problem && message ? (
        <p className="message-error" role="status">
          {message}
        </p>
      ) : null}

      {report ? (
        <>
          <div className="report-summary">
            <p>
              <strong>Families served:</strong> {report.familiesServed}
            </p>
            <p>
              <strong>Families not served:</strong> {report.notServed.length}
            </p>
          </div>

          <h2>Families by area</h2>
          <table>
            <thead>
              <tr>
                <th>Area</th>
                <th>Families served</th>
              </tr>
            </thead>
            <tbody>
              {AREAS.map((area) => (
                <tr key={area}>
                  <td>{area}</td>
                  <td>{report.byArea[area]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Items used</h2>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>Used</th>
              </tr>
            </thead>
            <tbody>
              {ITEMS.map((item) => (
                <tr key={item}>
                  <td>{ITEM_LABELS[item]}</td>
                  <td>{report.stockUsed[item]}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <h2>Eligible families not served</h2>
          {report.notServed.length === 0 ? (
            <p>None</p>
          ) : (
            <ul className="not-served">
              {report.notServed.map((cnic) => {
                const family = deskRef.current?.getFamily(cnic);
                return (
                  <li key={cnic}>
                    {family ? family.name : "Unknown family"} &mdash;{" "}
                    {maskCnic(cnic)}
                    {family ? ` — ${family.area}` : ""}
                  </li>
                );
              })}
            </ul>
          )}

          <div className="report-actions">
            <button type="button" onClick={handleDownload}>
              Download CSV
            </button>
          </div>
        </>
      ) : null}
    </main>
  );
}

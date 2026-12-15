"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import {
  createRationDesk,
  maskCnic,
  type Distribution,
  type Item,
  type RationDesk,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk.data";

const UNITS: Record<Item, string> = {
  flour: "kg",
  rice: "kg",
  sugar: "kg",
  oil: "litres",
  daal: "kg",
};

function todayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function readSaved(): unknown {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : undefined;
  } catch {
    return undefined;
  }
}

function save(desk: RationDesk): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
  } catch {
    // Storage can fail (private mode). The desk still works for this visit.
  }
}

export default function DistributionPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [cnic, setCnic] = useState("");
  const [date, setDate] = useState("");
  const [slip, setSlip] = useState<Distribution | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const desk = createRationDesk(readSaved());
    deskRef.current = desk;
    setDate(todayString());
    setReady(true);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current;
    if (!desk) return;

    const result = desk.distribute(cnic, date);
    if (!result.ok) {
      setSlip(null);
      setMessage({ ok: false, text: result.error });
      return;
    }

    const family = desk.getFamily(cnic);
    if (!family) return;

    setSlip({
      slip: result.slip,
      cnic: family.cnic,
      name: family.name,
      area: family.area,
      date,
      packageSize: family.members <= 4 ? "Small" : "Large",
      package: result.package,
    });
    setMessage({ ok: true, text: "Ration given. The slip is ready." });
    setCnic("");
    save(desk);
  }

  return (
    <main>
      <p>
        <Link href="/">&larr; Home</Link>
      </p>
      <h1>Distribution</h1>
      <p>
        Give ration to an eligible family. The date defaults to today; a past
        date is allowed for late entry.
      </p>

      <form className="family-form" onSubmit={handleSubmit}>
        <label>
          CNIC
          <input
            value={cnic}
            onChange={(event) => setCnic(event.target.value)}
            placeholder="42101-1234567-1"
            required
          />
        </label>
        <label>
          Distribution date
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            required
          />
        </label>
        <button type="submit" disabled={!ready}>
          Give ration
        </button>
      </form>

      {message ? (
        <p className={message.ok ? "message-ok" : "message-error"} role="status">
          {message.text}
        </p>
      ) : null}

      {slip ? (
        <section className="slip" aria-label="Ration slip">
          <h2>Slip {slip.slip}</h2>
          <dl>
            <dt>Family</dt>
            <dd>{slip.name}</dd>
            <dt>CNIC</dt>
            <dd>{maskCnic(slip.cnic)}</dd>
            <dt>Area</dt>
            <dd>{slip.area}</dd>
            <dt>Date</dt>
            <dd>{slip.date}</dd>
            <dt>Package</dt>
            <dd>{slip.packageSize}</dd>
            {(Object.keys(UNITS) as Item[]).map((item) => (
              <div key={item} className="slip-row">
                <dt>{item}</dt>
                <dd>
                  {slip.package[item]} {UNITS[item]}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
    </main>
  );
}

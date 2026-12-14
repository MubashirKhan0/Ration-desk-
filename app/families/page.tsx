"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import {
  AREAS,
  createRationDesk,
  maskCnic,
  type Family,
  type RationDesk,
  type Status,
} from "@/lib/ration-desk";

const STORAGE_KEY = "ration-desk.data";

type SavedData = { families?: Family[] };

const STATUS_LABELS: Record<Status, string> = {
  eligible: "Eligible",
  review: "Review",
  not_eligible: "Not eligible",
};

function readSaved(): SavedData | undefined {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SavedData) : undefined;
  } catch {
    return undefined;
  }
}

function familiesIn(desk: RationDesk): Family[] {
  const data = desk.getData() as SavedData | undefined;
  return Array.isArray(data?.families) ? data.families : [];
}

export default function FamiliesPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [families, setFamilies] = useState<Family[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const desk = createRationDesk(readSaved());
    deskRef.current = desk;
    setFamilies(familiesIn(desk));
    setReady(true);
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current;
    if (!desk) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const membersText = String(data.get("members") ?? "").trim();
    const incomeText = String(data.get("income") ?? "").trim();

    const result = desk.registerFamily({
      name: String(data.get("name") ?? ""),
      cnic: String(data.get("cnic") ?? ""),
      phone: String(data.get("phone") ?? ""),
      area: String(data.get("area") ?? ""),
      members: membersText === "" ? Number.NaN : Number(membersText),
      income: incomeText === "" ? Number.NaN : Number(incomeText),
    });

    if (!result.ok) {
      setMessage({ ok: false, text: result.error });
      return;
    }

    setMessage({ ok: true, text: `Family saved. Status: ${STATUS_LABELS[result.status]}.` });
    form.reset();
    setFamilies(familiesIn(desk));

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(desk.getData()));
    } catch {
      // Storage can fail (private mode). The desk still works for this visit.
    }
  }

  return (
    <main>
      <p>
        <Link href="/">&larr; Home</Link>
      </p>
      <h1>Families</h1>
      <p>Register a family. The status comes from monthly income per person.</p>

      <form className="family-form" onSubmit={handleSubmit}>
        <label>
          Head of family
          <input name="name" required />
        </label>
        <label>
          CNIC
          <input name="cnic" placeholder="42101-1234567-1" required />
        </label>
        <label>
          Phone
          <input name="phone" placeholder="03001234567" required />
        </label>
        <label>
          Area
          <select name="area" defaultValue={AREAS[0]} required>
            {AREAS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
        </label>
        <label>
          Family members
          <input name="members" type="number" min={1} max={20} step={1} required />
        </label>
        <label>
          Monthly income (Rs)
          <input name="income" type="number" min={0} step={1} required />
        </label>
        <button type="submit" disabled={!ready}>
          Register
        </button>
      </form>

      {message ? (
        <p className={message.ok ? "message-ok" : "message-error"} role="status">
          {message.text}
        </p>
      ) : null}

      <h2>Registered families ({families.length})</h2>
      {families.length === 0 ? (
        <p>No families registered yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Head</th>
              <th>CNIC</th>
              <th>Area</th>
              <th>Members</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {families.map((family) => (
              <tr key={family.cnic}>
                <td>{family.name}</td>
                <td>{maskCnic(family.cnic)}</td>
                <td>{family.area}</td>
                <td>{family.members}</td>
                <td>{STATUS_LABELS[family.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";
import {
  ITEMS,
  createRationDesk,
  packageFor,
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

function emptyStock(): Record<Item, number> {
  return Object.fromEntries(ITEMS.map((item) => [item, 0])) as Record<Item, number>;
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

export default function StockPage() {
  const deskRef = useRef<RationDesk | null>(null);
  const [stock, setStock] = useState<Record<Item, number>>(emptyStock);
  const [lowItems, setLowItems] = useState<Item[]>([]);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const desk = createRationDesk(readSaved());
    deskRef.current = desk;
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
    setReady(true);
  }, []);

  function refresh(desk: RationDesk): void {
    setStock(desk.getStock());
    setLowItems(desk.getLowStockItems());
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const desk = deskRef.current;
    if (!desk) return;

    const form = event.currentTarget;
    const data = new FormData(form);
    const item = String(data.get("item") ?? "");
    const quantityText = String(data.get("quantity") ?? "").trim();
    const quantity = quantityText === "" ? Number.NaN : Number(quantityText);

    const result = desk.addStock(item, quantity);
    if (!result.ok) {
      setMessage({ ok: false, text: result.error });
      return;
    }

    const unit = UNITS[item as Item] ?? "";
    setMessage({ ok: true, text: `Added ${quantity} ${unit} of ${item}.` });
    form.reset();
    refresh(desk);
    save(desk);
  }

  const small = packageFor(1);
  const large = packageFor(5);

  return (
    <main>
      <p>
        <Link href="/">&larr; Home</Link>
      </p>
      <h1>Stock</h1>
      <p>Add stock when it arrives. A warning shows at 10 units or less.</p>

      <form className="family-form" onSubmit={handleSubmit}>
        <label>
          Item
          <select name="item" defaultValue={ITEMS[0]} required>
            {ITEMS.map((item) => (
              <option key={item} value={item}>
                {item} ({UNITS[item]})
              </option>
            ))}
          </select>
        </label>
        <label>
          Quantity
          <input name="quantity" type="number" min={1} step={1} required />
        </label>
        <button type="submit" disabled={!ready}>
          Add stock
        </button>
      </form>

      {message ? (
        <p className={message.ok ? "message-ok" : "message-error"} role="status">
          {message.text}
        </p>
      ) : null}

      <h2>Stock on hand</h2>
      <table>
        <thead>
          <tr>
            <th>Item</th>
            <th>Unit</th>
            <th>Stock</th>
            <th>Warning</th>
          </tr>
        </thead>
        <tbody>
          {ITEMS.map((item) => (
            <tr key={item}>
              <td>{item}</td>
              <td>{UNITS[item]}</td>
              <td>{stock[item]}</td>
              <td>
                {lowItems.includes(item) ? (
                  <span className="low-stock">Low stock</span>
                ) : (
                  "OK"
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Package guide</h2>
      <table>
        <thead>
          <tr>
            <th>Package</th>
            <th>Family size</th>
            <th>Flour (kg)</th>
            <th>Rice (kg)</th>
            <th>Sugar (kg)</th>
            <th>Oil (litres)</th>
            <th>Daal (kg)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Small</td>
            <td>1 to 4 members</td>
            <td>{small.flour}</td>
            <td>{small.rice}</td>
            <td>{small.sugar}</td>
            <td>{small.oil}</td>
            <td>{small.daal}</td>
          </tr>
          <tr>
            <td>Large</td>
            <td>5 to 20 members</td>
            <td>{large.flour}</td>
            <td>{large.rice}</td>
            <td>{large.sugar}</td>
            <td>{large.oil}</td>
            <td>{large.daal}</td>
          </tr>
        </tbody>
      </table>
    </main>
  );
}

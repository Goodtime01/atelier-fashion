"use client";

import { useState } from "react";
import type { Product } from "@/data/catalog";
import { AdminProductForm } from "@/components/AdminProductForm";

interface OrderRow {
  order_number: string;
  customer_name: string;
  customer_phone: string;
  total_display: string;
  payment_method: string;
  status: string;
  items_summary: string[];
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [loggedIn, setLoggedIn] = useState(false);
  const [tab, setTab] = useState<"products" | "orders">("products");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [editing, setEditing] = useState<Product | null | "new">(null);
  const [err, setErr] = useState("");

  async function loadAll(pw: string) {
    const [oRes, pRes] = await Promise.all([
      fetch("/api/admin/orders", { headers: { "x-admin-password": pw } }),
      fetch("/api/products", { cache: "no-store" }),
    ]);
    if (!oRes.ok) {
      setErr("Wrong Admin Password");
      return;
    }
    const oData = await oRes.json();
    const pData = await pRes.json();
    setOrders(oData.orders || []);
    setProducts(pData.products || []);
    setLoggedIn(true);
    setErr("");
  }

  async function seedStarter() {
    await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify({ action: "seed" }),
    });
    loadAll(password);
  }

  async function deleteProduct(id: string) {
    if (!confirm("Delete this outfit?")) return;
    await fetch(`/api/products?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    loadAll(password);
  }

  async function updateOrderStatus(orderNumber: string, status: string) {
    await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify({ orderNumber, status }),
    });
    loadAll(password);
  }

  if (!loggedIn) {
    return (
      <div className="mx-auto max-w-sm px-4 py-20">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadAll(password);
          }}
          className="rounded-xl border border-atelier-sand bg-white p-6 space-y-4"
        >
          <h1 className="font-serif text-2xl font-bold">Atelier Admin</h1>
          <input
            type="password"
            required
            placeholder="Enter ADMIN_PASSWORD"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded border px-3 py-2.5 text-sm"
          />
          {err && <p className="text-xs font-bold text-red-600">{err}</p>}
          <button type="submit" className="btn-gold w-full">Unlock Studio</button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-2xl font-bold">Atelier Admin Studio</h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => setTab("products")} className={tab === "products" ? "btn-primary py-2 text-xs" : "btn-outline py-2 text-xs"}>
            Outfits ({products.length})
          </button>
          <button type="button" onClick={() => setTab("orders")} className={tab === "orders" ? "btn-primary py-2 text-xs" : "btn-outline py-2 text-xs"}>
            Orders ({orders.length})
          </button>
        </div>
      </div>

      {tab === "products" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setEditing("new")} className="btn-gold py-2.5 text-sm">
              + Add New Outfit
            </button>
            <button type="button" onClick={seedStarter} className="btn-outline py-2.5 text-xs">
              Load Starter Outfits into Supabase
            </button>
          </div>

          {editing && (
            <AdminProductForm
              initial={editing === "new" ? null : editing}
              password={password}
              onSaved={() => {
                setEditing(null);
                loadAll(password);
              }}
              onCancel={() => setEditing(null)}
            />
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {products.map((p) => (
              <div key={p.id} className="flex gap-3 rounded-lg border bg-white p-3">
                <img src={p.images[0]} alt="" className="h-20 w-16 rounded object-cover" />
                <div className="flex-1 text-xs">
                  <p className="font-bold">{p.nameEn}</p>
                  <p>₦{p.priceNgn.toLocaleString()} / ${p.priceUsd}</p>
                  <p className="text-atelier-charcoal/70">Sizes: {p.readySizes.join(", ") || "Custom"}</p>
                  <div className="mt-2 flex gap-2">
                    <button type="button" onClick={() => setEditing(p)} className="rounded bg-atelier-black px-2.5 py-1 text-white">Edit</button>
                    <button type="button" onClick={() => deleteProduct(p.id)} className="rounded bg-red-600 px-2.5 py-1 text-white">Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <p className="text-sm">No orders in Supabase yet.</p>
          ) : (
            orders.map((o) => (
              <div key={o.order_number} className="rounded-lg border bg-white p-4 text-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong>{o.order_number} — {o.customer_name} ({o.customer_phone})</strong>
                  <span className="font-bold text-atelier-goldDark">{o.total_display} ({o.payment_method})</span>
                </div>
                <select
                  value={o.status}
                  onChange={(e) => updateOrderStatus(o.order_number, e.target.value)}
                  className="rounded border px-3 py-1.5 text-xs font-bold"
                >
                  {["PENDING_PAYMENT", "AWAITING_BANK_VERIFICATION", "AWAITING_COD_CONFIRMATION", "PAID", "CUTTING_FABRIC", "TAILORING", "SHIPPED", "DELIVERED"].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
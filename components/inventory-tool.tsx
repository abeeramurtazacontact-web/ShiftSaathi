"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  Plus,
  Printer,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Wrench,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLanguage } from "@/components/language-provider";
import {
  DEFAULT_INVENTORY,
  INVENTORY_STRINGS,
  ROOM_LABELS,
  ROOM_ORDER,
  encodeInventoryForHash,
  summarizeInventory,
  type InventoryItem,
  type RoomId,
} from "@/lib/inventory";

const STORAGE_KEY = "shiftsaathi:inventory:v1";

export function InventoryTool() {
  const { lang } = useLanguage();
  const s = INVENTORY_STRINGS[lang];
  const [items, setItems] = React.useState<InventoryItem[]>(DEFAULT_INVENTORY);
  const [hydrated, setHydrated] = React.useState(false);
  const [customName, setCustomName] = React.useState("");
  const [customRoom, setCustomRoom] = React.useState<RoomId>("misc");

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as InventoryItem[];
        if (Array.isArray(parsed) && parsed.length > 0) setItems(parsed);
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items, hydrated]);

  const summary = React.useMemo(() => summarizeInventory(items), [items]);
  const estimateHref = React.useMemo(() => {
    const encoded = encodeInventoryForHash(items);
    return encoded ? `/estimate#inventory=${encoded}` : "/estimate";
  }, [items]);

  function changeQty(id: string, delta: number) {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, quantity: Math.max(0, Math.min(99, item.quantity + delta)) }
          : item
      )
    );
  }

  function toggleFlag(id: string, field: "fragile" | "needsDismantling") {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: !item[field] } : item))
    );
  }

  function removeCustom(id: string) {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }

  function addCustom() {
    const name = customName.trim();
    if (!name) return;
    setItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        room: customRoom,
        name: name.slice(0, 60),
        nameUr: name.slice(0, 60),
        quantity: 1,
        fragile: false,
        needsDismantling: false,
        boxWeight: 0.5,
      },
    ]);
    setCustomName("");
  }

  return (
    <div className="space-y-6">
      {/* Controls & summary (hidden when printing) */}
      <div className="no-print space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent/40 bg-accent/10 px-4 py-3 text-xs">
          <p>{s.illustrative}</p>
          <div className="flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href={estimateHref}>
                {s.sendToEstimate}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => window.print()}>
              <Printer className="h-4 w-4" />
              {s.printSheet}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setItems((prev) => prev.map((i) => ({ ...i, quantity: 0 })))}
            >
              {s.clearCounts}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => setItems(DEFAULT_INVENTORY)}
            >
              <RotateCcw className="h-4 w-4" />
              {s.reset}
            </Button>
          </div>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatBox label={s.totalItems} value={summary.totalItemCount} />
          <StatBox label={s.suggestedBoxes} value={summary.suggestedBoxes} icon={<Boxes className="h-4 w-4 text-primary" />} />
          <StatBox label={s.fragileItems} value={summary.fragileCount} icon={<ShieldAlert className="h-4 w-4 text-destructive" />} />
          <StatBox label={s.dismantleItems} value={summary.dismantlingCount} icon={<Wrench className="h-4 w-4 text-accent-foreground" />} />
        </div>

        {/* Room sections */}
        <div className="grid gap-5 lg:grid-cols-2">
          {ROOM_ORDER.map((roomId) => {
            const roomItems = items.filter((i) => i.room === roomId);
            if (roomItems.length === 0) return null;
            return (
              <Card key={roomId} className="shadow-soft">
                <CardHeader className="pb-3">
                  <CardTitle className="display-heading text-xl">
                    {ROOM_LABELS[roomId][lang]}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2.5 pt-0">
                  {roomItems.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-xl border p-3 transition-colors ${
                        item.quantity > 0 ? "bg-card" : "bg-muted/30 opacity-80"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium">
                            {lang === "ur" ? item.nameUr : item.name}
                          </span>
                          {item.id.startsWith("custom-") && (
                            <button
                              type="button"
                              onClick={() => removeCustom(item.id)}
                              className="text-muted-foreground hover:text-destructive"
                              aria-label="Remove"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="h-7 w-7"
                            onClick={() => changeQty(item.id, -1)}
                          >
                            −
                          </Button>
                          <span className="price w-6 text-center text-sm font-semibold">
                            {item.quantity}
                          </span>
                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            className="h-7 w-7"
                            onClick={() => changeQty(item.id, 1)}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => toggleFlag(item.id, "fragile")}
                          className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                            item.fragile
                              ? "border-destructive/50 bg-destructive/10 text-destructive"
                              : "border-border text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          {s.fragile}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleFlag(item.id, "needsDismantling")}
                          className={`rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                            item.needsDismantling
                              ? "border-accent/60 bg-accent/20 text-accent-foreground"
                              : "border-border text-muted-foreground hover:bg-muted"
                          }`}
                        >
                          {s.dismantle}
                        </button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Add Custom Item */}
        <Card className="shadow-soft">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">{s.addCustomTitle}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1 space-y-1.5">
              <Label className="text-xs">{s.colItem}</Label>
              <Input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder={s.addCustomPh}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addCustom();
                  }
                }}
              />
            </div>
            <div className="w-full space-y-1.5 sm:w-48">
              <Label className="text-xs">{s.colRoom}</Label>
              <Select value={customRoom} onValueChange={(v) => setCustomRoom(v as RoomId)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ROOM_ORDER.map((id) => (
                    <SelectItem key={id} value={id}>
                      {ROOM_LABELS[id][lang]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="button" onClick={addCustom}>
              <Plus className="h-4 w-4" />
              {s.addBtn}
            </Button>
          </CardContent>
        </Card>

        {/* Fragile & Dismantle Callout Lists */}
        <div className="grid gap-5 sm:grid-cols-2">
          <Card className="shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldAlert className="h-4 w-4 text-destructive" />
                {s.fragileListTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {summary.fragileList.length === 0 ? (
                <p className="text-sm text-muted-foreground">{s.noFragile}</p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {summary.fragileList.map((i) => (
                    <li key={i.id} className="flex justify-between">
                      <span>{lang === "ur" ? i.nameUr : i.name}</span>
                      <span className="price font-semibold">×{i.quantity}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-soft">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 text-base">
                <Wrench className="h-4 w-4 text-accent-foreground" />
                {s.dismantleListTitle}
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              {summary.dismantleList.length === 0 ? (
                <p className="text-sm text-muted-foreground">{s.noDismantle}</p>
              ) : (
                <ul className="space-y-1 text-sm">
                  {summary.dismantleList.map((i) => (
                    <li key={i.id} className="flex justify-between">
                      <span>{lang === "ur" ? i.nameUr : i.name}</span>
                      <span className="price font-semibold">×{i.quantity}</span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 1-Page Printable Handover Sheet */}
      <section className="print-sheet rounded-2xl border bg-card p-5 shadow-soft">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b pb-3">
          <div>
            <h2 className="display-heading text-xl font-bold">{s.sheetTitle}</h2>
            <p className="text-xs text-muted-foreground">{s.sheetSub}</p>
          </div>
          <div className="text-xs">
            <Badge variant="outline" className="price">
              {summary.totalItemCount} {s.totalItems} · ~{summary.suggestedBoxes} {s.suggestedBoxes}
            </Badge>
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b text-start">
                <th className="py-1.5 pe-2 text-start font-semibold">{s.colRoom}</th>
                <th className="py-1.5 pe-2 text-start font-semibold">{s.colItem}</th>
                <th className="py-1.5 pe-2 text-center font-semibold">{s.colQty}</th>
                <th className="py-1.5 pe-2 text-start font-semibold">{s.colMarks}</th>
                <th className="py-1.5 text-start font-semibold">{s.colCondition}</th>
              </tr>
            </thead>
            <tbody>
              {summary.activeItems.map((item) => {
                const marks = [
                  item.fragile ? s.fragile : "",
                  item.needsDismantling ? s.dismantle : "",
                ]
                  .filter(Boolean)
                  .join(" · ");
                return (
                  <tr key={item.id} className="border-b border-border/60">
                    <td className="py-1 pe-2 text-muted-foreground">
                      {ROOM_LABELS[item.room][lang]}
                    </td>
                    <td className="py-1 pe-2 font-medium">
                      {lang === "ur" ? item.nameUr : item.name}
                    </td>
                    <td className="price py-1 pe-2 text-center">{item.quantity}</td>
                    <td className="py-1 pe-2">{marks || "—"}</td>
                    <td className="py-1">
                      <span className="inline-block w-full min-w-[120px] border-b border-dashed border-muted-foreground/60 pb-2" />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-5 grid gap-4 border-t pt-4 text-xs sm:grid-cols-3">
          <div>
            <div className="h-7 border-b border-foreground/50" />
            <p className="mt-1 text-muted-foreground">{s.signSender}</p>
          </div>
          <div>
            <div className="h-7 border-b border-foreground/50" />
            <p className="mt-1 text-muted-foreground">{s.signMover}</p>
          </div>
          <div>
            <div className="h-7 border-b border-foreground/50" />
            <p className="mt-1 text-muted-foreground">{s.signPhone}</p>
          </div>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">{s.legalNote}</p>
      </section>
    </div>
  );
}

function StatBox({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon?: React.ReactNode;
}) {
  return (
    <Card className="shadow-soft">
      <CardContent className="p-4">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>{label}</span>
          {icon}
        </div>
        <p className="price mt-1 text-2xl font-bold">{value}</p>
      </CardContent>
    </Card>
  );
}

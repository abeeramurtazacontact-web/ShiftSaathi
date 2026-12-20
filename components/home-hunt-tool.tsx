"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  MessageCircle,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLanguage } from "@/components/language-provider";
import { CITY_NAMES } from "@/lib/cities";
import {
  HOME_HUNT_STRINGS,
  MUST_HAVES,
  PROPERTY_TYPES,
  VISIT_CHECKLIST,
  buildBrokerMessages,
  buildSearchPhrases,
  type HomeHuntInput,
  type MustHaveId,
  type ShortlistEntry,
} from "@/lib/home-hunt";
import { DEFAULT_HOMES, type HomeOption } from "@/lib/true-cost";
import { formatPKR } from "@/lib/utils";

const STORAGE_KEY = "shiftsaathi:home-hunt:v1";
const TRUE_COST_KEY = "shiftsaathi:true-cost:v1";

interface SavedState {
  brief: HomeHuntInput;
  shortlist: ShortlistEntry[];
  checked: Record<string, boolean>;
}

const DEFAULT_BRIEF: HomeHuntInput = {
  city: "Lahore",
  area: "",
  budget: 50000,
  propertyType: "2 bed flat",
  mustHaves: ["gas", "backup"],
};

const VERDICT_META: Record<
  ShortlistEntry["verdict"],
  { next: ShortlistEntry["verdict"]; en: string; ur: string; className: string }
> = {
  visit: {
    next: "maybe",
    en: "Visit",
    ur: "وزٹ کریں",
    className: "border-success/50 bg-success/10 text-success",
  },
  maybe: {
    next: "skip",
    en: "Maybe",
    ur: "شاید",
    className: "border-warning/50 bg-warning/15 text-foreground",
  },
  skip: {
    next: "visit",
    en: "Skip",
    ur: "چھوڑیں",
    className: "border-destructive/40 bg-destructive/10 text-destructive",
  },
};

export function HomeHuntTool() {
  const router = useRouter();
  const { lang } = useLanguage();
  const isUr = lang === "ur";
  const s = HOME_HUNT_STRINGS[lang];
  const [brief, setBrief] = React.useState<HomeHuntInput>(DEFAULT_BRIEF);
  const [shortlist, setShortlist] = React.useState<ShortlistEntry[]>([]);
  const [checked, setChecked] = React.useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = React.useState(false);
  const [copiedKey, setCopiedKey] = React.useState<string | null>(null);

  const [newTitle, setNewTitle] = React.useState("");
  const [newRent, setNewRent] = React.useState(50000);
  const [newContact, setNewContact] = React.useState("");
  const [newNotes, setNewNotes] = React.useState("");

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<SavedState>;
        if (parsed.brief) setBrief(parsed.brief);
        if (Array.isArray(parsed.shortlist)) setShortlist(parsed.shortlist);
        if (parsed.checked) setChecked(parsed.checked);
      }
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  React.useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: SavedState = { brief, shortlist, checked };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [brief, shortlist, checked, hydrated]);

  const phrases = React.useMemo(() => buildSearchPhrases(brief), [brief]);
  const messages = React.useMemo(() => buildBrokerMessages(brief), [brief]);
  const checkedCount = React.useMemo(
    () => VISIT_CHECKLIST.filter((item) => checked[item.id]).length,
    [checked]
  );

  function toggleMustHave(id: MustHaveId) {
    setBrief((prev) => ({
      ...prev,
      mustHaves: prev.mustHaves.includes(id)
        ? prev.mustHaves.filter((m) => m !== id)
        : [...prev.mustHaves, id],
    }));
  }

  async function copyMsg(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success(s.copied);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error(s.copyBtn);
    }
  }

  function addShortlist() {
    const title = newTitle.trim();
    if (!title) return;
    setShortlist((prev) => [
      {
        id: `sl-${Date.now()}`,
        title: title.slice(0, 60),
        rent: Math.max(0, newRent),
        contactNote: newContact.trim().slice(0, 60),
        verdict: "visit",
        notes: newNotes.trim().slice(0, 120),
      },
      ...prev,
    ]);
    setNewTitle("");
    setNewContact("");
    setNewNotes("");
  }

  function cycleVerdict(id: string) {
    setShortlist((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? { ...entry, verdict: VERDICT_META[entry.verdict].next }
          : entry
      )
    );
  }

  function sendToTrueCost(entry: ShortlistEntry) {
    try {
      const existingRaw = window.localStorage.getItem(TRUE_COST_KEY);
      const current: HomeOption[] = existingRaw
        ? ((JSON.parse(existingRaw) as HomeOption[]) || DEFAULT_HOMES)
        : [...DEFAULT_HOMES];
      const newHome: HomeOption = {
        ...DEFAULT_HOMES[0],
        id: `from-hunt-${entry.id}`,
        label: entry.title.slice(0, 32),
        rent: entry.rent,
        securityDeposit: entry.rent * 2,
      };
      const updated = [newHome, ...current.filter((h) => h.id !== newHome.id)].slice(0, 3);
      window.localStorage.setItem(TRUE_COST_KEY, JSON.stringify(updated));
      toast.success(
        isUr
          ? `"${entry.title}" اصل لاگت کے موازنے میں شامل ہو گیا`
          : `Added "${entry.title}" to True Cost comparison`
      );
      router.push("/true-cost");
    } catch {
      router.push("/true-cost");
    }
  }

  return (
    <div className="space-y-6">
      <p className="rounded-xl border border-border bg-secondary/70 px-4 py-3 text-xs text-foreground">
        {s.illustrative}
      </p>

      {/* Brief Inputs */}
      <Card className="shadow-soft">
        <CardContent className="space-y-5 p-5 sm:p-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1.5">
              <Label>{s.city}</Label>
              <Select
                value={brief.city}
                onValueChange={(city) => setBrief((prev) => ({ ...prev, city }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CITY_NAMES.map((city) => (
                    <SelectItem key={city} value={city}>
                      {city}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>{s.area}</Label>
              <Input
                value={brief.area}
                onChange={(e) => setBrief((prev) => ({ ...prev, area: e.target.value }))}
                placeholder={s.areaPh}
              />
            </div>
            <div className="space-y-1.5">
              <Label>{s.budget}</Label>
              <Input
                type="number"
                min={0}
                value={brief.budget}
                onChange={(e) =>
                  setBrief((prev) => ({
                    ...prev,
                    budget: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="price"
              />
            </div>
            <div className="space-y-1.5">
              <Label>{s.type}</Label>
              <Select
                value={brief.propertyType}
                onValueChange={(propertyType) =>
                  setBrief((prev) => ({ ...prev, propertyType }))
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROPERTY_TYPES.map((pt) => (
                    <SelectItem key={pt.value} value={pt.value}>
                      {pt[lang]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>{s.mustHaves}</Label>
            <div className="flex flex-wrap gap-2">
              {MUST_HAVES.map((m) => {
                const active = brief.mustHaves.includes(m.id);
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => toggleMustHave(m.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card hover:bg-muted"
                    }`}
                  >
                    {m[lang]}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Google Search Phrases */}
      <Card className="shadow-soft">
        <CardHeader className="pb-3">
          <CardTitle className="display-heading flex items-center gap-2 text-2xl">
            <Search className="h-5 w-5 text-primary" />
            {s.searchesTitle}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2.5 pt-0">
          {phrases.map((p, i) => (
            <div
              key={i}
              className="flex flex-col gap-2 rounded-xl border bg-muted/30 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <Badge variant="outline" className="mb-1 text-[10px] uppercase">
                  {p.lang === "en" ? "English" : "Roman Urdu"}
                </Badge>
                <p className="break-words text-sm font-medium">{p.query}</p>
              </div>
              <Button asChild size="sm" variant="outline" className="shrink-0">
                <a href={p.url} target="_blank" rel="noopener noreferrer">
                  {s.openSearch}
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Broker WhatsApp Messages */}
      <Card className="shadow-soft">
        <CardHeader className="pb-3">
          <CardTitle className="display-heading text-2xl">{s.brokerTitle}</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Tabs defaultValue={isUr ? "ur" : "en"}>
            <TabsList className="grid w-full grid-cols-3 sm:w-80">
              <TabsTrigger value="en">English</TabsTrigger>
              <TabsTrigger value="roman">Roman Urdu</TabsTrigger>
              <TabsTrigger value="ur">اردو</TabsTrigger>
            </TabsList>
            {(["en", "roman", "ur"] as const).map((k) => (
              <TabsContent key={k} value={k} className="space-y-3 pt-3">
                <p
                  dir={k === "ur" ? "rtl" : "ltr"}
                  className="rounded-xl border bg-muted/40 p-4 text-sm leading-relaxed"
                >
                  {messages[k]}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => copyMsg(k, messages[k])}
                  >
                    {copiedKey === k ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedKey === k ? s.copied : s.copyBtn}
                  </Button>
                  <Button asChild size="sm">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(messages[k])}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <MessageCircle className="h-4 w-4" />
                      {s.waBtn}
                    </a>
                  </Button>
                </div>
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>

      {/* Visit Checklist with Live Score Bar */}
      <Card className="shadow-soft">
        <CardHeader className="space-y-3 pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="display-heading text-2xl">{s.checklistTitle}</CardTitle>
            <Badge variant="outline" className="price">
              {checkedCount}/{VISIT_CHECKLIST.length} {isUr ? "مکمل" : "checked"}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{s.checklistSub}</p>
          <Progress
            value={(checkedCount / VISIT_CHECKLIST.length) * 100}
            className="h-2"
          />
        </CardHeader>
        <CardContent className="space-y-2 pt-0">
          {VISIT_CHECKLIST.map((item) => (
            <label
              key={item.id}
              className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-muted/50"
            >
              <Checkbox
                checked={Boolean(checked[item.id])}
                onCheckedChange={(v) =>
                  setChecked((prev) => ({ ...prev, [item.id]: Boolean(v) }))
                }
                className="mt-0.5"
              />
              <span className={checked[item.id] ? "text-muted-foreground line-through" : "text-sm"}>
                {item[lang]}
              </span>
            </label>
          ))}
        </CardContent>
      </Card>

      {/* Manual Shortlist with Interactive Verdict + True Cost Handoff */}
      <Card className="shadow-soft">
        <CardHeader className="pb-3">
          <CardTitle className="display-heading text-2xl">{s.shortlistTitle}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-0">
          <div className="grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2">
            <div className="space-y-1">
              <Label className="text-xs">{s.placeName}</Label>
              <Input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={s.placeNamePh}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{s.placeRent}</Label>
              <Input
                type="number"
                min={0}
                value={newRent}
                onChange={(e) => setNewRent(Math.max(0, Number(e.target.value) || 0))}
                className="price"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{s.placeContact}</Label>
              <Input value={newContact} onChange={(e) => setNewContact(e.target.value)} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">{s.placeNotes}</Label>
              <Input value={newNotes} onChange={(e) => setNewNotes(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <Button type="button" size="sm" onClick={addShortlist}>
                <Plus className="h-4 w-4" />
                {s.addBtn}
              </Button>
            </div>
          </div>

          {shortlist.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">
              {s.emptyShortlist}
            </p>
          ) : (
            <div className="space-y-3">
              {shortlist.map((entry) => {
                const vm = VERDICT_META[entry.verdict];
                return (
                  <div
                    key={entry.id}
                    className="flex flex-col gap-3 rounded-xl border bg-card p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{entry.title}</p>
                        <button
                          type="button"
                          onClick={() => cycleVerdict(entry.id)}
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold transition-colors ${vm.className}`}
                          title={isUr ? "حیثیت تبدیل کریں" : "Tap to change status"}
                        >
                          {isUr ? vm.ur : vm.en}
                        </button>
                      </div>
                      <p className="price text-sm font-bold">{formatPKR(entry.rent)}/{isUr ? "ماہ" : "mo"}</p>
                      {(entry.contactNote || entry.notes) && (
                        <p className="text-xs text-muted-foreground">
                          {[entry.contactNote, entry.notes].filter(Boolean).join(" · ")}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => sendToTrueCost(entry)}
                      >
                        {isUr ? "اصل لاگت موازنہ" : "Compare in True Cost"}
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant="ghost"
                        onClick={() =>
                          setShortlist((prev) => prev.filter((item) => item.id !== entry.id))
                        }
                        aria-label={isUr ? "ہٹائیں" : "Remove"}
                      >
                        <Trash2 className="h-4 w-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="text-center text-xs text-muted-foreground">{s.legalNote}</p>
    </div>
  );
}

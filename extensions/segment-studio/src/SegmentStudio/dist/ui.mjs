import Fo from "@cove/runtime/react";
import { createPortal as bl } from "@cove/runtime/react-dom";
import { extensionFetch as Go } from "@cove/runtime/api";
import * as pr from "@cove/runtime/components";
import { formatDuration as hl, EntityReferenceSelector as yr, useExtensionKeyboardBindings as vl, VideoPlayer as fa, useRegisterExtensionKeyboardActions as pa, getDefaultFilter as ya, useListUrlState as ba, ListPage as ha, formatSegmentRange as Ri, SegmentPreviewMedia as Sl, VIDEO_CRITERIA as xl, VIDEO_SORT_OPTIONS as kl } from "@cove/runtime/components";
import { StepBack as wl, StepForward as Nl, Loader2 as Il } from "@cove/runtime/lucide-react";
const Bo = "com.midnightrider.segment-studio", Cl = "segment-studio-editor", va = "segment-studio.layout.v1", wn = "segment-studio.operations.v1", Sa = "segment-studio.collapsed-segment-groups.v1", xa = "segment-studio.playback-shortcuts.v1", ka = "segment-studio.timing-clipboard.v1", wa = "segment-studio.hide-derived-segments.v1", Na = "segment-studio.merge-confirmation.v1", Rt = ["unreviewed", "approved", "rejected"], $l = ["MALE", "FEMALE", "TRANSGENDER_MALE", "TRANSGENDER_FEMALE"], Ei = "(min-width: 1024px) and (min-height: 640px)", Ai = "(min-width: 1024px) and (min-height: 900px)", br = 1e-3, Mi = 15, Tl = 30, Ia = 12, Mt = {
  timelineRatio: 0.45,
  markerRailOpen: !0,
  detailWidth: 352,
  markerRailWidth: 352,
  swimlaneTitleWidth: 256
}, _o = {
  smallSeekTime: 5,
  mediumSeekTime: 10,
  longSeekTime: 30,
  smallFrameStep: 1,
  mediumFrameStep: 10,
  longFrameStep: 30
}, tn = {
  revision: 0,
  cursorSequence: 0,
  baselineSequence: 0,
  actions: []
};
function Di(e, t, n) {
  if (!Number.isFinite(e) || t != null && !Number.isFinite(t))
    return { error: "Enter finite start and end times." };
  const o = Number.isFinite(n) && n > 0;
  return e < 0 || o && e > n || t != null && (t < 0 || o && t > n) ? { error: "Timing must stay within the video." } : t != null && t < e ? { error: "End time cannot be before start time." } : { startSec: e, endSec: t };
}
function Ca(e, t = null) {
  const n = e.flatMap((o) => o.markers.map((i) => i.segment));
  return n.find((o) => o.id === t) ?? qr(e, null, 1, !0) ?? n[0] ?? null;
}
function qr(e, t, n, o = !1) {
  var u;
  const i = e.findIndex((m) => m.markers.some((f) => f.segment.id === t));
  if (i < 0) {
    if (!o) return null;
    const m = e.flatMap((f) => f.markers.map((h) => h.segment)).filter((f) => f.reviewState === "unreviewed");
    return n < 0 ? m.at(-1) ?? null : m[0] ?? null;
  }
  const a = e[i], s = a.markers.findIndex((m) => m.segment.id === t);
  if (!o)
    return ((u = (n < 0 ? a.markers.slice(0, s).reverse() : a.markers.slice(s + 1)).find((f) => f.segment.reviewState === "unreviewed")) == null ? void 0 : u.segment) ?? null;
  const l = e.flatMap((m) => m.markers.map((f) => f.segment)), d = l.findIndex((m) => m.id === t);
  return (n < 0 ? l.slice(0, d).reverse() : l.slice(d + 1)).find((m) => m.reviewState === "unreviewed") ?? null;
}
function Rl(e, t, n, o = null) {
  var d, c;
  const i = Number(t);
  if (!Number.isFinite(i)) return null;
  const a = e.flatMap((u, m) => u.markers.filter(({ segment: f }) => {
    const h = Number(f.startSec), g = f.endSec == null ? h + Tl : Number(f.endSec);
    return Number.isFinite(h) && Number.isFinite(g) && g >= h && h <= i + Mi + br && g >= i - Mi - br;
  }).map(({ segment: f }) => ({ segment: f, laneIndex: m }))).sort((u, m) => u.laneIndex - m.laneIndex || Math.abs(u.segment.startSec - i) - Math.abs(m.segment.startSec - i) || u.segment.id - m.segment.id);
  if (a.length === 0) return null;
  const s = e.findIndex((u) => u.markers.some((m) => m.segment.id === o));
  if (s < 0) return n < 0 ? a.at(-1).segment : a[0].segment;
  const l = a.filter((u) => u.laneIndex !== s);
  return l.length === 0 ? n < 0 ? a.at(-1).segment : a[0].segment : n < 0 ? ((d = l.findLast((u) => u.laneIndex < s)) == null ? void 0 : d.segment) ?? l.at(-1).segment : ((c = l.find((u) => u.laneIndex > s)) == null ? void 0 : c.segment) ?? l[0].segment;
}
function El(e, t, n) {
  var a;
  const o = Number(n);
  if (!Number.isFinite(o) || t == null) return null;
  const i = (Array.isArray(e) ? e : []).find((s) => {
    var l;
    return (l = s.markers) == null ? void 0 : l.some(({ segment: d }) => d.id === t);
  });
  return i ? ((a = i.markers.map(({ segment: s }) => {
    const l = Number(s.startSec), d = s.endSec == null ? l : Number(s.endSec), c = Number.isFinite(d) && d >= l ? d : l, u = o < l ? l - o : o > c ? o - c : 0;
    return { segment: s, distance: u, startDistance: Math.abs(l - o) };
  }).filter((s) => Number.isFinite(s.distance)).sort((s, l) => s.distance - l.distance || s.startDistance - l.startDistance || String(s.segment.id).localeCompare(String(l.segment.id)))[0]) == null ? void 0 : a.segment) ?? null : null;
}
function Wr(e) {
  return Math.min(8, Math.max(1, Math.round(Number(e) * 4) / 4));
}
function Vm(e, t = 6) {
  if (!Number.isFinite(e) || e <= 0) return [0];
  const n = Math.max(2, Math.floor(t));
  return Array.from({ length: n }, (o, i) => e * i / (n - 1));
}
function Al(e) {
  return !Number.isFinite(e) || e <= 0 ? [0] : Array.from({ length: Math.floor(e / 60) + 1 }, (t, n) => n * 60);
}
function Jm(e, t = 1, n = 48) {
  return !Number.isFinite(e) || e <= 0 ? Math.max(1, n) : Math.ceil(e / 60) * Math.max(1, n) * Math.max(1, t);
}
function Ml(e, t, n = 1, o = 48) {
  const i = Math.max(1, Math.ceil((Number(e) || 0) / 60)), a = Math.max(1, Number(t) || 0) * Math.max(1, Number(n) || 1);
  return Math.max(1, Math.ceil(i * Math.max(1, o) / a));
}
function Dl(e, t, n = null) {
  return e <= 0 || e >= t - 1 && (n == null || n >= 100) ? "translate-x-0" : "-translate-x-1/2";
}
function Ol(e, t, n) {
  return t <= 1 ? { left: "0%" } : e >= t - 1 && n >= 100 ? { right: "0" } : { left: `${n}%` };
}
function Pl(e, t, n, o, i = 160, a = 0) {
  if (!(t > 0) || !(n > o)) return 0;
  const s = Math.max(0, n - i - Math.max(0, Number(a) || 0)), l = i + Math.min(1, Math.max(0, e / t)) * s;
  return Math.min(n - o, Math.max(0, l - o / 2));
}
function No(e, t) {
  const n = Number(e);
  return t > 0 && Number.isFinite(n) ? Math.min(1, Math.max(0, n / t)) * 100 : 0;
}
function Ll(e, t, n = 10) {
  const o = No(e, t), i = o / 100;
  return {
    percent: o,
    labelOffsetRem: Math.max(0, Number(n) || 0) * (1 - i)
  };
}
function Oi(e, t = !1) {
  return {
    left: t ? `calc(${e.labelOffsetRem}rem + ${e.percent}%)` : `${e.percent}%`,
    transform: "translateX(-50%)"
  };
}
function jl(e, t = Ia) {
  return {
    width: `${e * 100}%`,
    minWidth: "100%",
    boxSizing: "border-box",
    paddingRight: `${Math.max(0, Number(t) || 0)}px`
  };
}
function $a(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(0.7, Math.max(0.25, t)) : Mt.timelineRatio;
}
function Io(e, t) {
  const n = Number(e) - Number(t);
  return Math.min(560, Math.max(240, Number.isFinite(n) ? n : 560));
}
function Sn(e, t = 560) {
  return typeof e != "number" || !Number.isFinite(e) ? Mt.detailWidth : Math.min(Io(t, 0), Math.max(240, e));
}
function _r(e, t = 400) {
  return typeof e != "number" || !Number.isFinite(e) ? Mt.swimlaneTitleWidth : Math.min(Math.max(160, t), Math.max(160, e));
}
function Fl(e) {
  return e > 0 ? Math.min(400, Math.max(160, e - 320)) : 400;
}
function Ko(e) {
  const t = Math.max(1, Number(e) - 12);
  if (t < 480) return { minimum: Mt.timelineRatio, maximum: Mt.timelineRatio };
  const n = Math.max(0.25, 224 / t), o = Math.min(0.7, 1 - 256 / t);
  return { minimum: n, maximum: Math.max(n, o) };
}
function Uo(e, t) {
  const n = $a(e);
  if (!(t > 0)) return n;
  const o = Ko(t);
  return Math.min(o.maximum, Math.max(o.minimum, n));
}
function Gl(e) {
  if (!e) return { ...Mt };
  try {
    const t = JSON.parse(e), n = t == null ? void 0 : t.timelineRatio;
    return {
      timelineRatio: typeof n == "number" && Number.isFinite(n) ? $a(n) : Mt.timelineRatio,
      markerRailOpen: typeof (t == null ? void 0 : t.markerRailOpen) == "boolean" ? t.markerRailOpen : !0,
      detailWidth: Sn(t == null ? void 0 : t.detailWidth),
      markerRailWidth: Sn(t == null ? void 0 : t.markerRailWidth),
      swimlaneTitleWidth: _r(t == null ? void 0 : t.swimlaneTitleWidth)
    };
  } catch {
    return { ...Mt };
  }
}
function Bl(e, t, n) {
  return n > 0 ? Uo((t + n - e) / n, n) : Mt.timelineRatio;
}
function Ym(e, t, n, o, i = 2) {
  const a = Math.max(0, Number(i) || 0);
  return e < n + a ? e - n - a : t > o - a ? t - o + a : 0;
}
function _l(e, t, n, o = null) {
  var d;
  const i = [...e].sort((c, u) => c.startSec - u.startSec || c.id - u.id), a = i.findIndex((c) => c.id === o), s = Number((d = i[a]) == null ? void 0 : d.startSec), l = Number(t);
  return a >= 0 && Number.isFinite(s) && Number.isFinite(l) && Math.abs(s - l) <= br ? i[a + (n < 0 ? -1 : 1)] ?? null : n < 0 ? i.findLast((c) => c.startSec < l) ?? null : i.find((c) => c.startSec > l) ?? null;
}
function Lr(e, t, n, o) {
  return e === t && n === o;
}
function Kl({ beginRequest: e, fetchDetail: t, isCurrent: n, isSameVideo: o }) {
  let i = null, a = null;
  return function({ onLoaded: l, onError: d, prepare: c = null }) {
    const u = e(), m = (async () => {
      try {
        const f = await t(u);
        if (n(u)) {
          const h = c ? c(f, u) : f;
          return l(h), h;
        }
      } catch (f) {
        if (n(u))
          return d(f), null;
      }
      return o(u) && i !== m && a.videoId === u.videoId ? i : null;
    })();
    return i = m, a = u, m;
  };
}
const jn = "__segment-studio-cleared-selection__";
function Ul(e) {
  return e === "true";
}
function zl(e) {
  return e !== "false";
}
function Ta() {
  try {
    return zl(window.localStorage.getItem(Na));
  } catch {
    return !0;
  }
}
function Ra(e) {
  try {
    window.localStorage.setItem(Na, String(!!e));
  } catch {
  }
}
function Zr(e) {
  return !e.published && e.reviewState === "approved" && !e.isDerived;
}
function Hl(e, t) {
  return t ? e.filter((n) => !n.isDerived) : e;
}
function Ft(e = {}) {
  const t = Rt.filter((u) => Array.isArray(e.reviewStates) ? e.reviewStates.includes(u) : !0), n = Number(e.performerId), o = Number(e.tagId), i = Number(e.segmentGroupId), a = e.segmentGroupId === "ungrouped" ? "ungrouped" : i > 0 ? i : null, s = String(e.sourceKey || "").trim() || null, l = (u, m) => {
    const f = Number(u);
    return Number.isFinite(f) ? Math.min(1, Math.max(0, f)) : m;
  }, d = l(e.confidenceMin, 0), c = l(e.confidenceMax, 1);
  return {
    reviewStates: t,
    performerId: n > 0 ? n : null,
    tagId: o > 0 ? o : null,
    segmentGroupId: a,
    sourceKey: s,
    confidenceMin: Math.min(d, c),
    confidenceMax: Math.max(d, c),
    includeUnscored: e.includeUnscored !== !1
  };
}
function ho(e, t, n, o = !1, i = []) {
  var c, u;
  const a = Ft(n), s = a.performerId == null ? null : new Set((t || []).filter((m) => Number(m.performerId) === a.performerId).map((m) => m.segmentId)), l = new Set((i || []).flatMap((m) => m.tags || []).map((m) => Number(m.tagId))), d = a.segmentGroupId == null || a.segmentGroupId === "ungrouped" ? null : new Set(((u = (c = (i || []).find((m) => Number(m.id) === a.segmentGroupId)) == null ? void 0 : c.tags) == null ? void 0 : u.map((m) => Number(m.tagId))) || []);
  return Hl(e || [], o).filter((m) => {
    if (m.reviewState != null && !a.reviewStates.includes(m.reviewState) || s && !s.has(m.id) || a.tagId != null && Number(m.tagId) !== a.tagId || d && !d.has(Number(m.tagId)) || a.segmentGroupId === "ungrouped" && l.has(Number(m.tagId)) || a.sourceKey != null && m.sourceKey !== a.sourceKey) return !1;
    const f = Number(m.confidence);
    return m.confidence == null || !Number.isFinite(f) ? a.includeUnscored : f >= a.confidenceMin && f <= a.confidenceMax;
  });
}
function Ea(e, t, n, o = !1, i = []) {
  var l;
  const a = Ft(n);
  if (!e) return { filters: a, hideDerivedSegments: o };
  if (a.reviewStates.includes(e.reviewState) || (a.reviewStates = Ft({
    ...a,
    reviewStates: [...a.reviewStates, e.reviewState]
  }).reviewStates), a.performerId != null && !(t || []).some((d) => d.segmentId === e.id && Number(d.performerId) === a.performerId) && (a.performerId = null), a.tagId != null && Number(e.tagId) !== a.tagId && (a.tagId = null), a.segmentGroupId != null) {
    const d = new Set((i || []).flatMap((c) => c.tags || []).map((c) => Number(c.tagId)));
    if (a.segmentGroupId === "ungrouped")
      d.has(Number(e.tagId)) && (a.segmentGroupId = null);
    else {
      const c = (i || []).find((u) => Number(u.id) === a.segmentGroupId);
      (l = c == null ? void 0 : c.tags) != null && l.some((u) => Number(u.tagId) === Number(e.tagId)) || (a.segmentGroupId = null);
    }
  }
  a.sourceKey != null && e.sourceKey !== a.sourceKey && (a.sourceKey = null);
  const s = Number(e.confidence);
  return e.confidence != null && Number.isFinite(s) && (a.confidenceMin = Math.min(a.confidenceMin, Math.floor(s * 100) / 100), a.confidenceMax = Math.max(a.confidenceMax, Math.ceil(s * 100) / 100)), (e.confidence == null || !Number.isFinite(s)) && (a.includeUnscored = !0), {
    filters: Ft(a),
    hideDerivedSegments: o && !e.isDerived
  };
}
function ql(e, t = !1) {
  const n = Ft(e);
  return +(n.reviewStates.length !== Rt.length) + +(n.performerId != null) + +(n.tagId != null) + +(n.segmentGroupId != null) + +(n.sourceKey != null) + +(n.confidenceMin > 0 || n.confidenceMax < 1) + +!n.includeUnscored + Number(t);
}
function Wl(e, t, n) {
  const o = Number(e), i = Number(t), a = Number(n);
  return !Number.isFinite(o) || !Number.isFinite(i) || !(a > 0) ? 0 : Math.round(Math.min(1, Math.max(0, (o - i) / a)) * 100) / 100;
}
function Vl(e, t, n, o) {
  const i = Math.round(Math.min(1, Math.max(0, Number(o))) * 100) / 100;
  if (n === "minimum") {
    const s = Math.min(i, t);
    return {
      minimum: s,
      maximum: t,
      coincidentTop: s === t ? "maximum" : "minimum"
    };
  }
  const a = Math.max(i, e);
  return {
    minimum: e,
    maximum: a,
    coincidentTop: a === e ? "minimum" : "maximum"
  };
}
function Jl(e, t, n = null, o = {}) {
  if (t === jn) return null;
  const i = t ?? n, a = (e || []).flatMap((s) => (s.markers || []).map((l) => l.segment)).find((s) => s.id === i);
  if (a) return a;
  if (o.reference) {
    const s = o.visibleLanes ?? e, l = s.flatMap((u) => (u.markers || []).map((m) => m.segment)), d = l.find((u) => u.id === o.reference.id);
    if (d) return d;
    const c = Yl(
      e,
      s,
      l,
      o.reference,
      o.referenceLanes
    );
    return Ur(c.lanes, o.reference, { removedIds: c.removedIds });
  }
  return Ca(e);
}
function Yl(e, t, n, o, i) {
  const a = { lanes: t, removedIds: [] };
  if (!i || (e || []).some((m) => m.key === o.laneKey)) return a;
  const s = new Map(i.map((m, f) => [m.key, f])), l = s.get(o.laneKey);
  if (l == null) return a;
  const d = new Set(n.map((m) => m.id)), c = (i[l].markers || []).filter(({ segment: m }) => m && !d.has(m.id)), u = t.reduce((m, f, h) => (s.get(f.key) ?? 1 / 0) < l ? h + 1 : m, 0);
  return {
    lanes: [
      ...t.slice(0, u),
      { key: o.laneKey, markers: c },
      ...t.slice(u)
    ],
    removedIds: c.map(({ segment: m }) => m.id)
  };
}
function Aa(e, t, n, o = !1) {
  const i = [...new Set((e || []).filter((s) => s != null))];
  if (!o) return { selectedSegmentIds: [n], activeSegmentId: n };
  if (!i.includes(n))
    return { selectedSegmentIds: [...i, n], activeSegmentId: n };
  const a = i.filter((s) => s !== n);
  return a.length === 0 ? { selectedSegmentIds: i, activeSegmentId: t } : {
    selectedSegmentIds: a,
    activeSegmentId: n === t ? a.at(-1) ?? null : t
  };
}
function Ql(e, t, n) {
  const o = [...new Set((e || []).filter((s) => s != null))], i = [...new Set((n || []).filter((s) => s != null))];
  if (i.length === 0)
    return { selectedSegmentIds: o, activeSegmentId: t };
  const a = new Set(i);
  if (i.every((s) => o.includes(s))) {
    const s = o.filter((l) => !a.has(l));
    return s.length === 0 ? { selectedSegmentIds: o, activeSegmentId: t } : {
      selectedSegmentIds: s,
      activeSegmentId: a.has(t) ? s.at(-1) : t
    };
  }
  return {
    selectedSegmentIds: [.../* @__PURE__ */ new Set([...o, ...i])],
    activeSegmentId: i[0]
  };
}
function Xl(e, t, n, o, i = !1) {
  const a = [...new Set((o || []).filter((c) => c != null))], s = a.indexOf(t), l = a.indexOf(n);
  if (s < 0 || l < 0)
    return Aa(e, t, n, i);
  const d = a.slice(Math.min(s, l), Math.max(s, l) + 1);
  return {
    selectedSegmentIds: i ? [.../* @__PURE__ */ new Set([...e || [], ...d])] : d,
    activeSegmentId: n
  };
}
function Zl(e, t, n = null, o = !1) {
  const i = (e == null ? void 0 : e.selectedSegmentIds) || [], a = (e == null ? void 0 : e.activeSegmentId) ?? null, s = (e == null ? void 0 : e.anchorSegmentId) ?? a, l = (e == null ? void 0 : e.rangeBaseSegmentIds) || [];
  if (n) {
    const u = [...new Set(n)];
    if (!u.includes(s) || !u.includes(t))
      return {
        selectedSegmentIds: [t],
        activeSegmentId: t,
        anchorSegmentId: t,
        rangeBaseSegmentIds: []
      };
    const m = o ? [.../* @__PURE__ */ new Set([...l, ...i])] : l;
    return {
      ...Xl(m, s, t, u, !0),
      anchorSegmentId: s,
      rangeBaseSegmentIds: m
    };
  }
  const d = Aa(i, a, t, o);
  if (!o)
    return {
      ...d,
      anchorSegmentId: t,
      rangeBaseSegmentIds: []
    };
  const c = d.selectedSegmentIds.includes(t) ? t : d.activeSegmentId;
  return {
    ...d,
    anchorSegmentId: c,
    rangeBaseSegmentIds: d.selectedSegmentIds.filter((u) => u !== c)
  };
}
function ed(e, t, n) {
  const o = [...new Set((t || []).filter((s) => s != null))], i = new Set(o), a = [...new Set((e || []).filter((s) => i.has(s)))];
  return n != null && i.has(n) && !a.includes(n) && a.push(n), a.length === 0 && (e || []).length > 0 && o.length > 0 && a.push(o[0]), a;
}
function td(e) {
  return [...new Set((e || []).map((t) => t.id).filter((t) => t != null))];
}
function cn(e, t) {
  const n = Number(e == null ? void 0 : e.startSec) || 0, o = Math.max(n, Number((e == null ? void 0 : e.endSec) ?? n) || n), i = Number(t == null ? void 0 : t.startSec) || 0, a = Math.max(i, Number((t == null ? void 0 : t.endSec) ?? i) || i);
  return a < n ? n - a : i > o ? i - o : 0;
}
function Pi(e, t, n, o = () => !0) {
  const i = t.anchor ?? t;
  return (e || []).map((a) => a.segment).filter((a) => a && !n.has(a.id) && o(a)).sort((a, s) => cn(t, a) - cn(t, s) || cn(i, a) - cn(i, s) || Math.abs(Number(a.startSec) - Number(i.startSec)) - Math.abs(Number(s.startSec) - Number(i.startSec)) || Number(a.startSec) - Number(s.startSec) || Number(a.id) - Number(s.id))[0] ?? null;
}
function Co(e, t) {
  return ((e == null ? void 0 : e.markers) || []).map((n) => n.segment).filter((n) => n && !t.has(n.id));
}
function vo(e) {
  return e.reviewState === "unreviewed";
}
function Li(e, t) {
  const n = Number(e.startSec) || 0;
  return n !== t.startSec ? n > t.startSec : Number(e.id) > Number(t.id);
}
function ji(e, t, n, o, i) {
  var s;
  return t < 0 ? Pi(e.flatMap((l) => l.markers || []), n, o, i) : ((s = e.map((l, d) => ({ index: d, found: Pi(l.markers, n, o, i) })).filter(({ found: l }) => l).sort((l, d) => Math.abs(l.index - t) - Math.abs(d.index - t) || cn(n, l.found) - cn(n, d.found) || cn(n.anchor ?? n, l.found) - cn(n.anchor ?? n, d.found) || +(l.index < t) - +(d.index < t) || l.index - d.index)[0]) == null ? void 0 : s.found) ?? null;
}
function nd(e, t, n) {
  if (Co(e, n).length > 0) return t;
  const o = ((e == null ? void 0 : e.markers) || []).map((s) => s.segment).filter((s) => s && n.has(s.id));
  if (o.length <= 1) return t;
  const i = Math.min(t.startSec, ...o.map((s) => Number(s.startSec) || 0)), a = Math.max(t.endSec, ...o.map((s) => Number(s.endSec ?? s.startSec) || 0));
  return { ...t, startSec: i, endSec: a, anchor: t };
}
function Kr(e, t) {
  var a;
  const n = (e || []).find((s) => (s.markers || []).some(({ segment: l }) => l.id === t)), o = (a = n == null ? void 0 : n.markers.find((s) => s.segment.id === t)) == null ? void 0 : a.segment;
  if (!o) return null;
  const i = Number(o.startSec) || 0;
  return {
    laneKey: n.key,
    id: o.id,
    startSec: i,
    endSec: Number(o.endSec ?? i) || i
  };
}
function Ur(e, t, n = {}) {
  const o = e || [];
  if (o.length === 0) return null;
  const i = new Set(n.removedIds || []);
  if (t == null) {
    const l = { markers: o.flatMap((c) => c.markers || []) }, d = Co(l, i);
    return d.find(vo) ?? d[0] ?? null;
  }
  i.add(t.id);
  const a = o.findIndex((l) => l.key === t.laneKey);
  if (a >= 0) {
    const l = Co(o[a], i).filter(vo), d = l.find((u) => Li(u, t));
    if (d) return d;
    const c = l.filter((u) => !Li(u, t)).at(-1);
    if (c) return c;
  }
  const s = nd(o[a], t, i);
  return ji(o, a, s, i, vo) ?? ji(o, a, s, i, () => !0);
}
function rd(e, t) {
  const n = Math.max(0, Number(e) || 0), o = Math.min(9, Math.max(0, Math.trunc(Number(t) || 0)));
  return n * o / 10;
}
function Fi(e, t) {
  const n = new Map((e || []).map((o) => [o.id, o]));
  return [...new Set(t || [])].map((o) => n.get(o)).filter(Boolean);
}
function od() {
  try {
    return Ul(window.localStorage.getItem(wa));
  } catch {
    return !1;
  }
}
function id(e) {
  try {
    window.localStorage.setItem(wa, String(!!e));
  } catch {
  }
}
const Sr = [
  { id: "video.playPause", category: "Playback", bindings: [{ key: " " }, { key: "k" }], description: "Play or pause" },
  { id: "video.seekSmallBackward", category: "Playback", bindings: [{ key: "j" }], description: "Seek backward by the small interval" },
  { id: "video.seekSmallForward", category: "Playback", bindings: [{ key: "l" }], description: "Seek forward by the small interval" },
  { id: "video.seekMediumBackward", category: "Playback", bindings: [], description: "Seek backward by the medium interval" },
  { id: "video.seekMediumForward", category: "Playback", bindings: [], description: "Seek forward by the medium interval" },
  { id: "video.seekLongBackward", category: "Playback", bindings: [{ key: "j", ctrl: !0, shift: !0 }], description: "Seek backward by the long interval" },
  { id: "video.seekLongForward", category: "Playback", bindings: [{ key: "l", ctrl: !0, shift: !0 }], description: "Seek forward by the long interval" },
  { id: "video.playSelected", category: "Playback", bindings: [{ key: "Enter" }], description: "Play from the selected segment" },
  { id: "video.playPreviousSegment", category: "Playback", bindings: [{ key: "j", shift: !0 }], description: "Select and play the previous segment in this swimlane" },
  { id: "video.playNextSegment", category: "Playback", bindings: [{ key: "l", shift: !0 }], description: "Select and play the next segment in this swimlane" },
  ...Array.from({ length: 9 }, (e, t) => {
    const n = t + 1;
    return {
      id: `video.seekPercent${n * 10}`,
      category: "Playback",
      bindings: [{ key: String(n) }],
      description: `Seek to ${n * 10}% of the video`
    };
  }),
  { id: "video.jumpToSegmentStart", category: "Playback", bindings: [{ key: "i" }], description: "Jump to the selected segment start" },
  { id: "video.jumpToVideoStart", category: "Playback", bindings: [{ key: "i", shift: !0 }], description: "Jump to the video start" },
  { id: "video.jumpToSegmentEnd", category: "Playback", bindings: [{ key: "o" }], description: "Jump to the selected segment end" },
  { id: "video.jumpToVideoEnd", category: "Playback", bindings: [{ key: "o", shift: !0 }], description: "Jump to the video end" },
  { id: "video.frameSmallBackward", category: "Playback", bindings: [{ key: "," }], description: "Step backward by the small frame count" },
  { id: "video.frameSmallForward", category: "Playback", bindings: [{ key: "." }], description: "Step forward by the small frame count" },
  { id: "video.frameMediumBackward", category: "Playback", bindings: [{ key: ",", code: "Comma", shift: !0, label: "Shift+," }, { key: ";" }], description: "Step backward by the medium frame count" },
  { id: "video.frameMediumForward", category: "Playback", bindings: [{ key: ".", code: "Period", shift: !0, label: "Shift+." }, { key: ":" }], description: "Step forward by the medium frame count" },
  { id: "video.frameLongBackward", category: "Playback", bindings: [{ key: ",", ctrl: !0, label: "Ctrl+," }], description: "Step backward by the long frame count" },
  { id: "video.frameLongForward", category: "Playback", bindings: [{ key: ".", ctrl: !0, label: "Ctrl+." }], description: "Step forward by the long frame count" },
  { id: "navigation.swimlaneUp", category: "Selection", bindings: [{ key: "ArrowUp" }], description: "Select nearest segment in the swimlane above" },
  { id: "navigation.swimlaneDown", category: "Selection", bindings: [{ key: "ArrowDown" }], description: "Select nearest segment in the swimlane below" },
  { id: "navigation.segmentGroupUp", category: "Selection", bindings: [{ key: "ArrowUp", shift: !0 }], description: "Select the swimlane group above" },
  { id: "navigation.segmentGroupDown", category: "Selection", bindings: [{ key: "ArrowDown", shift: !0 }], description: "Select the swimlane group below" },
  { id: "navigation.swimlaneLeft", category: "Selection", bindings: [{ key: "ArrowLeft" }], description: "Select previous segment in this swimlane" },
  { id: "navigation.swimlaneRight", category: "Selection", bindings: [{ key: "ArrowRight" }], description: "Select next segment in this swimlane" },
  { id: "navigation.extendSwimlaneLeft", category: "Selection", bindings: [{ key: "ArrowLeft", shift: !0 }], description: "Extend selection to the previous segment in this swimlane" },
  { id: "navigation.extendSwimlaneRight", category: "Selection", bindings: [{ key: "ArrowRight", shift: !0 }], description: "Extend selection to the next segment in this swimlane" },
  { id: "navigation.previousAtPlayhead", category: "Selection", bindings: [{ key: "[" }], description: "Select previous segment at the playhead" },
  { id: "navigation.nextAtPlayhead", category: "Selection", bindings: [{ key: "]" }], description: "Select next segment at the playhead" },
  { id: "navigation.nearestInCurrentSwimlane", category: "Selection", bindings: [{ key: "p" }], description: "Select the segment nearest the playhead in this swimlane" },
  { id: "navigation.previousUnreviewedInSwimlane", category: "Selection", bindings: [{ key: "n" }], description: "Select previous unreviewed segment in this swimlane", reviewOnly: !0 },
  { id: "navigation.previousUnreviewedGlobal", category: "Selection", bindings: [{ key: "n", shift: !0 }], description: "Select previous unreviewed segment across swimlanes", reviewOnly: !0 },
  { id: "navigation.nextUnreviewedInSwimlane", category: "Selection", bindings: [{ key: "m" }], description: "Select next unreviewed segment in this swimlane", reviewOnly: !0 },
  { id: "navigation.nextUnreviewedGlobal", category: "Selection", bindings: [{ key: "m", shift: !0 }], description: "Select next unreviewed segment across swimlanes", reviewOnly: !0 },
  { id: "navigation.nextTouchingPlayhead", category: "Selection", bindings: [{ key: "Tab" }], description: "Select next segment near the playhead" },
  { id: "navigation.previousTouchingPlayhead", category: "Selection", bindings: [{ key: "Tab", shift: !0 }], description: "Select previous segment near the playhead" },
  { id: "navigation.quickSearch", category: "Selection", bindings: [{ key: "f" }], description: "Quick-search visible segments" },
  { id: "navigation.previousShot", category: "Shots", bindings: [{ key: "y" }], description: "Jump to previous shot", reviewOnly: !0 },
  { id: "navigation.nextShot", category: "Shots", bindings: [{ key: "u" }], description: "Jump to next shot", reviewOnly: !0 },
  { id: "shot.split", category: "Shots", bindings: [{ key: "a", shift: !0 }, { key: "v" }], description: "Add or split a shot boundary at the playhead", reviewOnly: !0 },
  { id: "shot.merge", category: "Shots", bindings: [{ key: "v", shift: !0 }], description: "Remove the shot boundary at the playhead and merge adjacent shots", reviewOnly: !0 },
  { id: "markerGroup.toggleCollapse", category: "Segment groups", bindings: [{ key: "b" }], description: "Collapse or expand the selected segment group" },
  { id: "markerGroup.toggleAll", category: "Segment groups", bindings: [{ key: "b", shift: !0 }], description: "Collapse or expand all segment groups" },
  { id: "marker.create", category: "Editing", bindings: [{ key: "a" }], description: "Create segment at the playhead" },
  { id: "marker.duplicate", category: "Editing", bindings: [{ key: "d" }], description: "Duplicate selected segment in place" },
  { id: "marker.duplicateAtPlayhead", category: "Editing", bindings: [{ key: "d", shift: !0 }], description: "Duplicate selected segment at the playhead" },
  { id: "marker.split", category: "Editing", bindings: [{ key: "s" }], description: "Split selected segment at the playhead" },
  { id: "marker.editTag", category: "Editing", bindings: [{ key: "q" }], description: "Edit the selected segment tag" },
  { id: "marker.setStart", category: "Editing", bindings: [{ key: "w" }], description: "Set selected segment start to the playhead" },
  { id: "marker.setEnd", category: "Editing", bindings: [{ key: "e" }], description: "Set selected segment end to the playhead" },
  { id: "marker.copyTiming", category: "Editing", bindings: [{ key: "t" }], description: "Copy selected segment timing" },
  { id: "marker.pasteTiming", category: "Editing", bindings: [{ key: "t", shift: !0 }], description: "Paste copied timing onto the selected segment" },
  { id: "marker.mergeSelection", category: "Editing", bindings: [{ key: "r" }], description: "Merge selected segments in one swimlane" },
  { id: "marker.moveToBin", category: "Editing", bindings: [{ key: "x" }], description: "Move selected segments to the recycling bin", basicOnly: !0 },
  { id: "system.emptyBin", category: "Editing", bindings: [{ key: "x", shift: !0 }], description: "Empty the recycling bin", basicOnly: !0 },
  { id: "marker.toggleIncorrectExample", category: "AI feedback", bindings: [{ key: "c" }], description: "Collect selected eligible AI segments as incorrect examples" },
  { id: "marker.openIncorrectExamples", category: "AI feedback", bindings: [{ key: "c", shift: !0 }], description: "Manage incorrect examples and download an AI Feedback ZIP" },
  { id: "marker.assignSlots", category: "Editing", bindings: [{ key: "g" }], description: "Assign performers to segment slots", reviewOnly: !0 },
  { id: "navigation.centerPlayhead", category: "Timeline", bindings: [{ key: "h" }], description: "Center timeline on playhead" },
  { id: "navigation.zoomIn", category: "Timeline", bindings: [{ key: "+" }, { key: "=" }], description: "Zoom in" },
  { id: "navigation.zoomOut", category: "Timeline", bindings: [{ key: "-" }, { key: "_" }], description: "Zoom out" },
  { id: "navigation.resetZoom", category: "Timeline", bindings: [{ key: "0" }], description: "Fit timeline" },
  { id: "layout.growSwimlanes", category: "Timeline", bindings: [{ key: "ArrowUp", platform: !0 }], description: "Give swimlanes more height" },
  { id: "layout.shrinkSwimlanes", category: "Timeline", bindings: [{ key: "ArrowDown", platform: !0 }], description: "Give swimlanes less height" },
  { id: "marker.confirm", category: "Review", bindings: [{ key: "z" }], description: "Approve or unapprove segment", reviewOnly: !0 },
  { id: "system.publishApproved", category: "Review", bindings: [{ key: "z", shift: !0 }], description: "Preview approved draft publishing", reviewOnly: !0 },
  { id: "marker.reject", category: "Review", bindings: [{ key: "x" }], description: "Reject or unreject segment", reviewOnly: !0 },
  { id: "system.deleteRejected", category: "Review", bindings: [{ key: "x", shift: !0 }], description: "Delete all rejected segments", reviewOnly: !0 }
], ad = /* @__PURE__ */ new Set([
  "video.playSelected",
  "video.jumpToSegmentStart",
  "video.jumpToSegmentEnd",
  "marker.duplicate",
  "marker.duplicateAtPlayhead",
  "marker.split",
  "marker.setStart",
  "marker.setEnd",
  "marker.copyTiming",
  "marker.pasteTiming"
]);
function sd(e) {
  return ad.has(e);
}
function Ma(e) {
  if (!e || typeof e != "object" || typeof e.key != "string") return null;
  const t = e.key === " " ? " " : e.key.trim(), n = typeof e.code == "string" ? e.code.trim() : "", o = ["Comma", "Period"].includes(n) ? n : "";
  return !t || t.length > 32 || ["Control", "Shift", "Alt", "Meta"].includes(t) ? null : {
    key: t,
    ...o && o.length <= 32 ? { code: o } : {},
    ...e.ctrl ? { ctrl: !0 } : {},
    ...e.alt ? { alt: !0 } : {},
    ...e.shift ? { shift: !0 } : {},
    ...e.meta ? { meta: !0 } : {},
    ...e.platform ? { platform: !0 } : {}
  };
}
function ld(e) {
  try {
    const t = typeof e == "string" ? JSON.parse(e || "{}") : e;
    if (!t || typeof t != "object" || Array.isArray(t)) return {};
    const n = new Set(Sr.map((o) => o.id));
    return Object.fromEntries(Object.entries(t).filter(([o, i]) => n.has(o) && Array.isArray(i)).map(([o, i]) => [o, i.slice(0, 4).map(Ma).filter(Boolean)]));
  } catch {
    return {};
  }
}
function dd(e = {}) {
  const t = ld(e);
  return Sr.map((n) => ({
    ...n,
    bindings: Object.hasOwn(t, n.id) ? t[n.id] : n.bindings
  }));
}
function Gi(e, t = 2) {
  const o = [...new Set(e.map((s) => s.category))].map((s, l) => ({
    category: s,
    index: l,
    shortcuts: e.filter((d) => d.category === s)
  })), i = Math.max(1, Math.min(o.length || 1, Math.floor(t) || 1)), a = Array.from({ length: i }, () => ({ groups: [], weight: 0 }));
  return [...o].sort((s, l) => l.shortcuts.length - s.shortcuts.length || s.index - l.index).forEach((s) => {
    const l = a.reduce((d, c) => c.weight < d.weight ? c : d);
    l.groups.push(s), l.weight += s.shortcuts.length + 2;
  }), a.map((s) => s.groups.sort((l, d) => l.index - d.index));
}
function Qm(e) {
  const t = String(e.key || "");
  return !t || ["Control", "Shift", "Alt", "Meta", "Escape"].includes(t) ? null : Ma({
    key: t,
    code: e.code,
    ctrl: e.ctrlKey,
    alt: e.altKey,
    shift: e.shiftKey,
    meta: e.metaKey
  });
}
function Xm(e) {
  return e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey;
}
function $o(e, t) {
  const n = String(e.key || "").toLowerCase(), o = t.key.toLowerCase(), i = t.code && String(e.code || "").toLowerCase() === t.code.toLowerCase();
  if (n !== o && !i) return !1;
  const a = "+_?:<>".includes(t.key);
  return (t.platform ? !!e.ctrlKey != !!e.metaKey : !!e.ctrlKey == !!t.ctrl && !!e.metaKey == !!t.meta) && !!e.altKey == !!t.alt && (a && !t.shift ? !0 : !!e.shiftKey == !!t.shift);
}
function Bi(e, t) {
  const n = {
    comma: [",", "<"],
    period: [".", ">"]
  }[String(e || "").toLowerCase()];
  return !!(n != null && n.includes(String(t || "").toLowerCase()));
}
function Zm(e, t) {
  if (!e || !t) return !1;
  const n = String(e.key).toLowerCase() === String(t.key).toLowerCase(), o = e.code && t.code && String(e.code).toLowerCase() === String(t.code).toLowerCase(), i = Bi(e.code, t.key), a = Bi(t.code, e.key);
  if (!n && !o && !i && !a) return !1;
  const s = i ? t.key : e.key, l = i ? e.code : a ? t.code : o ? e.code : e.code || t.code;
  for (const d of [!1, !0])
    for (const c of [!1, !0])
      for (const u of [!1, !0])
        for (const m of [!1, !0]) {
          const f = {
            key: s,
            code: l,
            ctrlKey: d,
            metaKey: c,
            altKey: u,
            shiftKey: m
          };
          if ($o(f, e) && $o(f, t)) return !0;
        }
  return !1;
}
function _n(e, t = !1) {
  return (!e.reviewOnly || t) && (!e.basicOnly || !t);
}
function eg(e, t) {
  return [!1, !0].some((n) => _n(e, n) && _n(t, n));
}
function cd(e, t = !1, n = {}) {
  return dd(n).find((o) => _n(o, t) && o.bindings.some((i) => $o(e, i))) || null;
}
function Da(e) {
  return e.label ? e.label : [
    e.platform ? "Ctrl/Cmd" : e.ctrl ? "Ctrl" : null,
    e.alt ? "Alt" : null,
    e.shift ? "Shift" : null,
    e.meta ? "Meta" : null,
    e.key === " " ? "Space" : e.key
  ].filter(Boolean).join("+");
}
function ud(e, t = !1) {
  return t ? "Press keys…" : e.bindings.length ? e.bindings.map(Da).join(" / ") : "Unassigned";
}
function tg(e, t) {
  const n = String(t || "").trim().toLowerCase();
  return n ? e.filter((o) => [o.description, o.category, ud(o)].some((i) => String(i || "").toLowerCase().includes(n))) : e;
}
function ng(e) {
  return e === "review" ? "review" : "editor";
}
function ut(e, { itemId: t = null, nativeSegmentId: n = null } = {}) {
  if (t != null) {
    const o = (e || []).find((i) => i.itemId === t);
    if (o) return o;
  }
  return n == null ? null : (e || []).find((o) => o.nativeSegmentId === n) || null;
}
function _i(e, t) {
  return (e || []).length > 0 && e.every((n) => n.reviewState === t) ? "unreviewed" : t;
}
function md(e, t, n) {
  const o = t.map(({ id: a, itemId: s, nativeSegmentId: l }) => ({
    id: a,
    itemId: s,
    nativeSegmentId: l
  })), i = o.find((a) => a.id === (n == null ? void 0 : n.id)) || o[0] || null;
  return { requestedState: e, identities: o, activeIdentity: i };
}
function gd(e, t) {
  var o;
  if (!((o = e == null ? void 0 : e.identities) != null && o.length)) return null;
  const n = e.identities.map((i) => ut(t, i)).filter(Boolean);
  return n.length === 0 ? null : {
    requestedState: e.requestedState,
    selectedSegments: n,
    selectedSegment: ut(t, e.activeIdentity) || n[0]
  };
}
function fd(e, t) {
  return (e == null ? void 0 : e.itemId) != null && (t == null ? void 0 : t.itemId) != null ? e.itemId === t.itemId : (e == null ? void 0 : e.nativeSegmentId) != null && (t == null ? void 0 : t.nativeSegmentId) != null ? e.nativeSegmentId === t.nativeSegmentId : (e == null ? void 0 : e.id) != null && (t == null ? void 0 : t.id) != null && e.id === t.id;
}
function rg(e, t) {
  return (e || []).filter((n) => !n.identities.some((o) => (t || []).some((i) => fd(o, i))));
}
function Ki(e, t) {
  var o;
  if (e) {
    const i = (t == null ? void 0 : t.nativeSegmentId) ?? (t == null ? void 0 : t.id) ?? null;
    if (i == null) throw new Error("Duplicate response did not include a stable native identity.");
    return { nativeSegmentId: i };
  }
  const n = ((o = t == null ? void 0 : t.createdDraft) == null ? void 0 : o.itemId) ?? null;
  if (n == null) throw new Error("Duplicate response did not include a stable item identity.");
  return { itemId: n };
}
function pd(e, t, n, o) {
  const i = n ? o : "in-place";
  return t != null && t.published ? `duplicate-native:${e}:${t.nativeSegmentId ?? t.id}:${t.updatedAt}:${i}` : `duplicate-draft:${e}:${t == null ? void 0 : t.itemId}:${t == null ? void 0 : t.revision}:${i}`;
}
function yd(e, t, n = null) {
  const o = Number(n);
  if (n != null && Number.isInteger(o) && o > 0)
    return { kind: "create", tagId: o, openTagEditor: !1 };
  const i = Number(t == null ? void 0 : t.tagId);
  return Number.isInteger(i) && i > 0 ? { kind: "create", tagId: i, openTagEditor: !0 } : (e || []).length === 0 ? { kind: "choose-tag" } : { kind: "invalid-selection" };
}
function bd(e, t, n) {
  return e != null && (n == null || t !== n);
}
function hd(e, t, n, o = null) {
  if (n === t.tagId) return null;
  const i = (e == null ? void 0 : e.segmentId) === t.id ? e : null;
  return {
    segmentId: t.id,
    tagId: n,
    tagName: o || ((i == null ? void 0 : i.tagId) === n ? i.tagName : null)
  };
}
function vd({ tagEditing: e, selectedSegmentIds: t, activeSegmentId: n }, o) {
  return !(e && n === o && (t == null ? void 0 : t.length) === 1 && t[0] === o);
}
function To(e, t) {
  return e === t;
}
function Sd(e, t, n) {
  const o = (e || []).find((i) => i.id === t);
  return (o == null ? void 0 : o.itemId) == null ? null : (n || []).find((i) => i.itemId === o.itemId) || null;
}
function xd(e, t, n) {
  const o = [...e || []].sort((i, a) => i.startSec - a.startSec || i.id - a.id);
  return n < 0 ? o.filter((i) => i.startSec < t - br).at(-1) || null : o.find((i) => i.startSec > t + br) || null;
}
function So(e) {
  return [...e || []].sort((t, n) => t.startSec - n.startSec || t.id - n.id).map((t) => `${t.id}:${t.revision}`).join(",");
}
function Ui(e) {
  const t = e && typeof e == "object" ? e : {};
  return {
    query: typeof t.query == "string" ? t.query : "",
    reviewState: Rt.includes(t.reviewState) ? t.reviewState : "all",
    sort: ["default", "time", "updated"].includes(t.sort) ? t.sort : "default",
    direction: t.direction === "desc" ? "desc" : "asc",
    page: Math.max(1, Number(t.page) || 1),
    perPage: Math.min(100, Math.max(1, Number(t.perPage) || 24))
  };
}
function og(e, t = null, n = !1) {
  const o = Ui(n ? {} : e);
  return t ? { ...o, videoId: t } : o;
}
function Ln(e, t, n, o) {
  const i = Number(e);
  return Number.isFinite(i) ? Math.min(o, Math.max(n, i)) : t;
}
function Oa(e) {
  try {
    const t = e ? JSON.parse(e) : {};
    return {
      smallSeekTime: Ln(t.smallSeekTime, 5, 0.1, 60),
      mediumSeekTime: Ln(t.mediumSeekTime, 10, 0.1, 120),
      longSeekTime: Ln(t.longSeekTime, 30, 1, 300),
      smallFrameStep: Math.round(Ln(t.smallFrameStep, 1, 1, 30)),
      mediumFrameStep: Math.round(Ln(t.mediumFrameStep, 10, 1, 120)),
      longFrameStep: Math.round(Ln(t.longFrameStep, 30, 1, 300))
    };
  } catch {
    return { ..._o };
  }
}
function kd(e, t = 30) {
  const n = Number(t);
  return Number(e) / (Number.isFinite(n) && n > 0 ? n : 30);
}
function Pa() {
  try {
    return Oa(window.localStorage.getItem(xa));
  } catch {
    return { ..._o };
  }
}
function zi(e) {
  const t = Oa(JSON.stringify(e));
  try {
    window.localStorage.setItem(xa, JSON.stringify(t));
  } catch {
  }
  return t;
}
const nn = Object.freeze({
  navigationVideos: "navigation.videos",
  navigationSegmentInventory: "navigation.segmentInventory",
  settingsGeneral: "settings.general",
  settingsShortcuts: "settings.shortcuts",
  settingsPerformerSlots: "settings.performerSlots",
  settingsDerivation: "settings.derivation",
  nativeSegmentsRead: "nativeSegments.read",
  nativeSegmentsCreate: "nativeSegments.create",
  nativeSegmentsDuplicate: "nativeSegments.duplicate",
  nativeSegmentsSplit: "nativeSegments.split",
  nativeSegmentsMerge: "nativeSegments.merge",
  nativeSegmentsEdit: "nativeSegments.edit",
  nativeSegmentsBulkRetag: "nativeSegments.bulkRetag",
  nativeSegmentsRemove: "nativeSegments.remove",
  ownedSegmentsRead: "ownedSegments.read",
  segmentReview: "segments.review",
  provenanceRead: "provenance.read",
  lineageManage: "lineage.manage",
  performerSlotsManage: "performerSlots.manage",
  analysisReview: "analysis.review",
  shotBoundariesManage: "shotBoundaries.manage",
  editorUndo: "editor.undo",
  editorFiltersNative: "editor.filters.native",
  editorFiltersWorkflow: "editor.filters.workflow",
  recyclingBinView: "recyclingBin.view",
  recyclingBinMove: "recyclingBin.move",
  recyclingBinRestore: "recyclingBin.restore",
  recyclingBinEmpty: "recyclingBin.empty",
  workflowDeletionManage: "workflowDeletion.manage",
  segmentGroupsManage: "segmentGroups.manage",
  feedbackManage: "feedback.manage"
});
function Ro(e) {
  return e === "full" || e === "review" ? "full" : "basic";
}
function La(e) {
  const t = (e == null ? void 0 : e.schemaVersion) === 1, n = (e == null ? void 0 : e.requestedMode) === "basic" || (e == null ? void 0 : e.requestedMode) === "full" || (e == null ? void 0 : e.requestedMode) === "editor" || (e == null ? void 0 : e.requestedMode) === "review", o = (e == null ? void 0 : e.effectiveMode) === "basic" || (e == null ? void 0 : e.effectiveMode) === "full" || (e == null ? void 0 : e.effectiveMode) === "editor" || (e == null ? void 0 : e.effectiveMode) === "review", i = t && n && o;
  return {
    schemaVersion: i ? 1 : 0,
    requestedMode: i ? Ro(e.requestedMode) : "basic",
    effectiveMode: i ? Ro(e.effectiveMode) : "basic",
    legacyCompatibilityRequired: i && e.legacyCompatibilityRequired === !0,
    capabilities: i && Array.isArray(e.capabilities) ? [...new Set(e.capabilities.filter((a) => typeof a == "string"))] : []
  };
}
function Kn(e, t) {
  return Array.isArray(e == null ? void 0 : e.capabilities) && e.capabilities.includes(t);
}
function wd(e) {
  return (e == null ? void 0 : e.effectiveMode) === "full" ? "review" : "editor";
}
function Nd(e) {
  const t = [];
  return Kn(e, nn.navigationVideos) && t.push({ key: "videos", label: "Videos", href: "/segment-studio", route: { page: "segment-studio" } }), Kn(e, nn.navigationSegmentInventory) && t.push({ key: "segments", label: "Segments", href: "/segment-studio/segments", route: { page: "segment-studio", slug: "segments" } }), t;
}
function Id(e) {
  return [
    ["general", "General", nn.settingsGeneral],
    ["shortcuts", "Shortcuts", nn.settingsShortcuts],
    ["performer-slots", "Performer slots", nn.settingsPerformerSlots],
    ["derivation", "Derivation", nn.settingsDerivation]
  ].filter(([, , n]) => Kn(e, n)).map(([n, o]) => [n, o]);
}
function Cd(e, t) {
  return e === "segments" && !Kn(
    t,
    nn.navigationSegmentInventory
  ) || e === "bin" && !Kn(
    t,
    nn.recyclingBinView
  ) ? "videos" : e;
}
function $d(e) {
  const t = Number(e), n = Number.isFinite(t) && t >= 0 ? Math.trunc(t) : 0;
  if (n === 0)
    return `Basic mode hides Full-only expanded metadata, including review, lineage, derivation, and performer slots.

Nothing will be deleted. Hidden metadata will reappear when you return to Full mode.`;
  const o = n === 1;
  return `You have ${n} extension-owned ${o ? "segment" : "segments"}. Basic mode only shows Cove's native segments. If you proceed, ${o ? "this segment" : "these segments"} will be hidden.

Full-only expanded metadata, including review, lineage, derivation, and performer slots, will also be hidden. Nothing will be deleted. The hidden ${o ? "segment" : "segments"} and metadata will reappear when you return to Full mode.`;
}
function Td(e, t = 0) {
  const n = Number(e), o = Number.isFinite(n) && n >= 0 ? Math.trunc(n) : 0, i = Number(t), a = Number.isFinite(i) && i >= 0 ? Math.trunc(i) : 0, s = a > 0 ? `

${a} collected incorrect ${a === 1 ? "example remains" : "examples remain"} protected and manageable after the switch.` : "";
  return o === 0 ? `Switching to Full mode clears Basic undo history because Full uses a separate history workflow.${s}

Switch to Full mode and clear Basic undo history?` : `The recycling bin contains ${o} unprotected ${o === 1 ? "segment" : "segments"}. ${o === 1 ? "It" : "They"} must be permanently removed before switching. Basic undo history will also be cleared because Full uses a separate history workflow.${s}

Remove the unprotected ${o === 1 ? "segment" : "segments"}, clear Basic undo history, and switch to Full mode? This cannot be undone.`;
}
const mr = {
  resetKey: "segment-studio-browse",
  defaultFilter: { page: 1, perPage: 24, sort: "video_updated_at", direction: "desc" },
  defaultObjectFilter: {},
  defaultDisplayMode: "grid",
  allowedDisplayModes: ["grid"]
}, Rd = [
  { value: "updated_at", label: "Updated" },
  { value: "created_at", label: "Created" },
  { value: "video_updated_at", label: "Video Updated" },
  { value: "video_title", label: "Video Title" },
  { value: "tag_name", label: "Tag" },
  { value: "start_sec", label: "Start Time" },
  { value: "end_sec", label: "End Time" },
  { value: "duration", label: "Duration" },
  { value: "review_state", label: "Review State" },
  { value: "random", label: "Random" }
];
function ja(e) {
  return (e == null ? void 0 : e.sort) === "default" ? { ...e, sort: mr.defaultFilter.sort } : e;
}
const Hi = [
  { id: "activities", label: "Tags", type: "multiId", entityType: "tags", filterKey: "activitiesCriterion", modifiers: ["INCLUDES"] },
  { id: "reviewState", label: "Review State", type: "enum", filterKey: "reviewStateCriterion", modifiers: ["EQUALS"], options: Rt.map((e) => ({ value: e, label: e[0].toUpperCase() + e.slice(1) })) }
], _t = "slottedPerformerCriterion", xr = "slotCriterion", Gn = "*", Fa = "unassignedSlotCriterion", xn = "_filterExpression";
function Ed(e, t = {}, n = []) {
  const o = n.filter((a) => a.type !== "related"), i = new Map((e || []).filter((a) => a.key !== Gn).map((a) => [a.key, a.label]));
  for (const a of Ad(t)) a !== Gn && !i.has(a) && i.set(a, a);
  return {
    id: "slottedPerformer",
    label: "Slotted Performer",
    type: "related",
    entityType: "performers",
    filterKey: _t,
    category: "related",
    supportsDistinctSiblingMatches: !0,
    relatedCriteria: () => o,
    relatedContextCriteria: [
      {
        id: "slot",
        label: "Slot",
        type: "enum",
        filterKey: xr,
        modifiers: ["EQUALS"],
        options: [{ value: Gn, label: "Any" }, ...[...i].map(([a, s]) => ({ value: a, label: s }))]
      },
      { id: "specificPerformer", label: "Specific Performer", type: "multiId", entityType: "performers", filterKey: "performerIdsCriterion", modifiers: ["INCLUDES", "EXCLUDES"] },
      { id: "ageAtVideoDate", label: "Age (then)", type: "number", filterKey: "ageAtHostDateCriterion" },
      { id: "performerOccurrenceTags", label: "Occurrence Tags", type: "multiId", entityType: "tags", filterKey: "performerOccurrenceTagsCriterion" },
      { id: "unassignedSlot", label: "Unassigned Slot", type: "bool", filterKey: Fa }
    ],
    relatedResultLabel: "segments"
  };
}
function Ad(e) {
  const t = [], n = (o) => {
    var a, s, l;
    if (!o || typeof o != "object") return;
    const i = (s = (a = o[_t]) == null ? void 0 : a[xr]) == null ? void 0 : s.value;
    typeof i == "string" && t.push(i);
    for (const d of ((l = o[xn]) == null ? void 0 : l.children) || o.children || []) n(d.filter || d.group);
  };
  return n(e), t;
}
function Md(e, t) {
  return {
    [xr]: { modifier: "EQUALS", value: e },
    performerIdsCriterion: { modifier: "INCLUDES", value: t }
  };
}
function Dd(e, t) {
  const n = Ka(e.performersCriterion, e.performerId), o = e.slots !== void 0;
  if (!n.length && e.performersCriterion === void 0 && e.performerId === void 0 && !o || o && !t) return e;
  const i = { ...e };
  delete i.performersCriterion, delete i.performerId, delete i.slots;
  const a = Pd(e.slots), s = new Map((t || []).flatMap((d) => (d.slotDefinitionIds || []).map((c) => [String(c), d.key]))), l = Object.entries(a.values).map(([d, c]) => Md(s.get(String(d)) ?? Gn, [Number(c)]));
  if (n.length && l.push({ [xr]: { modifier: "EQUALS", value: Gn }, performerIdsCriterion: { modifier: "INCLUDES", value: n } }), l.length === 1 && i[_t] === void 0) i[_t] = l[0];
  else if (l.length) {
    const d = l.slice(0, Object.keys(a.values).length).map((m) => ({ filter: { [_t]: m } })), c = d.length > 1 ? [{ group: { operator: "AND", relatedScope: { filterKey: _t, matchMode: "distinct" }, children: d } }] : d;
    n.length && c.push({ filter: { [_t]: l.at(-1) } });
    const u = [...i[xn] ? [{ group: i[xn] }] : [], ...c];
    i[xn] = u.length === 1 && u[0].group ? u[0].group : { operator: "AND", children: u };
  }
  return a.activityTagId && i.activitiesCriterion === void 0 && i.activityId === void 0 && (i.activitiesCriterion = { modifier: "INCLUDES", value: [a.activityTagId] }), i;
}
function Od(e) {
  const t = String(e || "").split(",").filter((n) => Rt.includes(n));
  return t.length === 0 ? [...Rt] : [...new Set(t)];
}
function Pd(e) {
  if (!e) return { activityTagId: null, values: {} };
  try {
    const t = JSON.parse(String(e));
    if (!t || Array.isArray(t) || typeof t != "object") return { activityTagId: null, values: {} };
    const n = t.values && typeof t.values == "object" && !Array.isArray(t.values) ? t.values : t;
    return {
      activityTagId: Number.isInteger(Number(t.activityTagId)) && Number(t.activityTagId) > 0 ? Number(t.activityTagId) : null,
      values: Object.fromEntries(Object.entries(n).filter(([o, i]) => o && o !== "activityTagId" && Number.isInteger(Number(i)) && Number(i) > 0))
    };
  } catch {
    return { activityTagId: null, values: {} };
  }
}
function Eo(e) {
  return Array.isArray(e) ? e.map(Eo) : !e || typeof e != "object" ? e : Object.fromEntries(Object.entries(e).filter(([t]) => !t.startsWith("_")).map(([t, n]) => [
    t,
    t === "modifier" && typeof n == "string" && /^[A-Z_]+$/.test(n) ? n.toLowerCase().replace(/_([a-z])/g, (o, i) => i.toUpperCase()) : Eo(n)
  ]));
}
function Ld(e) {
  var l, d;
  if (!e || typeof e != "object") return null;
  const { [Fa]: t, [xr]: n, ...o } = e, i = typeof (n == null ? void 0 : n.value) == "string" && n.value ? n.value : Gn, a = typeof (t == null ? void 0 : t.value) == "boolean" ? t.value : null, s = o._matchAll === !0 || !!((d = (l = o.findFilter) == null ? void 0 : l.q) != null && d.trim()) || Object.keys(o.objectFilter || {}).length > 0 || o.performerIdsCriterion !== void 0 || o.ageAtHostDateCriterion !== void 0 || o.performerOccurrenceTagsCriterion !== void 0;
  return !s && a === null && !n ? null : { role: i, performers: s || a === null ? Eo(o) : null, unassigned: a };
}
function Ga(e, { legacyStates: t = !1 } = {}) {
  var o, i;
  const n = Rt.includes((o = e.reviewStateCriterion) == null ? void 0 : o.value) ? [e.reviewStateCriterion.value] : t && e.states ? Od(e.states) : [];
  return {
    activityTagIds: Ka(e.activitiesCriterion, e.activityId),
    includeActivitySubtags: ((i = e.activitiesCriterion) == null ? void 0 : i.depth) === -1,
    reviewStates: n,
    slottedPerformer: Ld(e[_t])
  };
}
function Ba(e) {
  if (!e || typeof e != "object" || !Array.isArray(e.children)) return null;
  const t = e.children.flatMap((n) => {
    if (n != null && n.group) {
      const o = Ba(n.group);
      return o ? [{ group: o }] : [];
    }
    return n != null && n.filter && typeof n.filter == "object" ? [{ filter: Ga(n.filter) }] : [];
  });
  return t.length ? e._semanticNone ? { operator: "NOT", children: t.length === 1 ? t : [{ group: { operator: "OR", children: t } }] } : {
    operator: ["OR", "NOT", "JUST_ONE"].includes(e.operator) ? e.operator : "AND",
    ...e.relatedScope ? { relatedScope: e.relatedScope } : {},
    ...e.distinctRelatedMatches === !0 ? { distinctRelatedMatches: !0 } : {},
    children: t
  } : null;
}
const jd = 100;
function Fd(e, t) {
  const n = Ba(t[xn]), o = ja(e).sort || mr.defaultFilter.sort;
  return {
    query: String(e.q || "").trim() || null,
    ...Ga(t, { legacyStates: !0 }),
    ...n ? { filterExpression: n } : {},
    page: Math.max(1, Number(e.page) || 1),
    // The server returns at most this many; asking for more would misplace every later page.
    perPage: Math.min(jd, Math.max(1, Number(e.perPage) || 24)),
    sort: o,
    direction: e.direction || "desc",
    ...o === "random" && Number.isInteger(e.seed) && e.seed > 0 && e.seed <= 2147483647 ? { seed: e.seed } : {}
  };
}
const Gd = -1;
function Bd(e) {
  const { page: t, perPage: n, sort: o, direction: i, seed: a, ...s } = e;
  return JSON.stringify(s);
}
function _d(e, t, n) {
  if (e.key !== t) return !1;
  const o = (n.page - 1) * n.perPage;
  return o < e.total && o + n.perPage !== e.total;
}
function Kd(e, t, n) {
  var s;
  const o = n.totalCount ?? n.total ?? 0;
  if (o !== Gd) return { total: o, counted: { key: t, total: o }, recount: !1 };
  const i = ((s = n.items) == null ? void 0 : s.length) ?? 0;
  if (i === 0 && n.page > 1) return { total: e.total, counted: { key: null, total: e.total }, recount: !0 };
  const a = (n.page - 1) * n.perPage + i;
  return i < n.perPage ? { total: a, counted: { key: t, total: a }, recount: !1 } : a > e.total ? { total: a, counted: { key: null, total: e.total }, recount: !0 } : { total: e.total, counted: e, recount: !1 };
}
function Ud(e) {
  const { [_t]: t, [xn]: n, ...o } = e, i = _a(n);
  return i ? { ...o, [xn]: i } : o;
}
function _a(e) {
  if (!e || typeof e != "object" || !Array.isArray(e.children)) return null;
  const t = e.children.flatMap((i) => {
    if (i != null && i.group) {
      const l = _a(i.group);
      return l ? [{ ...i, group: l }] : [];
    }
    if (!(i != null && i.filter) || typeof i.filter != "object") return [];
    const { [_t]: a, ...s } = i.filter;
    return Object.keys(s).length ? [{ ...i, filter: s }] : [];
  });
  if (!t.length) return null;
  const { relatedScope: n, ...o } = e;
  return { ...o, ...n && n.filterKey !== _t ? { relatedScope: n } : {}, children: t };
}
function Ka(e, t) {
  const n = Array.isArray(e == null ? void 0 : e.value) ? e.value : [t];
  return [...new Set(n.map(Number).filter((o) => Number.isInteger(o) && o > 0))];
}
function Ua(e) {
  return e.published === !1 && e.itemId != null ? `/segment-studio/${e.videoId}?item=${encodeURIComponent(e.itemId)}` : `/segment-studio/${e.videoId}?segment=${encodeURIComponent(e.segmentId ?? e.id)}`;
}
function zd(e) {
  const t = Number(e.startSec);
  return Number.isFinite(t) && t > 0 ? `/video/${e.videoId}?t=${encodeURIComponent(t)}` : `/video/${e.videoId}`;
}
function Hd(e) {
  var i;
  const t = Number(e.startSec) || 0, n = Number(e.endSec);
  if (e.endSec != null && Number.isFinite(n)) return Math.max(t, n);
  const o = Number((i = e.videoFile) == null ? void 0 : i.duration);
  return Number.isFinite(o) && o > t ? o : t + 1e-3;
}
function qd(e = typeof window > "u" ? "" : window.location.search) {
  const t = Number(new URLSearchParams(e).get("segment"));
  return Number.isInteger(t) && t > 0 ? t : null;
}
function qi(e = typeof window > "u" ? "" : window.location.search) {
  const t = Number(new URLSearchParams(e).get("item"));
  return Number.isInteger(t) && t > 0 ? t : null;
}
function Wd(e, t, n) {
  if (typeof n != "function" || e == null) return !1;
  const o = (t || []).find((i) => i.id === e);
  return o ? (n(o.startSec, !1), !0) : !1;
}
function pt(e) {
  return (e == null ? void 0 : e.id) ?? (e == null ? void 0 : e.performerId);
}
function zo(e) {
  return (e || []).filter((t) => t.isVideoPerformer);
}
function xo(e, t) {
  const n = new Set(zo(t).map((o) => String(pt(o))));
  return Object.fromEntries((e || []).map((o) => [
    o.slotDefinitionId,
    o.performerId != null && n.has(String(o.performerId)) ? String(o.performerId) : ""
  ]));
}
function un(e) {
  return String(e || "").toLowerCase().replaceAll(/[^a-z]/g, "");
}
function Wi(e) {
  return `${String(e.label || "").trim()}|${(e.genderHints || []).map(un).sort().join(",")}`;
}
function za(e, t, n = 9) {
  if (!(e != null && e.length) || !(t != null && t.length)) return [];
  const o = e.filter((h) => String(h.label || "").trim());
  if (o.length > 0 && o.length < e.length) return [];
  const i = e[0].allowSamePerformerInMultipleSlots === !0, a = Math.max(0, Math.min(9, Math.floor(Number(n)) || 0));
  if (a === 0) return [];
  if (o.length === 0 && e.every((h) => {
    var g;
    return !((g = h.genderHints) != null && g.length);
  }) && e.length === t.length && !i) {
    const h = [...e].sort((b, x) => String(b.slotDefinitionId).localeCompare(String(x.slotDefinitionId))), g = [...t].sort((b, x) => String(b.name).localeCompare(String(x.name)) || Number(pt(b)) - Number(pt(x)));
    return [{
      assignments: Object.fromEntries(h.map((b, x) => [String(b.slotDefinitionId), String(pt(g[x]))])),
      description: g.map((b) => b.name).join(", ")
    }];
  }
  const s = [], l = /* @__PURE__ */ new Set(), d = [], c = e.map((h) => t.map((g, b) => ({ performer: g, index: b })).filter(({ performer: g }) => {
    var b;
    return !((b = h.genderHints) != null && b.length) || h.genderHints.some((x) => un(x) === un(g.gender || g.genderIdentity));
  }).map(({ index: g }) => g)), u = i ? c.filter((h) => h.length > 0).length : Vi(c, t.length);
  if (u === 0) return [];
  const m = new Map(t.map((h, g) => [String(pt(h)), g]));
  function f(h, g, b) {
    if (s.length >= a) return;
    const x = c.slice(h), C = i ? x.filter((V) => V.length > 0).length : Vi(x.map((V) => V.filter((U) => !g.has(String(pt(t[U]))))), t.length);
    if (b + C < u) return;
    if (h === e.length) {
      if (b !== u) return;
      const V = Object.fromEntries(d.map(({ slot: $, performer: E }) => [String($.slotDefinitionId), E ? String(pt(E)) : ""])), U = o.length === 0 ? Object.values(V).sort().join(",") : [...new Set(e.map(($) => String($.label || "")))].map(($) => `${$}:${d.filter(({ slot: E }) => String(E.label || "") === $).map(({ performer: E }) => E ? String(pt(E)) : "").sort().join(",")}`).join("|");
      !l.has(U) && s.length < a && (l.add(U), s.push({
        assignments: V,
        description: d.map(({ slot: $, performer: E }) => o.length ? `${$.label}: ${(E == null ? void 0 : E.name) || "Unassigned"}` : (E == null ? void 0 : E.name) || "Unassigned").join(", ")
      }));
      return;
    }
    const p = e[h], j = [...d].reverse().find(({ slot: V }) => Wi(V) === Wi(p)), Y = j ? m.get(String(pt(j.performer))) : -1;
    for (const V of c[h]) {
      const U = t[V], $ = pt(U);
      if (!(V < Y) && !($ == null || !i && g.has(String($))) && (d.push({ slot: p, performer: U }), i || g.add(String($)), f(h + 1, g, b + 1), i || g.delete(String($)), d.pop(), s.length >= a))
        return;
    }
    d.push({ slot: p, performer: null }), f(h + 1, g, b), d.pop();
  }
  return f(0, /* @__PURE__ */ new Set(), 0), s;
}
function Vi(e, t) {
  const n = Array(t).fill(-1);
  function o(i, a) {
    for (const s of e[i])
      if (!a.has(s) && (a.add(s), n[s] === -1 || o(n[s], a)))
        return n[s] = i, !0;
    return !1;
  }
  return e.reduce((i, a, s) => i + (o(s, /* @__PURE__ */ new Set()) ? 1 : 0), 0);
}
function Vd(e, t) {
  if (!(e != null && e.length) || !(t != null && t.length)) return null;
  const n = e.some((l) => String(l.label || "").trim());
  if (n && e.some((l) => !String(l.label || "").trim())) return null;
  const o = e[0].allowSamePerformerInMultipleSlots === !0;
  if (!n && e.every((l) => {
    var d;
    return !((d = l.genderHints) != null && d.length);
  }) && e.length === t.length && !o) {
    const l = [...e].sort((c, u) => String(c.slotDefinitionId).localeCompare(String(u.slotDefinitionId))), d = [...t].sort((c, u) => String(c.name).localeCompare(String(u.name)) || c.performerId - u.performerId);
    return l.map((c, u) => ({ slot: c, performer: d[u] }));
  }
  const i = /* @__PURE__ */ new Map(), a = [];
  function s(l, d) {
    var u;
    if (i.size > 1) return;
    if (l === e.length) {
      const m = [...new Set(e.map((f) => f.label || ""))].map((f) => `${f}:${a.filter((h) => (h.slot.label || "") === f).map((h) => h.performer.performerId).sort((h, g) => h - g).join(",")}`).join("|");
      i.has(m) || i.set(m, [...a]);
      return;
    }
    const c = e[l];
    for (const m of t)
      !o && d.has(m.performerId) || (u = c.genderHints) != null && u.length && !c.genderHints.some((f) => un(f) === un(m.gender)) || (a.push({ slot: c, performer: m }), o || d.add(m.performerId), s(l + 1, d), o || d.delete(m.performerId), a.pop());
  }
  return s(0, /* @__PURE__ */ new Set()), i.size === 1 ? [...i.values()][0] : null;
}
function Jd(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e || []) {
    const o = n.assignment || [], i = o.map(({ slot: l, performer: d }) => `${l.slotDefinitionId}:${d.performerId}`).join("|"), a = `${n.tagId}:${i}`;
    t.has(a) || t.set(a, {
      key: a,
      tagName: n.tagName || "Tag segment",
      candidates: [],
      assignment: o,
      counts: { unreviewed: 0, approved: 0, rejected: 0 }
    });
    const s = t.get(a);
    s.candidates.push(n), s.counts[n.reviewState] = (s.counts[n.reviewState] || 0) + 1;
  }
  return [...t.values()].map((n) => ({
    ...n,
    candidates: [...n.candidates].sort((o, i) => o.startSec - i.startSec || (o.endSec ?? o.startSec) - (i.endSec ?? i.startSec) || o.id - i.id)
  }));
}
function Yd(e, t, n = 20) {
  const o = String(t || "").trim().toLocaleLowerCase(), i = (a) => {
    var d;
    if (!o) return !0;
    const s = String(((d = a.segment) == null ? void 0 : d.tagName) || a.tagName || "").toLocaleLowerCase();
    if (s.includes(o)) return !0;
    let l = -1;
    for (const c of o) {
      const u = s.indexOf(c, l + 1);
      if (u < 0) return !1;
      l = u;
    }
    return !0;
  };
  return (e || []).filter(i).slice(0, Math.max(1, Number(n) || 20));
}
function Qd(e) {
  return (e || []).flatMap((t) => t.markers.map((n) => ({
    segment: n.segment,
    laneKey: t.key,
    groupKey: t.segmentGroupId == null ? "ungrouped" : `group:${t.segmentGroupId}`,
    groupName: t.segmentGroupName || "Ungrouped",
    performers: t.performers || [],
    performerAssignments: t.performerAssignments || []
  })));
}
function Xd(e) {
  return new Set((e || []).map((t) => t.groupKey)).size > 1;
}
function Ha(e, t, n) {
  const o = pt, i = new Set((t || []).map(o)), a = new Set((n || []).map(un));
  return [...new Map([...t || [], ...e || []].map((l) => [o(l), l])).values()].sort((l, d) => {
    const c = l.isVideoPerformer ?? i.has(o(l)), u = d.isVideoPerformer ?? i.has(o(d));
    if (c !== u) return u - c;
    const m = un(l.gender || l.genderIdentity), f = un(d.gender || d.genderIdentity), h = l.matchesGenderHint ?? a.has(m);
    return (d.matchesGenderHint ?? a.has(f)) - h || String(l.name).localeCompare(String(d.name)) || o(l) - o(d);
  });
}
function qa() {
  return null;
}
function Zd(e) {
  return typeof e == "function" || typeof e == "object" && e !== null && "$$typeof" in e;
}
function Wa(e, t) {
  const n = e[t];
  return Zd(n) ? n : qa;
}
const ec = Wa(pr, "ExtensionEntityActions"), Va = Wa(pr, "ExtensionSelectionActions"), vn = Va !== qa, { useEffect: he, useId: Ja, useLayoutEffect: Ji, useMemo: We, useReducer: tc, useRef: me, useState: B, useSyncExternalStore: nc } = Fo, r = Fo.createElement, rc = pr.PERFORMER_CRITERIA ?? [], oc = typeof pr.useDocumentTitle == "function" ? pr.useDocumentTitle : () => {
}, Ya = "/api/plugins/segment-studio", ic = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function Ye(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(wn) || "{}");
    if (typeof t[e] == "string" && ic.test(t[e])) return t[e];
    const n = Ao();
    return t[e] = n, window.localStorage.setItem(wn, JSON.stringify(t)), n;
  } catch {
    return Ao();
  }
}
function Qe(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(wn) || "{}");
    delete t[e], delete t[`${e}:discardMissingImage`], window.localStorage.setItem(wn, JSON.stringify(t));
  } catch {
  }
}
function Ho(e) {
  try {
    return JSON.parse(window.localStorage.getItem(wn) || "{}")[`${e}:discardMissingImage`] === !0;
  } catch {
    return !1;
  }
}
function qo(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(wn) || "{}");
    t[`${e}:discardMissingImage`] = !0, window.localStorage.setItem(wn, JSON.stringify(t));
  } catch {
  }
}
function ac(e) {
  try {
    return { parsed: !0, value: JSON.parse(e) };
  } catch {
    return { parsed: !1, value: null };
  }
}
function sc(e, t) {
  return t != null && t.aborted ? Promise.reject(new DOMException("The request was aborted.", "AbortError")) : new Promise((n, o) => {
    const i = setTimeout(n, e);
    t == null || t.addEventListener("abort", () => {
      clearTimeout(i), o(new DOMException("The request was aborted.", "AbortError"));
    }, { once: !0 });
  });
}
async function re(e, t, n = 0) {
  var d;
  const o = await Go(`${Ya}${e}`, t);
  if (o.status === 204) return null;
  const i = await o.text(), a = ac(i);
  if (!o.ok) {
    const c = new Error(((d = a.value) == null ? void 0 : d.error) || "Unable to load Segment Studio.");
    throw c.status = o.status, c.payload = a.value, c;
  }
  if (a.parsed) return a.value;
  if (String((t == null ? void 0 : t.method) || "GET").toUpperCase() === "GET" && n < 2)
    return await sc(250 * (n + 1), t == null ? void 0 : t.signal), re(e, t, n + 1);
  const l = new Error("Segment Studio received an unexpected response. Reload and try again.");
  throw l.status = o.status, l;
}
async function lc(e, t) {
  const n = await Go(e, t);
  if (!n.ok) {
    const o = await n.json().catch(() => null);
    throw new Error((o == null ? void 0 : o.error) || (o == null ? void 0 : o.detail) || (o == null ? void 0 : o.title) || "Unable to load Cove data.");
  }
  return n.json();
}
async function dc(e, t) {
  const n = String(e).startsWith("/api/") ? e : `${Ya}${e}`, o = await Go(n, t);
  if (!o.ok) {
    const i = await o.json().catch(() => null);
    throw new Error((i == null ? void 0 : i.error) || "Unable to download the Segment Studio artifact.");
  }
  return {
    blob: await o.blob(),
    fileName: cc(
      o.headers.get("Content-Disposition")
    )
  };
}
function cc(e, t = "segment-studio-ai-feedback.zip") {
  var s, l, d;
  const n = String(e || ""), o = (s = /filename\*\s*=\s*UTF-8''([^;]+)/i.exec(n)) == null ? void 0 : s[1];
  let i = null;
  if (o)
    try {
      i = decodeURIComponent(o.replace(/^"|"$/g, ""));
    } catch {
      i = null;
    }
  if (!i) {
    const c = /filename\s*=\s*(?:"([^"]+)"|([^;]+))/i.exec(n);
    i = (c == null ? void 0 : c[1]) || ((l = c == null ? void 0 : c[2]) == null ? void 0 : l.trim()) || null;
  }
  return ((d = i == null ? void 0 : i.split(/[\\/]/).pop()) == null ? void 0 : d.replace(/[\u0000-\u001f\u007f]/g, "").trim()) || t;
}
function Ge(e) {
  if (e == null) return "—";
  const t = e < 0 ? "−" : "", n = Math.abs(e), o = Math.floor(n), i = Math.floor(o / 3600), a = Math.floor(o % 3600 / 60), s = o % 60, l = i > 0 ? `${i}:${String(a).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${a}:${String(s).padStart(2, "0")}`, d = Math.round((n - o) * 1e3);
  return `${t}${d > 0 ? `${l}.${String(d).padStart(3, "0")}` : l}`;
}
function Ao() {
  return Vt();
}
function Vt() {
  const e = globalThis.crypto;
  if (typeof (e == null ? void 0 : e.randomUUID) == "function") return e.randomUUID();
  const t = e.getRandomValues(new Uint8Array(16));
  t[6] = t[6] & 15 | 64, t[8] = t[8] & 63 | 128;
  const n = Array.from(t, (o) => o.toString(16).padStart(2, "0")).join("");
  return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
}
function Qa(e, t) {
  return e.permissionFailureCount > 0 ? (t("You do not have permission to delete every affected segment."), !1) : (e.integrityWarnings || []).length > 0 ? (t("Repair the affected derivation data before deleting these segments."), !1) : !0;
}
function uc(e) {
  const t = Number(e.selectedSegmentCount) || 0, n = Number(e.dependentSegmentCount) || 0, o = Number(e.deletedSegmentCount) || t + n, i = Number(e.retainedSharedSegmentCount) || 0, a = Number(e.deferredRejectedSegmentCount) || 0, s = `${t} selected segment${t === 1 ? "" : "s"}`, l = n > 0 ? ` and ${n} dependent derived segment${n === 1 ? "" : "s"}` : "", d = i > 0 ? ` ${i} shared derived segment${i === 1 ? "" : "s"} will be kept.` : "", c = a > 0 ? ` ${a} feedback-protected rejected segment${a === 1 ? "" : "s"} will be kept until ${a === 1 ? "its" : "their"} AI feedback is exported.` : "";
  return !!window.confirm(
    `Permanently delete ${s}${l} (${o} total)?${d}${c} This cannot be undone.`
  );
}
function Xa(e, t) {
  const n = Array.isArray(e) ? e : [], o = Number(t), i = Number.isFinite(o) && o >= 0 ? Math.trunc(o) : n.length;
  return { sceneCount: new Set(n.map((s) => s == null ? void 0 : s.videoId).filter((s) => s != null)).size, segmentCount: i };
}
function mc(e, t) {
  const { sceneCount: n, segmentCount: o } = Xa(e, t);
  return `Permanently delete ${o} segment${o === 1 ? "" : "s"} from ${n} scene${n === 1 ? "" : "s"} in the recycling bin? This cannot be undone.`;
}
async function Za(e, t) {
  const n = (e == null ? void 0 : e.items) || [], o = Xa(n, e == null ? void 0 : e.totalCount);
  if (o.segmentCount === 0)
    return { status: "empty", ...o };
  if (!(e != null && e.fingerprint))
    throw new Error("The recycling-bin fingerprint is unavailable. Reload and try again.");
  if (!window.confirm(mc(n, o.segmentCount)))
    return { status: "canceled", ...o };
  t == null || t();
  const i = `bin-empty:${e.fingerprint}`, a = await re("/bin/empty", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      operationId: Ye(i),
      expectedFingerprint: e.fingerprint
    })
  });
  return Qe(i), {
    status: "emptied",
    sceneCount: Array.isArray(a.videoIds) ? a.videoIds.length : o.sceneCount,
    segmentCount: Number(a.deletedCount) || o.segmentCount
  };
}
function Yi({ children: e }) {
  return r("span", {
    className: "inline-flex rounded-full border border-border bg-muted/40 px-2 py-0.5 text-xs font-medium text-secondary"
  }, e);
}
const Ut = {
  unreviewed: {
    symbol: "?",
    badge: {
      borderColor: "rgba(250, 204, 21, 0.65)",
      backgroundColor: "rgba(250, 204, 21, 0.12)",
      color: "var(--color-foreground)"
    },
    row: {
      borderLeftColor: "rgb(250, 204, 21)",
      backgroundColor: "rgba(250, 204, 21, 0.06)"
    }
  },
  approved: {
    symbol: "✓",
    badge: {
      borderColor: "rgba(52, 211, 153, 0.65)",
      backgroundColor: "rgba(52, 211, 153, 0.12)",
      color: "var(--color-foreground)"
    },
    row: {
      borderLeftColor: "rgb(52, 211, 153)",
      backgroundColor: "rgba(52, 211, 153, 0.06)"
    }
  },
  rejected: {
    symbol: "×",
    badge: {
      borderColor: "rgba(248, 113, 113, 0.65)",
      backgroundColor: "rgba(248, 113, 113, 0.12)",
      color: "var(--color-foreground)"
    },
    row: {
      borderLeftColor: "rgb(248, 113, 113)",
      backgroundColor: "rgba(248, 113, 113, 0.06)"
    }
  }
};
function ig(e, t) {
  return {
    ...(Ut[e] || Ut.unreviewed).row,
    ...t ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px" } : {}
  };
}
function es(e) {
  return { ...(Ut[e] || Ut.unreviewed).badge };
}
function gc(e, t = !1) {
  return {
    backgroundColor: "var(--color-card)",
    ...e ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px" } : {},
    ...t ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 30 } : {}
  };
}
const ts = {
  complete: { label: "Slots filled", color: "rgb(34, 211, 238)", backgroundColor: "rgba(34, 211, 238, 0.14)" },
  partial: { label: "Slots partially filled", color: "rgb(192, 132, 252)", backgroundColor: "rgba(192, 132, 252, 0.14)" },
  empty: { label: "Slots empty", color: "rgb(251, 146, 60)", backgroundColor: "rgba(251, 146, 60, 0.14)" }
};
function fc(e, t, n = "not-applicable", o = !1) {
  const i = Ut[e] || Ut.unreviewed, a = e === "approved" ? "rgb(22, 163, 74)" : e === "rejected" ? "rgb(220, 38, 38)" : "rgb(234, 179, 8)", s = e !== "rejected" && (n === "empty" || n === "partial");
  return {
    borderColor: i.row.borderLeftColor,
    backgroundColor: a,
    ...s ? { boxShadow: "inset 0 0 0 2px rgb(253, 224, 71)" } : {},
    ...t ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px", zIndex: 20 } : {},
    ...o ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 25 } : {}
  };
}
function pc(e, t = !1) {
  const n = "rgb(20, 184, 166)";
  return {
    borderColor: n,
    backgroundColor: n,
    ...e ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px", zIndex: 20 } : {},
    ...t ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 25 } : {}
  };
}
function yc(e, t) {
  return e == null ? "4px" : `${Math.max(0, Number(t) || 0)}%`;
}
function bc(e) {
  return e % 2 === 0 ? "var(--color-surface)" : "color-mix(in srgb, var(--color-muted) 14%, var(--color-surface))";
}
function Wo(e) {
  const t = typeof e == "string" ? e.trim() : "";
  return /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(t) ? t.slice(0, 7).toLowerCase() : null;
}
function hc(e) {
  return (e == null ? void 0 : e.id) == null ? "var(--color-border)" : Wo(e.color) || "var(--color-accent)";
}
function vc(e, t, n = null) {
  const o = Wo(n);
  return e ? {
    backgroundColor: t,
    boxShadow: "inset 3px 0 0 var(--color-accent), inset 0 0 16px color-mix(in srgb, var(--color-accent) 22%, transparent)"
  } : o ? { backgroundColor: t, boxShadow: `inset 3px 0 0 color-mix(in srgb, ${o} 55%, transparent)` } : { backgroundColor: t };
}
function eo(e = !1, t = null) {
  return `color-mix(in srgb, ${Wo(t) || "var(--color-accent)"} ${e ? 14 : 8}%, var(--color-surface))`;
}
function Sc(e) {
  return 0.34375 + Math.max(0, Number(e) || 0) * 1.25;
}
function Nn({ state: e, includeLabel: t = !0 }) {
  const n = Ut[e] || Ut.unreviewed;
  return r("span", {
    "aria-label": `Review state: ${e}`,
    className: "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
    style: es(e)
  }, t ? `${n.symbol} ${e}` : n.symbol);
}
function xc(e, t = null) {
  if (!(e instanceof Element) || t === "Enter" && e.closest("[data-selected-segment-shortcut-target='true']")) return !1;
  if (e.closest("[data-segment-player]"))
    return !!(t === "Tab" || e.closest("button, a[href]") && ["Enter", " "].includes(t) || e.closest("[role='slider'], video") && ["ArrowLeft", "ArrowRight", "PageDown", "PageUp", "Home", "End"].includes(t));
  if (e.closest("input, textarea, select, [contenteditable='true'], [role='textbox'], [role='dialog'], [role='listbox'], [role='menu']"))
    return !0;
  if (e.closest("[role='slider']"))
    return t == null || ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "PageDown", "PageUp", "Home", "End", "Tab"].includes(t);
  if (e.closest("button, a[href]"))
    return t == null || ["Enter", " ", "Tab"].includes(t);
  if (e.closest("[data-timeline-seeker]"))
    return t == null || ["ArrowLeft", "ArrowDown", "ArrowRight", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(t) ? !0 : ["Enter", " "].includes(t) && !!e.closest("button, a");
  const n = e.closest("[role='separator']");
  return n ? t == null || ["Home", "End", "Tab"].includes(t) ? !0 : n.getAttribute("aria-orientation") === "horizontal" ? ["ArrowUp", "ArrowDown"].includes(t) : ["ArrowLeft", "ArrowRight"].includes(t) : !1;
}
function ag(e, t) {
  var a, s, l;
  if (!t) return !1;
  const n = e.target, o = ((a = e.view) == null ? void 0 : a.document) ?? (n == null ? void 0 : n.ownerDocument), i = o == null ? void 0 : o.activeElement;
  return n === t || ((s = t.contains) == null ? void 0 : s.call(t, n)) || i === t || ((l = t.contains) == null ? void 0 : l.call(t, i)) || n === (o == null ? void 0 : o.body) && i === o.body;
}
function kc(e, t = document) {
  return !(e.defaultPrevented || xc(e.target, e.key) || t.querySelector("[role='dialog'], [role='listbox'], [role='menu'], [aria-modal='true']"));
}
function sg(e, t = document, n = !1, o = {}) {
  return kc(e, t) ? cd(e, n, o) != null : !1;
}
function wc(e, t, n = null) {
  return !(!t || e instanceof Element && (t.contains(e) || n != null && n.contains(e)));
}
function Dt(e, { onCancel: t, onConfirm: n } = {}) {
  var s, l;
  if (e.key === "Enter" && (e.isComposing || (s = e.nativeEvent) != null && s.isComposing || e.keyCode === 229)) return !1;
  const o = typeof ((l = e.target) == null ? void 0 : l.closest) == "function" ? e.target.closest("button, a, select, option, textarea") : e.target, i = String((o == null ? void 0 : o.tagName) || "").toLowerCase();
  if (i === "select" || i === "option") return !1;
  if (e.key === "Enter" && e.repeat && (i === "button" || i === "a"))
    return e.preventDefault(), !1;
  if (e.key === "Enter" && (e.repeat || ["button", "a", "textarea"].includes(i))) return !1;
  const a = e.key === "Escape" ? t : e.key === "Enter" ? n : null;
  return a ? (e.preventDefault(), e.stopPropagation(), a(), !0) : !1;
}
function Nc(e, t) {
  var o, i, a, s, l, d;
  if (e.key !== "Enter" || e.defaultPrevented || e.isComposing || (o = e.nativeEvent) != null && o.isComposing || e.keyCode === 229)
    return !1;
  const n = (a = (i = e.currentTarget) == null ? void 0 : i.querySelector) == null ? void 0 : a.call(i, "input");
  return !n || n.value.trim() !== String(t || "").trim() || (s = n.getAttribute) != null && s.call(n, "aria-activedescendant") ? !1 : !((d = (l = e.currentTarget).querySelector) != null && d.call(
    l,
    '[role="option"][aria-selected="true"], [role="option"][data-active="true"], [role="option"][data-highlighted="true"]'
  ));
}
function Ic({ confirm: e, cancel: t, confirmReady: n }) {
  const o = n && e && !e.disabled ? e : t;
  return !o || o.disabled ? null : (o.focus({ preventScroll: !0 }), o);
}
function Vo({ confirmRef: e, cancelRef: t, confirmReady: n }) {
  he(() => {
    const o = requestAnimationFrame(() => Ic({
      confirm: e.current,
      cancel: t == null ? void 0 : t.current,
      confirmReady: n
    }));
    return () => cancelAnimationFrame(o);
  }, [n]);
}
function Jt(e) {
  var a;
  if (e.key !== "Tab") return !1;
  const t = [...e.currentTarget.querySelectorAll(
    "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
  )].filter((s) => !s.hidden && s.getAttribute("aria-hidden") !== "true");
  if (t.length === 0)
    return e.preventDefault(), e.currentTarget.focus(), !0;
  const n = t[0], o = t[t.length - 1], i = (a = e.currentTarget.ownerDocument) == null ? void 0 : a.activeElement;
  return !t.includes(i) || !e.shiftKey && i === o || e.shiftKey && i === n ? (e.preventDefault(), (e.shiftKey ? o : n).focus(), !0) : !1;
}
function Qi(e, t) {
  const n = Number(e == null ? void 0 : e.cursorSequence) || 0, o = Number(t) || 0, i = [...(e == null ? void 0 : e.actions) || []];
  return o < n ? i.filter((a) => a.sequence > o && a.sequence <= n).sort((a, s) => s.sequence - a.sequence).map((a) => ({ action: a, direction: "backward", state: a.beforeState })) : i.filter((a) => a.sequence > n && a.sequence <= o).sort((a, s) => a.sequence - s.sequence).map((a) => ({ action: a, direction: "forward", state: a.afterState }));
}
function Jo(e, t = !0) {
  const n = (e == null ? void 0 : e.nativeSegmentId) ?? (e != null && e.published ? (e == null ? void 0 : e.id) ?? null : null);
  return t ? {
    itemId: (e == null ? void 0 : e.itemId) ?? null,
    nativeSegmentId: n,
    published: n != null,
    revision: (e == null ? void 0 : e.revision) ?? null
  } : {
    nativeSegmentId: n,
    recycleBinItemId: (e == null ? void 0 : e.recycleBinItemId) ?? null,
    revision: (e == null ? void 0 : e.revision) ?? null,
    updatedAt: (e == null ? void 0 : e.updatedAt) ?? null
  };
}
function jr(e, t = !0) {
  return {
    type: "segment",
    identity: Jo(e, t),
    values: {
      startSec: e.startSec,
      endSec: e.endSec ?? null,
      tagId: e.tagId,
      sourceKey: e.sourceKey || "user",
      sourceRunId: e.sourceRunId ?? null,
      confidence: e.confidence ?? null,
      ...t ? {} : {
        kind: e.kind || "tag",
        refId: e.refId ?? null,
        payloadJson: e.payloadJson ?? null,
        title: e.title ?? null,
        colorHint: e.colorHint ?? null,
        imageBlobId: e.imageBlobId ?? null,
        createdAt: e.createdAt,
        fieldProvenance: e.fieldProvenance || []
      },
      ...t ? { reviewState: e.reviewState } : {}
    }
  };
}
function jt(e, t = !0) {
  return {
    type: "segments",
    segments: (e || []).map((n) => ({
      identity: Jo(n, t),
      values: {
        startSec: n.startSec,
        endSec: n.endSec ?? null,
        tagId: n.tagId,
        sourceKey: n.sourceKey || "user",
        sourceRunId: n.sourceRunId ?? null,
        confidence: n.confidence ?? null,
        ...t ? {} : {
          kind: n.kind || "tag",
          refId: n.refId ?? null,
          payloadJson: n.payloadJson ?? null,
          title: n.title ?? null,
          colorHint: n.colorHint ?? null,
          imageBlobId: n.imageBlobId ?? null,
          createdAt: n.createdAt,
          fieldProvenance: n.fieldProvenance || []
        },
        ...t ? { reviewState: n.reviewState } : {}
      }
    }))
  };
}
function Fr(e, t) {
  return {
    type: "incorrectExamples",
    collected: t,
    entries: (e || []).map(({ segment: n, result: o, example: i }) => ({
      exampleId: (o == null ? void 0 : o.exampleId) ?? (i == null ? void 0 : i.id) ?? null,
      originalIdentity: Jo(n),
      collectedIdentity: {
        itemId: (o == null ? void 0 : o.itemId) ?? (i == null ? void 0 : i.itemId) ?? null,
        nativeSegmentId: (o == null ? void 0 : o.nativeSegmentId) ?? null,
        published: (o == null ? void 0 : o.nativeSegmentId) != null,
        revision: (o == null ? void 0 : o.revision) ?? null
      }
    }))
  };
}
function Vr(e) {
  return {
    type: "performerSlots",
    targets: (e || []).map((t) => ({
      identity: {
        itemId: t.itemId ?? null,
        nativeSegmentId: t.segmentId ?? null
      },
      revision: t.revision,
      assignments: (t.slots || []).map((n) => ({
        slotDefinitionId: n.slotDefinitionId,
        performerId: n.performerId ?? null
      }))
    }))
  };
}
function ns(e, t) {
  return (e || []).filter((n) => n.segmentId === t).sort((n, o) => n.sortOrder - o.sortOrder || String(n.slotDefinitionId).localeCompare(String(o.slotDefinitionId)));
}
function rs(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e || []) {
    const o = t.get(n.segmentId);
    o ? o.push(n) : t.set(n.segmentId, [n]);
  }
  for (const n of t.values())
    n.sort((o, i) => o.sortOrder - i.sortOrder || String(o.slotDefinitionId).localeCompare(String(i.slotDefinitionId)));
  return t;
}
function Yo(e) {
  if (!(e != null && e.length)) return "not-applicable";
  const t = e.filter((n) => Number(n.performerId) > 0).length;
  return t === 0 ? "empty" : t === e.length ? "complete" : "partial";
}
function Cc(e, t) {
  const n = (t || []).map((i) => ns(e, i.id));
  if (n.length === 0 || n.some((i) => i.length === 0)) return null;
  const o = (i) => i.map((a) => JSON.stringify({
    label: Ot(a),
    genderHints: [...a.genderHints || []].sort(),
    allowSamePerformerInMultipleSlots: a.allowSamePerformerInMultipleSlots === !0
  })).join("|");
  return n.every((i) => o(i) === o(n[0])) ? n : null;
}
function $c(e, t) {
  return new Set((t || []).map((n) => n.tagId)).size !== 1 ? null : Cc(e, t);
}
function Tc({ mergeable: e, reviewable: t, tagEditable: n = !1, slotsEditable: o }) {
  const i = [
    e ? "merged (R)" : null,
    n ? "retagged (Q)" : null,
    t ? "approved (Z)" : null,
    t ? "rejected (X)" : null,
    o ? "assigned performers (G)" : null
  ].filter(Boolean);
  return i.length === 0 ? "Choose one segment to edit it." : i.length === 1 ? `Selected segments can be ${i[0]}.` : `Selected segments can be ${i.slice(0, -1).join(", ")} or ${i.at(-1)}.`;
}
function lg(e, t) {
  return Yo(ns(e, t));
}
function Ot(e) {
  return String((e == null ? void 0 : e.label) || "").trim() || `Slot ${Math.max(0, Number(e == null ? void 0 : e.sortOrder) || 0) + 1}`;
}
function Rc(e, t) {
  const n = (d) => Ot(d).trim().toLocaleLowerCase().replaceAll(/\s+/g, " "), o = (d, c) => (Number(d.sortOrder) || 0) - (Number(c.sortOrder) || 0) || String(d.id).localeCompare(String(c.id)), i = (d) => {
    const c = /* @__PURE__ */ new Map();
    for (const u of d || []) {
      const m = n(u);
      c.has(m) || c.set(m, []), c.get(m).push(u);
    }
    return c;
  }, a = i(e), s = i(t), l = [];
  for (const [d, c] of a) {
    const u = s.get(d);
    if (!u || c.length !== u.length)
      continue;
    const m = [...c].sort(o), f = [...u].sort(o);
    m.forEach((h, g) => l.push({
      sourceSlotDefinitionId: h.id,
      derivedSlotDefinitionId: f[g].id
    }));
  }
  return l;
}
function Ec(e, t, n) {
  if (!e || (e.slotMappings || []).length > 0)
    return e;
  const o = Rc(t, n);
  return o.length === 0 ? e : { ...e, slotMappings: o };
}
function Gr(e, t, n, o) {
  var s;
  const i = (s = t == null ? void 0 : t[n]) == null ? void 0 : s[o], a = new Set((t || []).filter((l, d) => d !== n).map((l) => l[o]).filter(Boolean));
  return (e || []).filter((l) => l.id === i || !a.has(l.id));
}
function Ac(e) {
  const t = Ot(e), n = Number(e == null ? void 0 : e.performerId), o = n > 0, i = String((e == null ? void 0 : e.performerName) || "").trim(), a = o ? i || `Performer ${n}` : "Unfilled", s = ((e == null ? void 0 : e.genderHints) || []).map(to).filter(Boolean);
  return {
    label: t,
    performer: a,
    filled: o,
    title: `${t}${s.length ? ` (${s.join("/")})` : ""}: ${a}`
  };
}
function to(e) {
  const t = String(e || "").trim().toLowerCase().replaceAll("_", " ");
  return t ? `${t[0].toUpperCase()}${t.slice(1)}` : "";
}
function Jr(e) {
  const t = { unreviewed: 0, approved: 0, rejected: 0 };
  for (const n of e)
    Object.hasOwn(t, n.reviewState) && (t[n.reviewState] += 1);
  return t;
}
function Xi(e) {
  const t = [], n = [...e.segments].sort((a, s) => a.startSec - s.startSec || a.id - s.id).map((a) => {
    const s = Number(a.startSec) || 0, l = a.endSec == null ? s : Number(a.endSec), d = Number.isFinite(l) ? Math.max(s, l) : s;
    let c = t.findIndex((u) => u.end <= s && u.start !== s);
    return c < 0 && (c = t.length), t[c] = { start: s, end: d }, { segment: a, track: c };
  }), { segments: o, ...i } = e;
  return {
    ...i,
    markers: n,
    counts: Jr(o),
    trackCount: Math.max(1, t.length)
  };
}
function Mc(e) {
  const t = e.map(Ot), n = /* @__PURE__ */ new Map();
  for (const i of t) n.set(i, (n.get(i) || 0) + 1);
  const o = /* @__PURE__ */ new Map();
  return new Map(e.map((i, a) => {
    const s = t[a], l = (o.get(s) || 0) + 1;
    return o.set(s, l), [String(i.slotDefinitionId), n.get(s) > 1 ? `${s} ${l}` : s];
  }));
}
function Dc(e, t) {
  const n = e.segments.map((l) => {
    const d = t.get(l.id) || [], u = d.length > 0 && d.every((m) => Number(m.performerId) > 0) ? d.map((m) => `${m.slotDefinitionId}:${Number(m.performerId)}`).join("|") : null;
    return { segment: l, slots: d, signature: u };
  }), o = [...new Set(n.map((l) => l.signature).filter(Boolean))];
  if (o.length === 0)
    return [Xi({ ...e, performerLabel: null, performers: [], performerAssignments: [] })];
  const i = o.map((l) => n.find((d) => d.signature === l).slots), a = new Set((i[0] || []).filter((l) => i.every((d) => d.some((c) => String(c.slotDefinitionId) === String(l.slotDefinitionId) && Number(c.performerId) === Number(l.performerId)))).map((l) => String(l.slotDefinitionId))), s = /* @__PURE__ */ new Map();
  for (const l of n) {
    const d = l.signature || "unfilled";
    if (!s.has(d))
      if (!l.signature)
        s.set(d, {
          ...e,
          key: `${e.key}:performers:unfilled`,
          performerLabel: "Unfilled performer slots",
          performers: [],
          performerAssignments: [],
          segments: []
        });
      else {
        const c = Mc(l.slots), u = l.slots.filter((b) => !a.has(String(b.slotDefinitionId))), m = o.length === 1 ? l.slots : u, f = m.map((b) => `${c.get(String(b.slotDefinitionId))} · ${b.performerName || `Performer ${b.performerId}`}`).join(" · "), h = [...new Map(m.map((b) => [
          Number(b.performerId),
          { id: Number(b.performerId), name: b.performerName || `Performer ${b.performerId}` }
        ])).values()], g = l.slots.map((b) => ({
          slotDefinitionId: String(b.slotDefinitionId),
          label: c.get(String(b.slotDefinitionId)),
          performer: {
            id: Number(b.performerId),
            name: b.performerName || `Performer ${b.performerId}`
          }
        }));
        s.set(d, {
          ...e,
          key: `${e.key}:performers:${d}`,
          performerLabel: f,
          performers: h,
          performerAssignments: g,
          segments: []
        });
      }
    s.get(d).segments.push(l.segment);
  }
  return [...s.values()].sort((l, d) => +(l.performerLabel === "Unfilled performer slots") - +(d.performerLabel === "Unfilled performer slots") || l.performerLabel.localeCompare(d.performerLabel) || l.key.localeCompare(d.key)).map(Xi);
}
function kn(e, t = [], n = []) {
  const o = /* @__PURE__ */ new Map();
  for (const [s, l] of t.entries())
    for (const d of l.tags || [])
      o.set(d.tagId, {
        segmentGroupId: l.id,
        segmentGroupName: l.name,
        segmentGroupColor: l.color ?? null,
        segmentGroupSortOrder: s,
        segmentGroupTagSortOrder: d.sortOrder,
        tagSortName: d.tagSortName || null
      });
  const i = /* @__PURE__ */ new Map();
  for (const s of e) {
    const l = s.tagName || "Tag segment", d = s.tagId == null ? `name:${l}` : `tag:${s.tagId}`;
    if (!i.has(d)) {
      const u = o.get(s.tagId);
      i.set(d, {
        key: d,
        tagId: s.tagId,
        label: l,
        // A segment shown with a new tag has no sort name yet; the group catalog knows it.
        tagSortName: s.tagSortName || (u == null ? void 0 : u.tagSortName) || null,
        segmentGroupId: (u == null ? void 0 : u.segmentGroupId) ?? null,
        segmentGroupName: (u == null ? void 0 : u.segmentGroupName) ?? null,
        segmentGroupColor: (u == null ? void 0 : u.segmentGroupColor) ?? null,
        segmentGroupSortOrder: (u == null ? void 0 : u.segmentGroupSortOrder) ?? Number.MAX_SAFE_INTEGER,
        segmentGroupTagSortOrder: (u == null ? void 0 : u.segmentGroupTagSortOrder) ?? Number.MAX_SAFE_INTEGER,
        segments: []
      });
    }
    i.get(d).segments.push(s);
  }
  const a = /* @__PURE__ */ new Map();
  for (const s of n || [])
    a.has(s.segmentId) || a.set(s.segmentId, []), a.get(s.segmentId).push(s);
  for (const s of a.values())
    s.sort((l, d) => l.sortOrder - d.sortOrder || String(l.slotDefinitionId).localeCompare(String(d.slotDefinitionId)));
  return [...i.values()].sort((s, l) => s.segmentGroupSortOrder - l.segmentGroupSortOrder || s.segmentGroupTagSortOrder - l.segmentGroupTagSortOrder || (s.tagSortName || s.label).localeCompare(l.tagSortName || l.label, void 0, {
    sensitivity: "base"
  }) || s.key.localeCompare(l.key)).flatMap((s) => Dc(s, a));
}
function Qo(e) {
  var n;
  const t = [];
  for (const o of e) {
    const i = o.segmentGroupId == null ? "ungrouped" : `group:${o.segmentGroupId}`;
    let a = t.at(-1);
    (!a || a.key !== i) && (a = {
      key: i,
      id: o.segmentGroupId,
      name: o.segmentGroupName || "Ungrouped",
      color: o.segmentGroupColor ?? null,
      lanes: [],
      counts: { unreviewed: 0, approved: 0, rejected: 0 }
    }, t.push(a)), a.lanes.push(o);
    for (const s of Rt)
      a.counts[s] += Number((n = o.counts) == null ? void 0 : n[s]) || 0;
  }
  return t;
}
function os(e) {
  return (e || []).some((t) => t.id != null);
}
const Oc = {
  group: 38,
  lane: 33,
  segment: 41
};
function Pc(e, t = []) {
  const n = new Set(t || []), o = [];
  let i = 0;
  const a = (s) => {
    const l = Oc[s.kind];
    o.push({ ...s, top: i, height: l }), i += l;
  };
  for (const s of e || [])
    if (a({ kind: "group", key: `${s.key}:header`, group: s }), !n.has(s.key))
      for (const l of s.lanes || []) {
        a({ kind: "lane", key: `${l.key}:label`, group: s, lane: l });
        for (const d of l.markers || [])
          a({ kind: "segment", key: `segment:${d.segment.id}`, group: s, lane: l, segment: d.segment });
      }
  return { rows: o, height: i };
}
function is(e, t, n, o = 240) {
  const i = Math.max(0, Number(t) - o), a = Math.max(i, Number(t) + Math.max(0, Number(n)) + o);
  return (e || []).filter((s) => s.top + s.height >= i && s.top <= a);
}
function Lc(e, t = [], n = !0) {
  const o = new Set(t || []), i = [];
  let a = 0;
  const s = (l, d) => {
    i.push({ ...l, top: a, height: d }), a += d;
  };
  for (const l of e || [])
    if (n && s({ kind: "group", key: `header:${l.key}`, group: l }, 32), !o.has(l.key))
      for (const [d, c] of (l.lanes || []).entries()) {
        const u = Math.max(1.75, c.trackCount * 1.25 + 0.5) * 16;
        s({ kind: "lane", key: c.key, group: l, lane: c, laneIndex: d }, u);
      }
  return { rows: i, height: a };
}
function jc(e, t) {
  const n = new Set(t || []), o = (e || []).map((i) => {
    const a = (i.markers || []).filter(({ segment: s }) => n.has(s.id));
    return a.length === 0 ? null : {
      ...i,
      selectedCount: a.length,
      counts: Jr(a.map(({ segment: s }) => s)),
      markers: a
    };
  }).filter(Boolean);
  return Qo(o).map((i) => {
    const a = i.lanes.flatMap((s) => s.markers.map(({ segment: l }) => l));
    return {
      ...i,
      selectedCount: a.length,
      counts: Jr(a)
    };
  });
}
function as(e, { nativeOnly: t = !1 } = {}) {
  const n = (e || []).flatMap((i) => i.lanes || []);
  if (n.length !== 1 || (n[0].markers || []).length < 2) return null;
  const o = n[0].markers.map(({ segment: i }) => i).sort((i, a) => i.startSec - a.startSec || (i.nativeSegmentId ?? i.itemId ?? i.id) - (a.nativeSegmentId ?? a.itemId ?? a.id));
  return t && o.some((i) => i.nativeSegmentId == null) || !t && new Set(o.map((i) => i.nativeSegmentId != null ? "native" : "extension")).size !== 1 ? null : {
    lane: n[0],
    segments: o,
    startSec: o[0].startSec,
    endSec: Math.max(...o.map((i) => i.endSec ?? i.startSec))
  };
}
function Zi(e, t) {
  const n = new Set(t.removedSegmentIds || []), o = new Set(t.removedItemIds || []), i = t.survivor, a = (e.segments || []).filter((c) => !n.has(c.id)).map((c) => c.id === i.id ? { ...c, ...i } : c);
  a.some((c) => c.id === i.id) || a.push(i);
  const s = t.performerSlots == null ? e.performerSlots : (e.performerSlots || []).filter((c) => c.segmentId !== i.id && !n.has(c.segmentId)).concat(t.performerSlots), l = { ...e.performerSlotRevisions || {} };
  t.performerSlotRevisions != null && (delete l[i.id], n.forEach((c) => delete l[c]), Object.assign(l, t.performerSlotRevisions));
  const d = { ...e.itemMetadata || {} };
  return t.itemMetadata != null && (i.itemId != null && delete d[i.itemId], o.forEach((c) => delete d[c]), Object.assign(d, t.itemMetadata)), {
    ...e,
    segments: a,
    performerSlots: s,
    performerSlotRevisions: l,
    itemMetadata: d,
    approvedSetVersion: t.approvedSetVersion ?? e.approvedSetVersion
  };
}
function fn(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => t === "ungrouped" || /^group:\d+$/.test(t)))] : [];
}
function hr(e) {
  return e.performerLabel && e.performerLabel !== "Unfilled performer slots" ? `${e.label} · ${e.performerLabel}` : e.label;
}
function Fc(e) {
  return String(e || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((t) => {
    var n;
    return (n = t[0]) == null ? void 0 : n.toUpperCase();
  }).join("") || "?";
}
function vr({ performer: e, compact: t = !1, tooltip: n = null }) {
  const o = Number(e == null ? void 0 : e.id) > 0;
  return r("span", {
    title: n || void 0,
    "aria-label": n || void 0,
    className: `relative flex shrink-0 items-center justify-center overflow-hidden rounded-full border bg-muted font-semibold text-secondary ${t ? "h-[1.125rem] w-[1.125rem] border-border text-[7px]" : `h-6 w-6 justify-self-end text-[8px] ${o ? "border-border" : "border-dashed border-amber-500/50"}`}`
  }, [
    r("span", {
      key: "fallback",
      "aria-hidden": "true",
      className: "flex h-full w-full items-center justify-center"
    }, o ? Fc(e.name) : "—"),
    o ? r("img", {
      key: "image",
      src: `/api/performers/${e.id}/image?max=64`,
      alt: "",
      loading: "lazy",
      className: "absolute inset-0 h-full w-full object-cover",
      onError: (i) => {
        i.currentTarget.style.display = "none";
      }
    }) : null
  ]);
}
function ss({ assignments: e, className: t = "" }) {
  return r("span", {
    className: `grid items-center gap-x-3 gap-y-1.5 ${t}`,
    style: { gridTemplateColumns: "minmax(4.5rem, auto) minmax(0, 1fr) 1.5rem" }
  }, (e || []).flatMap((n) => {
    var o;
    return [
      r("span", {
        key: `${n.key}:slot`,
        className: "truncate text-[10px] font-semibold uppercase tracking-wide text-secondary"
      }, n.label),
      r("span", {
        key: `${n.key}:performer`,
        className: "min-w-0 truncate text-xs text-foreground",
        title: n.title,
        "aria-label": n.title
      }, ((o = n.performer) == null ? void 0 : o.name) || "Unfilled"),
      r(vr, {
        key: `${n.key}:avatar`,
        performer: n.performer
      })
    ];
  }));
}
function no({ performers: e, performerAssignments: t, interactive: n = !0 }) {
  const o = me(null), i = `performer-slots-${Ja()}`, [a, s] = B(null);
  function l() {
    var h;
    const c = (h = o.current) == null ? void 0 : h.getBoundingClientRect();
    if (!c) return;
    const u = Math.max(0, Math.min(256, window.innerWidth - 16)), m = Math.min(window.innerHeight - 16, Math.max(48, ((t == null ? void 0 : t.length) || 0) * 36 + 16)), f = window.innerHeight - c.bottom;
    s({
      left: Math.max(8, Math.min(window.innerWidth - u - 8, c.right - u)),
      top: f >= m + 8 ? c.bottom + 4 : Math.max(8, c.top - m - 4),
      width: u
    });
  }
  he(() => {
    if (a)
      return window.addEventListener("scroll", l, !0), window.addEventListener("resize", l), () => {
        window.removeEventListener("scroll", l, !0), window.removeEventListener("resize", l);
      };
  }, [a != null, t == null ? void 0 : t.length]);
  const d = (t || []).map((c) => `${c.label}: ${c.performer.name}`).join(", ") || "Performer assignments";
  return n ? r("span", {
    ref: o,
    tabIndex: 0,
    className: "relative ml-auto flex shrink-0 -space-x-1 rounded-full focus:outline-none focus:ring-2 focus:ring-accent",
    "aria-label": d,
    "aria-describedby": i,
    onMouseEnter: l,
    onMouseLeave: () => s(null),
    onFocus: l,
    onBlur: () => s(null),
    onKeyDown: (c) => {
      c.key === "Escape" && s(null);
    }
  }, [
    ...e.slice(0, 3).map((c) => r(vr, {
      key: c.id,
      performer: c,
      compact: !0
    })),
    a ? bl(r("span", {
      id: i,
      role: "tooltip",
      className: "pointer-events-none fixed z-[100] overflow-y-auto rounded-md border border-border bg-card p-2 text-left shadow-xl",
      style: { ...a, maxHeight: "calc(100vh - 1rem)" }
    }, r(ss, {
      assignments: (t || []).map((c) => ({
        ...c,
        key: c.slotDefinitionId
      }))
    })), document.body) : null
  ]) : r("span", {
    className: "ml-auto flex shrink-0 -space-x-1",
    "aria-label": d,
    title: d
  }, e.slice(0, 3).map((c) => r(vr, {
    key: c.id,
    performer: c,
    compact: !0
  })));
}
function Gc(e, t) {
  const n = new Set(fn(t));
  return (e || []).filter((o) => !n.has(o.segmentGroupId == null ? "ungrouped" : `group:${o.segmentGroupId}`));
}
function ls(e, t) {
  return t ? fn(e).filter((n) => n !== t) : fn(e);
}
function Bc(e, t) {
  const n = fn(t), o = new Set(fn(e));
  return n.length > 0 && n.every((i) => o.has(i)) ? [] : n;
}
function Kt(e, t) {
  const n = (e || []).find((o) => o.markers.some((i) => i.segment.id === t));
  return n ? n.segmentGroupId == null ? "ungrouped" : `group:${n.segmentGroupId}` : null;
}
function ea(e, t, n) {
  const o = Number(n);
  if (!Number.isFinite(o)) return 0;
  const i = (l) => {
    const d = Number(l.segment.startSec) || 0, c = l.segment.endSec == null ? d : Number(l.segment.endSec), u = Number.isFinite(c) && c >= d ? c : d, m = d <= o && u >= o, f = m ? 0 : Math.min(Math.abs(o - d), Math.abs(o - u));
    return { contains: m, distance: f, duration: u - d, start: d };
  }, a = i(e), s = i(t);
  return Number(s.contains) - Number(a.contains) || (a.contains && s.contains ? s.duration - a.duration : a.distance - s.distance) || a.start - s.start || e.segment.id - t.segment.id;
}
function Mo(e, t, n, o = null) {
  var u, m, f, h, g, b;
  const i = e.findIndex((x) => x.markers.some((C) => C.segment.id === t));
  if (i < 0) {
    const x = [...((u = e[0]) == null ? void 0 : u.markers) || []];
    return o != null && Number.isFinite(Number(o)) && x.sort((C, p) => ea(C, p, o)), ((m = x[0]) == null ? void 0 : m.segment) ?? null;
  }
  const a = e[i], s = a.markers.findIndex((x) => x.segment.id === t);
  if (n === "left" || n === "right") {
    const x = n === "left" ? -1 : 1, C = Math.min(a.markers.length - 1, Math.max(0, s + x));
    return ((f = a.markers[C]) == null ? void 0 : f.segment) ?? null;
  }
  const l = Math.min(e.length - 1, Math.max(0, i + (n === "up" ? -1 : 1))), d = Number((h = a.markers[s]) == null ? void 0 : h.segment.startSec) || 0, c = o != null && Number.isFinite(Number(o));
  return l === i ? ((g = a.markers[s]) == null ? void 0 : g.segment) ?? null : ((b = [...e[l].markers].sort(c ? (x, C) => ea(x, C, Number(o)) : (x, C) => Math.abs(x.segment.startSec - d) - Math.abs(C.segment.startSec - d) || x.segment.startSec - C.segment.startSec || x.segment.id - C.segment.id)[0]) == null ? void 0 : b.segment) ?? null;
}
function _c(e, t, n) {
  const o = (e || []).find((a) => a.markers.some((s) => s.segment.id === t));
  if (!o) return null;
  const i = Mo([o], t, n);
  return i ? { segment: i, segmentIds: o.markers.map((a) => a.segment.id) } : null;
}
function Kc(e, t, n) {
  if (!Array.isArray(e) || e.length === 0) return null;
  const o = e.indexOf(t);
  return o < 0 ? e[0] : e[Math.min(e.length - 1, Math.max(0, o + n))];
}
function Uc(e, t, n) {
  return !Array.isArray(e) || e.length === 0 ? null : e.includes(t) ? t : e.includes(n) ? n : e[0];
}
function zc(e, t) {
  const n = Number(e);
  if (!Number.isFinite(n)) return [];
  const o = t == null ? null : Number(t);
  if (!Number.isFinite(o) || o <= n) return [ra(n)];
  const i = o - n, a = i < 30 ? [4] : i < 60 ? [4, 20] : i < 120 ? [4, 20, 50] : [4, 20, 50, 100], s = Math.max(n, o - 1e-3);
  return [...new Set(a.map((l) => ra(Math.min(s, n + l))))];
}
function Hc(e, t) {
  const n = Array.isArray(e) ? e.filter(Boolean) : [], o = new Set(
    (Array.isArray(t) ? t : []).map((s) => s == null ? void 0 : s.itemId).filter((s) => s != null)
  ), i = (s) => (s == null ? void 0 : s.itemId) != null && o.has(s.itemId);
  return {
    action: n.length > 0 && n.every(i) ? "remove" : "collect",
    segments: n
  };
}
function qc(e, t) {
  return (t == null ? void 0 : t.collected) === (e === "collect");
}
function mn(e, t) {
  if (!e || !t) return e;
  const n = new Set(t.removedSegmentIds || []), o = new Map(
    (t.identityChanges || []).map((u) => [u.previousId, u.currentId])
  ), i = new Map(
    [...t.upsertedSegments || [], ...t.upsertedBasicSegments || []].map((u) => [u.id, u])
  ), a = (e.segments || []).filter((u) => !n.has(u.id)).map((u) => i.has(u.id) ? { ...u, ...i.get(u.id) } : u), s = new Set(a.map((u) => u.id));
  for (const u of i.values())
    s.has(u.id) || a.push(u);
  a.sort((u, m) => Number(u.startSec) - Number(m.startSec) || String(u.key || "").localeCompare(String(m.key || "")));
  const l = t.performerSlots != null ? new Set(i.keys()) : /* @__PURE__ */ new Set(), d = (e.performerSlots || []).filter((u) => !n.has(u.segmentId) || o.has(u.segmentId)).map((u) => o.has(u.segmentId) ? { ...u, segmentId: o.get(u.segmentId) } : u).filter((u) => !l.has(u.segmentId));
  t.performerSlots != null && d.push(...t.performerSlots);
  const c = {};
  for (const [u, m] of Object.entries(
    e.performerSlotRevisions || {}
  )) {
    const f = Number(u);
    if (n.has(f) && !o.has(f)) continue;
    const h = o.get(f) ?? f;
    l.has(h) || (c[h] = m);
  }
  return t.performerSlotRevisions != null && Object.assign(c, t.performerSlotRevisions), {
    ...e,
    approvedSetVersion: t.approvedSetVersion || e.approvedSetVersion,
    segments: a,
    performerSlots: d,
    performerSlotRevisions: c
  };
}
function ta(e, t, n) {
  const o = Array.isArray(e) ? e : [];
  if (!n) return o;
  const i = new Set(
    (Array.isArray(t) ? t : []).map((a) => a == null ? void 0 : a.itemId).filter((a) => a != null)
  );
  return i.size === 0 ? o : o.filter((a) => (a == null ? void 0 : a.itemId) == null || !i.has(a.itemId));
}
function Wc(e) {
  if (!Array.isArray(e)) return [];
  const t = [], n = /* @__PURE__ */ new Map();
  for (const o of e) {
    if (!o) continue;
    const i = String(o.tagName || "").trim() || "Tag segment";
    let a = n.get(i);
    a || (a = { tagName: i, examples: [] }, n.set(i, a), t.push(a)), a.examples.push(o);
  }
  return t;
}
async function Vc(e, t) {
  if (!Array.isArray(t) || t.length === 0)
    throw new Error("Collect at least one incorrect example before exporting.");
  const n = document.createElement("video");
  n.preload = "auto", n.muted = !0, n.playsInline = !0, n.style.cssText = "position:fixed;width:1px;height:1px;left:-10000px;top:-10000px;opacity:0;pointer-events:none", document.body.append(n);
  try {
    if (n.src = `/api/stream/video/${encodeURIComponent(e)}`, await na(n, "loadeddata"), !n.videoWidth || !n.videoHeight)
      throw new Error("The video has no decodable image frames.");
    const o = document.createElement("canvas");
    o.width = n.videoWidth, o.height = n.videoHeight;
    const i = o.getContext("2d");
    if (!i)
      throw new Error("This browser cannot capture video frames.");
    const a = [], s = [];
    for (const [l, d] of t.entries()) {
      const c = [], u = zc(
        d.startSec,
        d.endSec
      );
      for (const [m, f] of u.entries()) {
        Math.abs(n.currentTime - f) > 5e-4 && (n.currentTime = f, await na(n, "seeked")), i.drawImage(n, 0, 0, o.width, o.height);
        const h = await Jc(o), g = `example-${l + 1}-frame-${m + 1}`;
        c.push({ fieldName: g, timestampSec: f }), s.push({
          fieldName: g,
          file: new File(
            [h],
            `${g}.jpg`,
            { type: "image/jpeg" }
          )
        });
      }
      a.push({
        exampleId: d.id,
        expectedExampleRevision: d.revision,
        expectedRepresentationRevision: d.representationRevision,
        frames: c
      });
    }
    return { captures: a, files: s };
  } finally {
    n.pause(), n.removeAttribute("src"), n.load(), n.remove();
  }
}
function na(e, t) {
  return t === "loadedmetadata" && e.readyState >= 1 || t === "loadeddata" && e.readyState >= 2 ? Promise.resolve() : new Promise((n, o) => {
    const i = setTimeout(
      () => l(
        o,
        new Error("Timed out while reading video frames.")
      ),
      3e4
    ), a = () => l(n), s = () => l(
      o,
      new Error("The video could not be decoded for frame capture.")
    ), l = (d, c) => {
      clearTimeout(i), e.removeEventListener(t, a), e.removeEventListener("error", s), d(c);
    };
    e.addEventListener(t, a, { once: !0 }), e.addEventListener("error", s, { once: !0 });
  });
}
function Jc(e) {
  return new Promise((t, n) => {
    e.toBlob(
      (o) => o ? t(o) : n(new Error("The browser could not encode a JPEG frame.")),
      "image/jpeg",
      0.95
    );
  });
}
function ra(e) {
  return Math.round(e * 1e3) / 1e3;
}
const Yc = 300, oa = 1, Qc = 8, ia = Object.freeze({ pointer: "pointer", keyboard: "keyboard" });
function Xc({ enabled: e, trigger: t, additive: n = !1, rangeSegmentIds: o = null }) {
  return !e || n || Array.isArray(o) && o.length > 0 ? null : t === ia.pointer ? "now" : t === ia.keyboard ? "delayed" : null;
}
function Zc(e, t) {
  const n = Number(t);
  return !e || !Number.isFinite(n) ? null : n < e.startSec - oa ? "moved" : e.endSec == null ? null : n > e.endSec + oa ? "moved" : n >= e.endSec ? "end" : null;
}
function eu({
  seek: e,
  pause: t,
  delayMs: n = Yc,
  setTimer: o = (a, s) => setTimeout(a, s),
  clearTimer: i = (a) => clearTimeout(a)
}) {
  let a = null, s = null, l = !1, d = 0;
  function c() {
    a != null && i(a), a = null;
  }
  function u(m) {
    s = { startSec: Number(m.startSec), endSec: m.endSec == null ? null : Number(m.endSec) }, l = !1, d = 0, e(s.startSec, !0);
  }
  return {
    /** Applies one selection. `start` comes from `playOnSelectStart`. */
    select(m, f) {
      if (c(), s = null, !(!m || !f)) {
        if (f === "now") {
          u(m);
          return;
        }
        t(), e(Number(m.startSec), !1), a = o(() => {
          a = null, u(m);
        }, n);
      }
    },
    /** Stops a waiting play and releases playback, for transport input, deselection or leaving. */
    cancel() {
      c(), s = null;
    },
    /** Follows the player's time and pauses at the end of the segment that a selection played. */
    timeUpdate(m) {
      if (!s) return;
      const f = Zc(s, m);
      if (!l) {
        if (f === "moved") {
          d += 1, d >= Qc && (s = null);
          return;
        }
        l = !0;
      }
      f === "end" ? (s = null, t()) : f === "moved" && (s = null);
    },
    /** Whether a play is still waiting for the keys to settle. */
    get pending() {
      return a != null;
    }
  };
}
const tu = Object.freeze({ playOnSelect: !1 });
function Do(e) {
  return { playOnSelect: (e == null ? void 0 : e.playOnSelect) === !0 };
}
async function ds(e) {
  return Do(
    await re("/preferences/playback", e ? { signal: e } : void 0)
  );
}
async function nu(e) {
  return Do(await re("/preferences/playback", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Do(e))
  }));
}
function dg(e, t, n) {
  const o = new Set(t || []);
  return {
    ...e,
    segments: (e.segments || []).map((i) => o.has(i.id) ? { ...i, ...n } : i).sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function ru(e, t) {
  return {
    ...e,
    segments: [...e.segments || [], t].sort((n, o) => n.startSec - o.startSec || n.id - o.id)
  };
}
function cg(e, t) {
  const n = new Set(t || []);
  return {
    ...e,
    segments: (e.segments || []).filter((o) => !n.has(o.id))
  };
}
function ug(e, t, n) {
  const o = new Map((t || []).map((i) => [i.id, i]));
  return {
    ...e,
    segments: (e.segments || []).map((i) => {
      const a = o.get(i.id);
      return a ? n.reduce((s, l) => ({ ...s, [l]: a[l] }), i) : i;
    }).sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function mg(e, t) {
  const n = t || [], o = new Set((e.segments || []).map((i) => i.id));
  return {
    ...e,
    segments: [
      ...e.segments || [],
      ...n.filter((i) => !o.has(i.id))
    ].sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function Bn(e, t, n, o) {
  const i = (n || []).map((d) => ({ ...d, segmentId: t })), a = e.performerSlots || [], s = a.findIndex((d) => d.segmentId === t), l = a.filter((d) => d.segmentId !== t);
  return l.splice(s < 0 ? l.length : s, 0, ...i), {
    ...e,
    performerSlots: l,
    performerSlotRevisions: o == null ? e.performerSlotRevisions : { ...e.performerSlotRevisions || {}, [t]: o }
  };
}
function ko(e, t) {
  const n = e.performerSlots || [], o = e.performerSlotRevisions || {};
  if (!n.some((s) => s.segmentId === t) && !(t in o)) return e;
  const { [t]: i, ...a } = o;
  return {
    ...e,
    performerSlots: n.filter((s) => s.segmentId !== t),
    performerSlotRevisions: a
  };
}
function ou(e, t) {
  const n = [...t || []].sort((s, l) => s.startSec - l.startSec || s.id - l.id), o = n[0];
  if (!o) return e;
  const i = new Set(n.slice(1).map((s) => s.id)), a = {
    ...o,
    startSec: n[0].startSec,
    endSec: Math.max(...n.map((s) => s.endSec ?? s.startSec)),
    sourceKey: "user",
    sourceRunId: null,
    confidence: null,
    isDerived: !1
  };
  return {
    ...e,
    segments: (e.segments || []).filter((s) => !i.has(s.id)).map((s) => s.id === o.id ? a : s).sort((s, l) => s.startSec - l.startSec || s.id - l.id)
  };
}
function Un(e, t) {
  return !e || !t ? !1 : e.itemId != null && e.itemId === t.itemId || e.nativeSegmentId != null && e.nativeSegmentId === t.nativeSegmentId ? !0 : e.id != null && e.id === t.id;
}
function ro(e, t) {
  return (e || []).some((n) => (t || []).some((o) => Un(n, o)));
}
function ft(e) {
  return { id: e.id, itemId: e.itemId ?? null, nativeSegmentId: e.nativeSegmentId ?? null };
}
function cs(e, t) {
  return (e || []).find((n) => Un(t, n)) || null;
}
function us(e) {
  var t;
  return ((t = e.running) == null ? void 0 : t.lockId) ?? null;
}
function iu(e, t) {
  var n;
  return ((n = e.running) == null ? void 0 : n.kind) === t;
}
function gg(e) {
  return e.running != null || e.queued.length > 0;
}
const au = /* @__PURE__ */ new Set(["segment", "split", "create", "duplicate", "review", "held-tag"]);
function Xo(e) {
  return e.running ? [e.running, ...e.queued] : e.queued;
}
function Oo(e) {
  return Xo(e).some((t) => t.kind === "create" || t.kind === "duplicate");
}
function Fn(e) {
  return Xo(e).some((t) => !au.has(t.kind));
}
function zr(e) {
  return e != null && e.itemId == null && e.nativeSegmentId == null && e.id < 0;
}
function su(e, t) {
  if (Fn(e) || (t || []).some(zr)) return !0;
  const n = (t || []).map(ft);
  return Xo(e).some((o) => ro(o.targets, n));
}
const aa = Object.freeze({ running: null, queued: Object.freeze([]), lastFailure: null });
function Br(e) {
  return Object.freeze({
    id: e.id,
    kind: e.kind,
    lockId: e.lockId,
    targets: e.targets,
    exclusive: e.exclusive,
    meta: e.meta
  });
}
function lu({ getContext: e = () => ({}), drainAfterSettle: t = !0 } = {}) {
  let n = 1, o = null, i = [], a = null, s = !1, l = 0, d = 0;
  const c = () => !t && d < l, u = /* @__PURE__ */ new Map();
  let m = aa;
  const f = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set();
  let g = [];
  function b() {
    m = o == null && i.length === 0 && a == null ? aa : Object.freeze({
      running: o ? Br(o) : null,
      queued: Object.freeze(i.map(Br)),
      lastFailure: a
    });
    for (const y of [...h]) y();
    if (o == null && i.length === 0) {
      const y = g;
      g = [];
      for (const M of y) M();
    }
  }
  function x(y, M) {
    f.set(y.id, M.status), y.resolve(M);
  }
  function C(y) {
    if (y.dependsOn == null) return "met";
    const M = f.get(y.dependsOn);
    return M === "fulfilled" ? "met" : M != null ? "failed" : "pending";
  }
  function p(y) {
    o = y;
    const M = { ...e(), taskId: y.id, targets: y.targets };
    M.resolveTargets = () => y.targets.map((F) => cs(M.segments, F)).filter(Boolean), b();
    let L;
    try {
      L = y.run(M);
    } catch (F) {
      L = Promise.reject(F);
    }
    Promise.resolve(L).then(
      (F) => j(y, { status: "fulfilled", value: F }),
      (F) => j(y, { status: "rejected", error: F })
    );
  }
  function j(y, M) {
    y.settled || (y.settled = !0, x(y, M), !s && (o = null, M.status === "rejected" && (a = Object.freeze({ id: y.id, kind: y.kind, error: M.error })), b(), l += 1, t && Y()));
  }
  function Y() {
    if (s || o != null || c()) return;
    let y = !1;
    for (let M = 0; M < i.length; M += 1) {
      const L = i[M], F = C(L);
      if (F === "failed") {
        i = i.filter((A) => A !== L), x(L, { status: "dropped", reason: "dependency-failed" }), y = !0, M -= 1;
        continue;
      }
      if (F !== "pending" && !(L.exclusive && M > 0) && !i.slice(0, M).some((A) => ro(A.targets, L.targets)) && !(L.ready && !L.ready(e(), Br(L)))) {
        i = i.filter((A) => A !== L), p(L);
        return;
      }
    }
    y && b();
  }
  function V(y) {
    if (s || (o == null ? void 0 : o.exclusive) || i.some((_) => _.exclusive) || o != null && y.whenBusy !== "enqueue" || y.exclusive && (o != null || i.length > 0 || c())) return null;
    let L;
    const F = new Promise((_) => {
      L = _;
    }), A = {
      id: n++,
      kind: y.kind,
      // Every running task holds the editor; -1 stands for "not tied to one segment".
      lockId: y.lockId ?? -1,
      targets: Object.freeze((y.targets || []).map($)),
      exclusive: y.exclusive === !0,
      dependsOn: y.dependsOn ?? null,
      ready: y.ready || null,
      meta: y.meta ?? null,
      run: y.run,
      resolve: L
    };
    return i = [...i, A], b(), Y(), { id: A.id, done: F };
  }
  function U(y = {}) {
    let M = null;
    const L = V({
      ...y,
      whenBusy: "reject",
      run: () => new Promise((A) => {
        M = A;
      })
    });
    if (!L) return null;
    if (M == null)
      return k((A) => A.id === L.id), null;
    let F = !1;
    return () => {
      F || (F = !0, M(), (o == null ? void 0 : o.id) === L.id && j(o, { status: "fulfilled", value: void 0 }));
    };
  }
  function $(y) {
    return (y == null ? void 0 : y.id) == null || y.itemId != null || y.nativeSegmentId != null ? y : u.get(y.id) || y;
  }
  function E(y, M) {
    u.set(y, { ...M });
    let L = !1;
    for (const F of i)
      F.targets.some((A) => A.id === y && A.itemId == null && A.nativeSegmentId == null) && (F.targets = Object.freeze(F.targets.map((A) => A.id === y ? { ...M } : A)), L = !0);
    return L && b(), L;
  }
  function k(y) {
    const M = i.filter((L) => y(Br(L)));
    if (M.length === 0) return 0;
    i = i.filter((L) => !M.includes(L));
    for (const L of M) x(L, { status: "cancelled" });
    return b(), Y(), M.length;
  }
  return {
    enqueue: V,
    acquire: U,
    cancel: k,
    retarget: E,
    stableIdentity: $,
    // The host reads `settledCount()` while rendering and reports it here once that render commits.
    settledCount: () => l,
    markCommitted(y = l) {
      d = Math.max(d, y);
    },
    poke: () => Y(),
    subscribe(y) {
      return h.add(y), () => h.delete(y);
    },
    getSnapshot: () => m,
    whenIdle() {
      return o == null && i.length === 0 ? Promise.resolve() : new Promise((y) => g.push(y));
    },
    dispose() {
      if (s) return;
      const y = i;
      i = [], s = !0;
      for (const L of y) x(L, { status: "cancelled" });
      h.clear();
      const M = g;
      g = [];
      for (const L of M) L();
    }
  };
}
let du = 1;
function Tt() {
  return `pending-${du++}`;
}
function cu(e) {
  return e.sort((t, n) => t.startSec - n.startSec || t.id - n.id);
}
function Hr(e, t) {
  return (t || []).some((n) => Un(n, e));
}
function uu(e, t) {
  return [...e || [], {
    id: t.id ?? Tt(),
    taskId: t.taskId ?? null,
    op: t.op,
    targets: t.targets || (t.segment ? [{ id: t.segment.id }] : []),
    values: t.values || null,
    segment: t.segment || null,
    meta: t.meta || null,
    settled: !1
  }];
}
function ms(e, t) {
  return t && (e || []).find((n) => {
    var o;
    return ((o = n.meta) == null ? void 0 : o.kind) === "held-tag" && !n.settled && Hr(t, n.targets);
  }) || null;
}
function mu(e) {
  return (e || []).filter((t) => t.op === "insert" && !t.settled).map((t) => t.segment);
}
function gs(e, t) {
  return e.id === t || e.taskId != null && e.taskId === t;
}
function fs(e, t) {
  const n = (e || []).filter((o) => !gs(o, t));
  return n.length === (e || []).length ? e : n;
}
function ps(e, t) {
  let n = !1;
  const o = (e || []).map((i) => i.settled || !gs(i, t) ? i : (n = !0, { ...i, settled: !0, settledDetail: null }));
  return n ? o : e;
}
function gu(e, t, n) {
  let o = !1;
  const i = (e || []).map((a) => a.targets.some((s) => s.id === t && s.itemId == null && s.nativeSegmentId == null) ? (o = !0, {
    ...a,
    targets: a.targets.map((s) => s.id === t ? { ...n } : s)
  }) : a);
  return o ? i : e;
}
function Zo(e, t) {
  if (!t || t.length === 0) return e;
  let n = [...e || []];
  for (const o of t)
    if (o.op === "insert")
      n.some((i) => Un(o.segment, i)) || n.push(o.segment);
    else if (o.op === "patch")
      n = n.map((i) => Hr(i, o.targets) ? { ...i, ...o.values } : i);
    else if (o.op === "remove")
      n = n.filter((i) => !Hr(i, o.targets));
    else if (o.op === "merge") {
      const [i, ...a] = o.targets;
      n = n.filter((s) => !Hr(s, a)).map((s) => Un(i, s) ? { ...s, ...o.values } : s);
    }
  return cu(n);
}
function ys(e, t) {
  if (!e || e.length === 0) return e;
  const n = [
    ...(t == null ? void 0 : t.segments) || [],
    ...e.filter((a) => a.op === "insert" && !a.settled).map((a) => a.segment)
  ];
  let o = !1;
  const i = [];
  for (const a of e) {
    if (a.op !== "insert" && !a.targets.some((s) => n.some((l) => Un(s, l)))) {
      o = !0;
      continue;
    }
    if (a.settled) {
      a.settledDetail == null ? (i.push({ ...a, settledDetail: t }), o = !0) : a.settledDetail !== t ? o = !0 : i.push(a);
      continue;
    }
    i.push(a);
  }
  return o ? i : e;
}
function fu(e, t, n) {
  return n ? fs(e, t) : ps(e, t);
}
function pu(e, t) {
  switch (t.type) {
    case "confirm":
      return fu(e, t.key, t.applied);
    case "add":
      return uu(e, t.entry);
    case "discard":
      return fs(e, t.key);
    case "settle":
      return ps(e, t.key);
    case "retarget":
      return gu(e, t.temporaryId, t.identity);
    case "prune":
      return ys(e, t.detail);
    case "reset":
      return [];
    default:
      return e;
  }
}
function sa(e, t, n) {
  return t.tagId !== e.tagId || t.reviewState != null && t.reviewState !== e.reviewState;
}
function yu(e) {
  const { acquireSaveLock: t, compatibilityMode: n, getRequestedSelectionId: o, dispatchPendingChanges: i, displayedSelectedSegment: a, enqueueSave: s, getSaveQueueSnapshot: l, pendingChanges: d, retargetSaveTasks: c, currentTime: u, detail: m, editorFilters: f, endInput: h, hideDerivedSegments: g, historyRef: b, mediaDuration: x, onConflict: C, onDetailChange: p, onReload: j, optimisticSegmentIdRef: Y, pendingDuplicateRef: V, pendingFirstSegmentStartSecRef: U, pendingTagEditSegmentIdRef: $, performerSlots: E, replaceSegmentSelection: k, savingSegmentId: y, segments: M, selectedSegment: L, selectedSegmentIdRef: F, selectedSegments: A, selectionAnchorIdRef: _, selectionRangeBaseIdsRef: J, setCreatingSegmentId: P, setEditorFilters: X, setFirstSegmentTagOpen: le, setHideDerivedSegments: ie, setHistory: ke, setHistoryOpen: ce, setPublishApprovedError: je, setSaveMessage: ye, setSelectedSegmentGroupKey: ae, setSelectedSegmentId: ee, setSelectedSegmentIds: pe, setTagEditing: Se, startInput: xe, tagEditingRef: z, timelineDuration: ge, video: de } = e;
  function W(v) {
    b.current = v || tn, ke(b.current);
  }
  async function G(v, D, ne, se, Q = null) {
    var Le;
    try {
      const Re = await re(`/videos/${de.id}/history/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedRevision: b.current.revision,
          kind: v,
          label: D,
          beforeState: ne,
          afterState: se,
          receiptId: Q
        })
      });
      return W(Re), !0;
    } catch (Re) {
      return Re.status === 409 && ((Le = Re.payload) != null && Le.current) && W(Re.payload.current), ye("The change saved, but editor history could not be updated."), !1;
    }
  }
  async function T(v, D, ne = !0, se = null, Q = !1, Le = D, Re = !0) {
    if (!v || zr(v) || Fn(l())) return null;
    const [Te = v] = Zo([v], (d || []).filter((ot) => ot.op !== "insert")), Oe = Object.fromEntries(Object.entries(D).filter(([ot, Pe]) => Pe !== Te[ot])), ze = Q ? Tt() : null, mt = o == null ? void 0 : o();
    ze && i({
      type: "add",
      entry: {
        id: ze,
        op: "patch",
        targets: [ft(v)],
        values: Le === D ? Oe : Le
      }
    });
    const Be = s({
      kind: "segment",
      lockId: v.id,
      targets: [ft(v)],
      whenBusy: "enqueue",
      // Save against the segment as it is when the task runs, so a save queued behind another
      // save of the same segment sends that save's revision.
      run: (ot) => {
        const [Pe] = ot.resolveTargets();
        if (!Pe)
          return ze && i({ type: "discard", key: ze }), ye("The segment changed before its save could run."), null;
        const nt = Object.fromEntries(Object.keys(D).map((xt) => [xt, Pe[xt]]));
        return I(Pe, { ...nt, ...Oe }, {
          recordHistory: ne,
          historyLabel: se,
          pendingChangeId: ze,
          restoreSelectionOnFailure: Re,
          requestedSelectionId: mt
        });
      }
    });
    if (!Be)
      return ze && i({ type: "discard", key: ze }), null;
    const gt = await Be.done;
    return gt.status !== "fulfilled" ? (ze && i({ type: "discard", key: ze }), null) : gt.value ?? null;
  }
  async function I(v, D, {
    recordHistory: ne = !0,
    historyLabel: se = null,
    optimisticValues: Q = null,
    pendingChangeId: Le = null,
    restoreSelectionOnFailure: Re = !0,
    // The selection when the edit was requested, which a queued save captures before it waits.
    requestedSelectionId: Te = o == null ? void 0 : o(),
    onReload: Oe = j,
    onConflict: ze = C
  } = {}) {
    var xt;
    const mt = A.map((lt) => lt.id), Be = (L == null ? void 0 : L.id) ?? F.current, gt = ne && !n ? Vt() : null;
    ye(ne ? "Saving directly to Cove…" : "Restoring history…");
    const ot = Le ?? (Q ? Tt() : null);
    Q && !Le && i({
      type: "add",
      entry: { id: ot, op: "patch", targets: [ft(v)], values: Q }
    });
    const Pe = (lt) => {
      ot && i({ type: "confirm", key: ot, applied: lt });
    }, nt = async (lt) => {
      if (lt) {
        p((bt) => mn(bt, lt), de.id), Pe(!0);
        return;
      }
      Pe(await Oe() != null);
    };
    try {
      if (n && v.nativeSegmentId == null && v.itemId != null) {
        const it = `draft-update:${de.id}:${v.itemId}:${v.revision}:${D.tagId}:${D.startSec}:${D.endSec ?? "open"}:${D.reviewState ?? v.reviewState}`, H = await re(`/videos/${de.id}/drafts/${v.itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(it),
            expectedRevision: v.revision,
            startSec: D.startSec,
            endSec: D.endSec,
            tagId: D.tagId,
            reviewState: D.reviewState
          })
        });
        Qe(it), H.performerSlots != null && p((fe) => Bn(fe, v.id, H.performerSlots, H.performerSlotRevision), de.id);
        const Z = {
          ...v,
          ...H.draft,
          id: v.id,
          itemId: v.itemId
        };
        return ne && await G(
          "segment.update",
          se || "Changed segment",
          jr(v, n),
          jr(
            Z,
            n
          )
        ), sa(v, D, n) ? await nt(H.editorDelta) : (p((fe) => ({
          ...fe,
          approvedSetVersion: H.approvedSetVersion || fe.approvedSetVersion,
          segments: (fe.segments || []).map((ve) => ve.id === v.id ? Z : ve).sort((ve, be) => ve.startSec - be.startSec || ve.id - be.id)
        }), de.id), Pe(!0)), ye(((xt = H.draft) == null ? void 0 : xt.reviewState) === "approved" ? "Approved draft saved" : "Draft saved"), Z;
      }
      const { editorDelta: lt, ...bt } = await re(`/videos/${de.id}/segments/${v.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...D,
          expectedUpdatedAt: v.updatedAt,
          historyReceiptId: gt
        })
      }), Ze = {
        ...v,
        ...bt,
        reviewState: D.reviewState ?? v.reviewState
      };
      return sa(v, D, n) ? await nt(lt) : (p((it) => ({
        ...it,
        segments: (it.segments || []).map((H) => H.id === v.id ? Ze : H).sort((H, Z) => H.startSec - Z.startSec || H.id - Z.id)
      }), de.id), Pe(!0)), ne && await G(
        "segment.update",
        se || "Changed segment",
        jr(v, n),
        jr(
          Ze,
          n
        ),
        gt
      ), ye(ne ? "Saved to Cove" : "History restored"), Ze;
    } catch (lt) {
      return ot && i({ type: "discard", key: ot }), ot && Re && (o == null || o() === Te) && (pe(mt), ee(Be), _.current = Be, J.current = []), lt.status === 409 ? (ye("Conflict — loading the latest segment…"), await ze()) : ye(lt.message || "Unable to save the segment."), null;
    }
  }
  async function S() {
    if (!n) return !1;
    const v = M.filter((se) => Zr(se)).length;
    if (v === 0 || y != null) return !1;
    const D = `complete-review:${de.id}:${m.approvedSetVersion}`, ne = t("publish", -1);
    if (!ne) return !1;
    je(""), ye(`Publishing ${v} Approved draft${v === 1 ? "" : "s"}…`);
    try {
      const se = await re(`/videos/${de.id}/complete-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(D),
          expectedApprovedSetVersion: m.approvedSetVersion
        })
      });
      Qe(D), W(tn), ce(!1);
      const Q = await j(), Le = Sd(
        M,
        F.current,
        se.published
      ), Re = Le ? ut(Q == null ? void 0 : Q.segments, Le) : null;
      return Re && ee(Re.id), ye(`${se.published.length} Approved draft${se.published.length === 1 ? "" : "s"} published to Cove.`), !0;
    } catch (se) {
      const Q = se.status === 409 ? "The approved drafts changed. Review the updated list and try again." : se.message || "Unable to publish the approved drafts.";
      return se.status === 409 && await C(), je(Q), ye(Q), !1;
    } finally {
      ne();
    }
  }
  async function K(v, D, ne) {
    return v ? (p((se) => mn(se, v), de.id), mn(D, v)) : ne();
  }
  async function O(v = null, D = null) {
    const ne = l();
    if (Fn(ne) || Oo(ne) || w()) return;
    const se = v != null ? U.current : null, Q = Number.isFinite(se) ? se : u, Le = Math.min(ge, Q + 20);
    if (Le <= Q) {
      ye("Move the playhead before the end of the video to create a segment.");
      return;
    }
    const Re = yd(M, L, v);
    if (Re.kind === "choose-tag") {
      U.current = Q, ye(""), le(!0);
      return;
    }
    if (Re.kind === "invalid-selection") {
      ye("Select a swimlane before creating a segment.");
      return;
    }
    const { tagId: Te } = Re, Oe = `create-draft:${de.id}:${Te}:${Q}`, ze = n ? null : Vt(), mt = F.current, Be = {
      ...L || {},
      id: Y.current--,
      itemId: null,
      nativeSegmentId: null,
      published: !1,
      tagId: Te,
      tagName: D || (L == null ? void 0 : L.tagName) || "Tag segment",
      tagSortName: Te === (L == null ? void 0 : L.tagId) && (L == null ? void 0 : L.tagSortName) || null,
      startSec: Q,
      endSec: Le,
      // Full mode creates manual drafts already approved; match it so a queued review toggles as displayed.
      reviewState: n ? "approved" : "unreviewed",
      revision: 0,
      updatedAt: null,
      sourceKey: "user",
      sourceRunId: null,
      confidence: null,
      isDerived: !1
    }, gt = ru(m, Be), ot = Kt(
      kn(gt.segments, gt.segmentGroups || [], gt.performerSlots || []),
      Be.id
    ), Pe = Tt(), nt = s({
      kind: "create",
      lockId: -1,
      whenBusy: "enqueue",
      run: (bt) => lt(bt)
    });
    if (!nt) return;
    i({ type: "add", entry: { id: Pe, taskId: nt.id, op: "insert", segment: Be } }), le(!1), Re.openTagEditor && (P(Be.id), $.current = Be.id, Se(!0)), k(Be.id), ae(ot), (await nt.done).status === "cancelled" && (i({ type: "discard", key: Pe }), P(null), F.current === Be.id && k(mt));
    async function lt({ detail: bt, onReload: Ze }) {
      var it;
      try {
        let H, Z = null;
        if (n) {
          const be = await re(`/videos/${de.id}/drafts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ operationId: Ye(Oe), tagId: Te, startSec: Q, endSec: Le })
          });
          Qe(Oe), H = { itemId: (it = be.draft) == null ? void 0 : it.itemId }, Z = be.editorDelta ?? null, be.performerSlots != null && !Z && p((Me) => Bn(Me, Be.id, be.performerSlots, be.performerSlotRevision), de.id);
        } else
          H = { nativeSegmentId: (await re(`/videos/${de.id}/segments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tagId: Te,
              startSec: Q,
              endSec: Le,
              historyReceiptId: ze
            })
          })).id };
        U.current = null, le(!1);
        const fe = await K(Z, bt, Ze);
        if (i({ type: "discard", key: Pe }), !fe) {
          p((be) => ko(be, Be.id), de.id), F.current === Be.id && k(mt), ye(`Segment created, but the editor could not refresh it. Reload Segment Studio to see the saved segment${Re.openTagEditor ? " and choose its tag again if you picked one" : ""}.`);
          return;
        }
        const ve = ut(fe == null ? void 0 : fe.segments, H);
        ve ? (i({ type: "retarget", temporaryId: Be.id, identity: ft(ve) }), c(Be.id, ft(ve)), Re.openTagEditor && (z.current && ($.current = ve.id), P(ve.id)), F.current === Be.id && (k(ve.id), ae(Kt(
          kn(fe.segments || [], fe.segmentGroups || [], fe.performerSlots || []),
          ve.id
        ))), n || await G(
          "segment.create",
          "Created segment",
          jt([], !1),
          jt([ve], !1),
          ze
        )) : (Se(!1), ye(`Segment created, but it could not be selected${Re.openTagEditor ? "; choose its tag again if you picked one" : ""}.`));
      } catch (H) {
        throw i({ type: "discard", key: Pe }), p((Z) => ko(Z, Be.id), de.id), F.current === Be.id && k(mt), v != null && le(!0), ye(H.message || "Unable to create the draft."), H;
      } finally {
        P(null);
      }
    }
  }
  function w() {
    return ms(d, L) ? (ye("Close the tag field to save the new segment's tag first."), !0) : !1;
  }
  async function N() {
    if (A.length !== 1 || !L || zr(L) || Fn(l()) || w()) return;
    const v = (a == null ? void 0 : a.id) === L.id ? a : L, D = u;
    if (D <= v.startSec || v.endSec != null && D >= v.endSec) {
      ye("Move the playhead inside the selected segment before splitting.");
      return;
    }
    const ne = ft(L), se = {
      ...v,
      id: Y.current--,
      itemId: null,
      nativeSegmentId: null,
      startSec: D,
      endSec: v.endSec,
      revision: 0,
      updatedAt: null
    }, Q = Tt(), Le = Tt();
    i({ type: "add", entry: { id: Q, op: "patch", targets: [ne], values: { endSec: D } } }), i({ type: "add", entry: { id: Le, op: "insert", segment: se } });
    const Re = () => {
      i({ type: "discard", key: Q }), i({ type: "discard", key: Le });
    }, Te = s({
      kind: "split",
      lockId: L.id,
      targets: [ne],
      whenBusy: "enqueue",
      run: (mt) => ze(mt)
    });
    if (!Te) {
      Re();
      return;
    }
    (await Te.done).status !== "fulfilled" && Re();
    async function ze({ detail: mt, resolveTargets: Be, onReload: gt, onConflict: ot }) {
      var bt;
      const [Pe] = Be();
      if (!Pe || D <= Pe.startSec || Pe.endSec != null && D >= Pe.endSec) {
        Re(), ye(Pe ? "The segment changed before the split could run; move the playhead inside it and split again." : "The segment changed before the split could run.");
        return;
      }
      const nt = `split-draft:${Pe.itemId}:${Pe.revision}:${D}`, xt = n ? null : jt([Pe], !1), lt = n ? null : Vt();
      try {
        let Ze, it;
        if (n && Pe.nativeSegmentId == null) {
          const fe = await re(`/videos/${de.id}/drafts/${Pe.itemId}/split`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(nt),
              expectedRevision: Pe.revision,
              splitSec: D
            })
          });
          Qe(nt), Ze = { itemId: (bt = fe.createdDraft) == null ? void 0 : bt.itemId }, it = fe.editorDelta ?? null;
        } else {
          const fe = await re(`/videos/${de.id}/segments/${Pe.id}/split`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              expectedUpdatedAt: Pe.updatedAt,
              splitSec: D,
              historyReceiptId: lt
            })
          });
          Ze = { nativeSegmentId: fe.id }, it = fe.editorDelta ?? null;
        }
        const H = await K(it, mt, gt), Z = ut(H == null ? void 0 : H.segments, Ze);
        if (Z ? (i({ type: "retarget", temporaryId: se.id, identity: ft(Z) }), c(se.id, ft(Z)), F.current === se.id && k(Z.id)) : F.current === se.id && k(Pe.id), i({ type: "confirm", key: Q, applied: H != null }), i({ type: "discard", key: Le }), !n) {
          const fe = [
            ut(H == null ? void 0 : H.segments, {
              nativeSegmentId: Pe.nativeSegmentId ?? Pe.id
            }),
            Z
          ].filter(Boolean);
          await G(
            "segment.split",
            "Split segment",
            xt,
            jt(fe, !1),
            lt
          );
        }
        ye(n ? `Segment split; both ranges remain ${Pe.reviewState}.` : "Segment split.");
      } catch (Ze) {
        Re(), F.current === se.id && k(Pe.id), Ze.status === 409 ? await ot() : ye(Ze.message || "Unable to split the draft.");
      }
    }
  }
  async function ue(v = !1) {
    const D = l();
    if (A.length !== 1 || !L || zr(L) || Fn(D) || Oo(D) || w()) return;
    const ne = v ? u : ((a == null ? void 0 : a.id) === L.id ? a : L).startSec, se = n ? null : Vt(), Q = L, Le = F.current, Re = (a == null ? void 0 : a.id) === Q.id ? a : Q, Te = Re.endSec == null ? null : Re.endSec - Re.startSec, Oe = {
      ...Q,
      id: Y.current--,
      itemId: null,
      nativeSegmentId: null,
      startSec: ne,
      endSec: Te == null ? null : ne + Te,
      // Full mode creates the copy as an approved draft, even from a published segment; match it so a
      // queued review toggles as displayed and the copy waits for Publish approved like other drafts.
      reviewState: n ? "approved" : Q.reviewState,
      published: n ? !1 : Q.published,
      revision: 0,
      updatedAt: null
    }, ze = (E || []).filter((nt) => nt.segmentId === Q.id), mt = Tt(), Be = () => {
      i({ type: "discard", key: mt }), ze.length > 0 && p((nt) => ko(nt, Oe.id), de.id);
    }, gt = s({
      kind: "duplicate",
      lockId: -1,
      targets: [ft(Q)],
      whenBusy: "enqueue",
      run: (nt) => Pe(nt)
    });
    if (!gt) return;
    i({ type: "add", entry: { id: mt, taskId: gt.id, op: "insert", segment: Oe } }), ze.length > 0 && p((nt) => Bn(nt, Oe.id, ze), de.id), v || (P(Oe.id), $.current = Oe.id, Se(!0)), k(Oe.id), (await gt.done).status === "cancelled" && (Be(), P(null), F.current === Oe.id && k(Le));
    async function Pe({ detail: nt, resolveTargets: xt, onReload: lt, onConflict: bt }) {
      var H, Z;
      const [Ze] = xt(), it = Ze ? pd(de.id, Ze, v, ne) : null;
      try {
        if (!Ze) throw new Error("The segment changed before the duplicate could run.");
        const fe = ((H = V.current) == null ? void 0 : H.operationKey) === it ? V.current : null;
        let ve = (fe == null ? void 0 : fe.duplicateIdentity) ?? null, be = null;
        if (ve == null && n) {
          const we = Ze.nativeSegmentId == null ? `/videos/${de.id}/drafts/${Ze.itemId}/duplicate` : `/videos/${de.id}/segments/${Ze.nativeSegmentId}/duplicate-draft`, qe = await re(we, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(it),
              ...Ze.nativeSegmentId == null ? { expectedRevision: Ze.revision } : { expectedUpdatedAt: Ze.updatedAt },
              startSec: v ? ne : null
            })
          });
          ve = Ki(!1, qe), be = qe.editorDelta ?? null, V.current = { operationKey: it, duplicateIdentity: ve };
        } else if (ve == null) {
          const we = await re(`/videos/${de.id}/segments/${Ze.id}/duplicate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              expectedUpdatedAt: Ze.updatedAt,
              startSec: v ? ne : null,
              historyReceiptId: se
            })
          });
          ve = Ki(!0, we), V.current = { operationKey: it, duplicateIdentity: ve };
        }
        const Me = await K(be, nt, lt);
        Be();
        const Ae = ut(Me == null ? void 0 : Me.segments, ve);
        if (!Ae) {
          F.current === Oe.id && (Se(!1), k(Le)), ye(Me ? "Duplicate created, but it could not be selected; repeat the duplicate shortcut to retry selection." : "Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection.");
          return;
        }
        i({ type: "retarget", temporaryId: Oe.id, identity: ft(Ae) }), c(Oe.id, ft(Ae));
        const Xe = Ea(
          Ae,
          Me.performerSlots || [],
          f,
          g,
          Me.segmentGroups || []
        );
        X(Xe.filters), ie(Xe.hideDerivedSegments), !v && z.current && ($.current = Ae.id), F.current === Oe.id && (k(Ae.id), ae(Kt(
          kn(Me.segments || [], Me.segmentGroups || [], Me.performerSlots || []),
          Ae.id
        ))), n && Qe(it), V.current = null, ye(v ? "Duplicate created at the playhead." : "Duplicate created in place."), n || await G(
          "segment.duplicate",
          "Duplicated segment",
          jt([], !1),
          jt([Ae], !1),
          se
        );
      } catch (fe) {
        throw Be(), F.current === Oe.id && (Se(!1), k(Le)), it != null && ((Z = V.current) == null ? void 0 : Z.operationKey) === it ? ye("Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection.") : fe.status === 409 ? await bt() : ye(fe.message || "Unable to duplicate the draft."), fe;
      } finally {
        P(null);
      }
    }
  }
  async function Ie() {
    if (A.length !== 1 || !L) return;
    const v = Number(xe), D = h.trim() === "" ? null : Number(h), ne = Di(v, D, x);
    if (ne.error) {
      ye(ne.error);
      return;
    }
    const se = (a == null ? void 0 : a.id) === L.id ? a : L;
    if (v === se.startSec && D === se.endSec) {
      ye("Timing is unchanged.");
      return;
    }
    await T(L, { startSec: v, endSec: D, tagId: se.tagId }, !0, null, !0);
  }
  async function te(v, D) {
    if (A.length !== 1 || !L) return;
    const ne = Di(v, D, x);
    if (ne.error) {
      ye(ne.error);
      return;
    }
    const se = (a == null ? void 0 : a.id) === L.id ? a : L;
    if (v === se.startSec && D === se.endSec) {
      ye("Timing is unchanged.");
      return;
    }
    await T(L, { startSec: v, endSec: D, tagId: se.tagId }, !0, null, !0);
  }
  return { acceptHistory: W, recordHistoryAction: G, mutateSegment: T, runSegmentMutation: I, completeReview: S, createSegment: O, splitSegment: N, duplicateSegment: ue, saveTiming: Ie, applyShortcutTiming: te };
}
function bu() {
  const [e, t] = B(() => typeof window < "u" && window.matchMedia(Ei).matches);
  return he(() => {
    if (typeof window > "u") return;
    const n = window.matchMedia(Ei), o = () => t(n.matches);
    return o(), n.addEventListener("change", o), () => n.removeEventListener("change", o);
  }, []), e;
}
function hu() {
  const [e, t] = B(() => typeof window < "u" && window.matchMedia(Ai).matches);
  return he(() => {
    if (typeof window > "u") return;
    const n = window.matchMedia(Ai), o = () => t(n.matches);
    return o(), n.addEventListener("change", o), () => n.removeEventListener("change", o);
  }, []), e;
}
function vu() {
  try {
    return Gl(window.localStorage.getItem(va));
  } catch {
    return { ...Mt };
  }
}
function Su() {
  try {
    return fn(JSON.parse(window.localStorage.getItem(Sa) || "[]"));
  } catch {
    return [];
  }
}
function xu(e) {
  try {
    window.localStorage.setItem(Sa, JSON.stringify(fn(e)));
  } catch {
  }
}
function ku(e) {
  try {
    window.localStorage.setItem(va, JSON.stringify(e));
  } catch {
  }
}
function wu() {
  try {
    const e = JSON.parse(window.localStorage.getItem(ka) || "null");
    return e && Number.isFinite(e.startSec) && (e.endSec == null || Number.isFinite(e.endSec)) ? e : null;
  } catch {
    return null;
  }
}
function Nu(e) {
  try {
    return window.localStorage.setItem(ka, JSON.stringify({
      startSec: e.startSec,
      endSec: e.endSec
    })), !0;
  } catch {
    return !1;
  }
}
function Iu({ status: e }) {
  const t = ts[e];
  return t ? r("span", {
    "aria-label": `Slot status: ${e}`,
    className: "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-semibold",
    style: {
      borderColor: t.color,
      backgroundColor: t.backgroundColor,
      color: "var(--color-foreground)"
    }
  }, "Slots unfilled") : null;
}
function gn({ counts: e }) {
  return r("span", {
    role: "img",
    "aria-label": `${e.unreviewed} unreviewed, ${e.approved} approved, ${e.rejected} rejected`,
    className: "flex shrink-0 items-center gap-0.5 font-mono text-[10px]"
  }, Rt.map((t) => r("span", {
    key: t,
    className: "rounded px-1 py-0.5",
    style: {
      ...es(t),
      filter: e[t] > 0 ? "saturate(1)" : "saturate(0.25)"
    },
    title: `${e[t]} ${t}`
  }, `${Ut[t].symbol}${e[t]}`)));
}
function Cu({ videoId: e, segmentId: t, itemId: n, slots: o, revision: i, performerCandidates: a, onOptimisticSave: s = () => {
}, onSaved: l, onRollback: d = null, onConflict: c, confirmRef: u, shortcutRef: m }) {
  const f = zo(a), [h, g] = B(() => xo(o, f)), [b, x] = B(!1), [C, p] = B(""), j = me(!1), Y = o.map((y) => `${y.slotDefinitionId}:${y.performerId || ""}`).join("|"), V = f.map((y) => pt(y)).join("|"), U = za(
    o,
    f
  );
  he(() => {
    g(xo(o, f)), p("");
  }, [t, n, Y, V]);
  async function $(y = h) {
    if (!j.current) {
      j.current = !0, x(!0), p("Saving performer slots…");
      try {
        const M = xo(o.map((A) => ({
          ...A,
          performerId: y[A.slotDefinitionId] || null
        })), f), L = o.map((A) => {
          const _ = M[A.slotDefinitionId] ? Number(M[A.slotDefinitionId]) : null, J = f.find((P) => String(pt(P)) === String(_));
          return {
            ...A,
            performerId: _,
            performerName: (J == null ? void 0 : J.name) || null
          };
        });
        if (s(L) === !1) {
          p("");
          return;
        }
        const F = await re(n != null ? `/videos/${e}/drafts/${n}/slots` : `/videos/${e}/segments/${t}/slots`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            revision: i,
            assignments: o.map((A) => ({ slotDefinitionId: A.slotDefinitionId, performerId: M[A.slotDefinitionId] ? Number(M[A.slotDefinitionId]) : null }))
          })
        });
        p("Performer slots saved."), await l(F, {
          beforeState: Vr([{
            segmentId: t,
            itemId: n,
            revision: i,
            slots: o
          }]),
          afterState: Vr([{
            segmentId: t,
            itemId: n,
            revision: F.revision,
            slots: F.slots || []
          }])
        });
      } catch (M) {
        d && await d(o, M), M.status === 409 ? (p("Slot definitions or assignments changed; current values were reloaded."), d || await c()) : p(M.message || "Unable to save performer slots.");
      } finally {
        j.current = !1, x(!1);
      }
    }
  }
  function E(y, M) {
    p(`Option ${M + 1} applied; save to confirm.`), g({ ...h, ...y.assignments });
  }
  async function k(y) {
    const M = { ...h, ...y.assignments };
    g(M), await $(M);
  }
  return he(() => {
    if (m)
      return m.current = (y) => j.current || !U[y] ? !1 : (k(U[y]), !0), () => {
        m.current = null;
      };
  }), r("div", { className: "space-y-2" }, [
    U.length ? r("section", { key: "recommendations", className: "rounded-md bg-surface p-3", "aria-label": "Auto-assignment options" }, [
      r("h3", { key: "heading", className: "mb-2 text-sm font-semibold text-green-400" }, "Auto-assignment options"),
      r("div", { key: "options", className: "space-y-2" }, U.map((y, M) => r("button", {
        key: M,
        type: "button",
        disabled: b,
        onClick: () => E(y, M),
        className: "flex w-full items-center rounded-md bg-muted/40 px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50",
        "aria-label": `Apply option ${M + 1}: ${y.description}`
      }, [
        r("span", { key: "number", className: "mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-green-600 text-[10px] font-bold text-white" }, M + 1),
        r("span", { key: "description" }, y.description)
      ]))),
      r("p", { key: "hint", className: "mt-2 text-xs text-secondary" }, `Press number keys 1-${U.length} to apply and save`)
    ]) : null,
    r("div", { key: "slots", className: "grid gap-2" }, o.map((y) => r("label", { key: y.slotDefinitionId, className: "space-y-1 rounded-md border border-border bg-surface p-2 text-xs text-secondary" }, [
      r("span", { key: "label", className: "font-semibold uppercase tracking-wide" }, Ot(y)),
      (y.genderHints || []).length ? r("span", { key: "hints", className: "block text-[10px]" }, `Hint: ${(y.genderHints || []).map(to).join(" · ")}`) : null,
      r("select", { key: "select", value: h[y.slotDefinitionId] || "", disabled: b, onChange: (M) => g({ ...h, [y.slotDefinitionId]: M.target.value }), className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm text-foreground" }, [
        r("option", { key: "clear", value: "" }, "No performer assigned"),
        ...Ha(f, f, y.genderHints).map((M) => r("option", { key: pt(M), value: pt(M) }, M.name))
      ])
    ]))),
    r("div", { key: "actions", className: "flex items-center gap-3" }, [r("button", { key: "save", ref: u, type: "button", disabled: b, onClick: () => $(), className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50" }, "Save performer slots"), r("span", { key: "message", role: "status", className: "text-xs text-secondary" }, C)])
  ]);
}
function $u({ videoId: e, targets: t, performerCandidates: n, onSaved: o, onConflict: i, shortcutRef: a, acquireSaveLock: s = () => () => {
} }) {
  var $;
  const l = (($ = t[0]) == null ? void 0 : $.slots) || [], d = zo(n), c = za(
    l,
    d
  ), u = "__mixed__", m = () => Object.fromEntries(l.map((E, k) => {
    const y = t.map((M) => {
      var L;
      return String(((L = M.slots[k]) == null ? void 0 : L.performerId) || "");
    });
    return [E.slotDefinitionId, y.every((M) => M === y[0]) ? y[0] : u];
  })), [f, h] = B(m), [g, b] = B(!1), [x, C] = B(""), p = me(!1), j = t.map((E) => `${E.itemId ?? `native:${E.segmentId}`}:${E.revision}:${E.slots.map((k) => `${k.slotDefinitionId}:${k.performerId || ""}`).join(",")}`).join("|");
  he(() => {
    h(m());
  }, [j]);
  async function Y(E = f) {
    if (p.current) return;
    const k = s();
    if (!k) {
      C("Wait for the current save to finish before saving performer slots.");
      return;
    }
    p.current = !0, b(!0), C(`Saving performer slots for ${t.length} segments…`);
    const y = [];
    try {
      for (const M of t) {
        const L = M.slots.map((A, _) => {
          const J = E[l[_].slotDefinitionId];
          return {
            slotDefinitionId: A.slotDefinitionId,
            performerId: J === u ? A.performerId || null : J ? Number(J) : null
          };
        }), F = await re(M.itemId != null ? `/videos/${e}/drafts/${M.itemId}/slots` : `/videos/${e}/segments/${M.segmentId}/slots`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ revision: M.revision, assignments: L })
        });
        y.push({
          segmentId: M.segmentId,
          itemId: M.itemId,
          revision: F.revision,
          slots: F.slots || []
        });
      }
      C("Performer slots saved."), await o({
        beforeState: Vr(t),
        afterState: Vr(y)
      });
    } catch (M) {
      const L = await i();
      M.status === 409 ? C(L ? "Slot definitions or assignments changed; current values were reloaded." : "Slot definitions or assignments changed, but the latest values could not be reloaded.") : C(M.message || (L ? "The completed assignments were reloaded after a partial save." : "Some assignments may have saved, but the latest values could not be reloaded."));
    } finally {
      p.current = !1, b(!1), k();
    }
  }
  function V(E, k) {
    C(`Option ${k + 1} applied; save to confirm.`), h({ ...f, ...E.assignments });
  }
  async function U(E) {
    const k = { ...f, ...E.assignments };
    h(k), await Y(k);
  }
  return he(() => {
    if (a)
      return a.current = (E) => p.current || !c[E] ? !1 : (U(c[E]), !0), () => {
        a.current = null;
      };
  }), r("div", { className: "space-y-3" }, [
    r(
      "p",
      { key: "scope", className: "text-xs text-secondary" },
      `Changes apply to all ${t.length} selected segments. Mixed values remain unchanged unless replaced.`
    ),
    c.length ? r("section", { key: "recommendations", className: "rounded-md bg-surface p-3", "aria-label": "Auto-assignment options" }, [
      r("h3", { key: "heading", className: "mb-2 text-sm font-semibold text-green-400" }, "Auto-assignment options"),
      r("div", { key: "options", className: "space-y-2" }, c.map((E, k) => r("button", {
        key: k,
        type: "button",
        disabled: g,
        onClick: () => V(E, k),
        className: "flex w-full items-center rounded-md bg-muted/40 px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50",
        "aria-label": `Apply option ${k + 1} to all selected segments: ${E.description}`
      }, [
        r("span", { key: "number", className: "mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-green-600 text-[10px] font-bold text-white" }, k + 1),
        r("span", { key: "description" }, E.description)
      ]))),
      r("p", { key: "hint", className: "mt-2 text-xs text-secondary" }, `Press number keys 1-${c.length} to apply and save across the selection`)
    ]) : null,
    r("div", { key: "slots", className: "grid gap-2" }, l.map((E) => r("label", {
      key: E.slotDefinitionId,
      className: "space-y-1 rounded-md border border-border bg-surface p-2 text-xs text-secondary"
    }, [
      r("span", { key: "label", className: "font-semibold uppercase tracking-wide" }, Ot(E)),
      r("select", {
        key: "select",
        value: f[E.slotDefinitionId] || "",
        disabled: g,
        onChange: (k) => h({ ...f, [E.slotDefinitionId]: k.target.value }),
        className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm text-foreground"
      }, [
        f[E.slotDefinitionId] === u ? r("option", { key: "mixed", value: u }, "Mixed — leave unchanged") : null,
        r("option", { key: "clear", value: "" }, "No performer assigned"),
        ...Ha(d, d, E.genderHints).map((k) => r("option", {
          key: pt(k),
          value: pt(k)
        }, k.name))
      ])
    ]))),
    r("div", { key: "actions", className: "flex items-center gap-3" }, [
      r("button", {
        key: "save",
        type: "button",
        disabled: g,
        onClick: () => Y(),
        className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
      }, "Save performer slots"),
      r("span", { key: "message", role: "status", className: "text-xs text-secondary" }, x)
    ])
  ]);
}
function zt(e, t = null) {
  const n = String(e || "").trim().toLowerCase();
  return n === "ext:segment-studio:stash-marker-studio" || n === "stash-marker-studio" || n === "stash-marker-studio:manual" ? "Stash Marker Studio · legacy" : n === "stash-marker-studio:skier-ai" ? "Stash Marker Studio AI · legacy" : n === "segment-studio/user" || n === "user" ? "Manual" : n === "ext:ai.tagging" ? "Cove AI Tagging" : t != null && t.trim() ? t.trim() : n === "tpdb" ? "TPDB" : n ? n.split(/[:/._-]+/).filter(Boolean).slice(-2).map((o) => o.charAt(0).toUpperCase() + o.slice(1)).join(" ") : "Origin unavailable";
}
function Tu(e, t) {
  if (e != null && e.loading) return "Loading origin…";
  const n = Array.isArray(e == null ? void 0 : e.items) ? e.items : [];
  if (n.length === 0) return zt(t);
  const o = [...new Set(n.map((i) => zt(i.sourceKey, i.sourceDisplayName)))];
  return o.length === 1 ? o[0] : `${o[0]} +${o.length - 1}`;
}
function oo() {
  return r("span", {
    title: "Derived segment",
    "aria-label": "Derived segment",
    className: "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-xs font-semibold text-accent"
  }, "↳");
}
function ur({ name: e, className: t = "h-3.5 w-3.5" }) {
  const n = {
    filter: [
      r("path", { key: "shape", d: "M3 5h18l-7 8v5l-4 2v-7L3 5Z" })
    ],
    keyboard: [
      r("rect", { key: "frame", x: "3", y: "6", width: "18", height: "12", rx: "2" }),
      r("path", { key: "keys", d: "M7 10h.01M11 10h.01M15 10h.01M19 10h.01M7 14h.01M11 14h6" })
    ],
    history: [
      r("path", { key: "shape", d: "M3 12a9 9 0 1 0 3-6.7L3 8" }),
      r("path", { key: "arrow", d: "M3 3v5h5M12 7v5l3 2" })
    ],
    list: [
      r("path", { key: "rows", d: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" })
    ],
    pencil: [
      r("path", { key: "line", d: "M12 20h9" }),
      r("path", { key: "pencil", d: "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" })
    ]
  };
  return r("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.8",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true",
    className: `${t} shrink-0`
  }, n[e] || null);
}
function Ru({ hidden: e }) {
  return r("span", { className: "flex items-center gap-0.5", "aria-hidden": "true" }, [
    r("svg", {
      key: "eye",
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.8,
      className: "h-4 w-4"
    }, [
      r("path", { key: "outline", d: "M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" }),
      r("circle", { key: "pupil", cx: 12, cy: 12, r: 2.5 }),
      e ? r("path", { key: "slash", d: "M4 4l16 16" }) : null
    ]),
    r(oo, { key: "derived" })
  ]);
}
function Eu({ segment: e, provenance: t }) {
  var u;
  const [n, o] = B(!1), i = e.itemId != null ? `item:${e.itemId}` : e.nativeSegmentId != null ? `native:${e.nativeSegmentId}` : null, a = t.key === i ? t : { loading: !0, error: null, items: [] }, s = Array.isArray(a.items) ? a.items : [], l = `segment-provenance-${e.id}`, d = Tu(a, e.sourceKey), c = e.confidence == null ? "" : ` · ${Math.round(e.confidence * 100)}%`;
  return r("section", { "aria-label": "Segment provenance", className: "rounded-md border border-border bg-surface" }, [
    r("button", {
      key: "toggle",
      type: "button",
      onClick: () => o((m) => !m),
      "aria-expanded": n,
      "aria-controls": l,
      className: "flex w-full min-w-0 items-center gap-2 px-2 py-1.5 text-left"
    }, [
      r("span", { key: "chevron", "aria-hidden": "true", className: "w-3 shrink-0 text-[10px] text-secondary" }, n ? "▼" : "▶"),
      r("span", { key: "heading", className: "shrink-0 text-[11px] font-semibold text-foreground" }, "Provenance"),
      r(
        "span",
        { key: "summary", className: "min-w-0 flex-1 truncate text-right text-[11px] text-secondary" },
        `${d}${c}`
      )
    ]),
    n ? r(
      "div",
      { key: "details", id: l, className: "space-y-2 border-t border-border px-3 py-2" },
      a.loading ? r("p", { className: "text-xs text-secondary" }, "Loading provenance…") : a.error ? r("p", { className: "text-xs text-secondary" }, a.error) : s.length === 0 ? r(
        "p",
        { className: "text-xs text-secondary" },
        (u = e.sourceKey) != null && u.includes("stash-marker-studio") ? "Imported from Stash Marker Studio. Detailed run and model information was not recorded for this legacy segment." : "No detailed provenance was recorded for this segment."
      ) : s.map((m) => {
        const f = m.modelIdentifier || m.modelKey, h = m.value == null ? null : typeof m.value == "string" ? m.value : JSON.stringify(m.value);
        return r("div", { key: m.id || `${m.fieldKey}:${m.sourceKey}:${m.sourceRunId || ""}`, className: "space-y-0.5 text-xs" }, [
          r(
            "div",
            { key: "source", className: "font-medium text-foreground" },
            zt(m.sourceKey, m.sourceDisplayName)
          ),
          m.fieldKey ? r(
            "div",
            { key: "field", className: "text-secondary" },
            `Field ${m.fieldKey}${h == null ? "" : ` · ${h}`}`
          ) : null,
          m.relation === "inherited" ? r("div", { key: "relation", className: "text-secondary" }, "Inherited origin") : null,
          f ? r(
            "div",
            { key: "model", className: "text-secondary" },
            `Model ${f}${m.modelVersion ? ` · ${m.modelVersion}` : ""}`
          ) : null,
          m.activityExternalRunId || m.sourceRunId ? r("div", { key: "run", className: "break-all text-secondary" }, `Run ${m.activityExternalRunId || m.sourceRunId}`) : null,
          m.confidence != null ? r(
            "div",
            { key: "confidence", className: "text-secondary" },
            `Confidence ${Math.round(m.confidence * 100)}%`
          ) : null,
          m.recordedAt || m.createdAt ? r("div", { key: "recorded", className: "text-secondary" }, `Recorded ${m.recordedAt || m.createdAt}`) : null
        ]);
      })
    ) : null
  ]);
}
function Au({
  selectedGroups: e,
  selectedSegments: t,
  activeSegmentId: n,
  detailPanelRef: o,
  onReduceSelection: i,
  reviewable: a,
  tagEditable: s,
  slotsEditable: l,
  onEditSlots: d,
  slotButtonRef: c,
  saveMessage: u
}) {
  const [m, f] = B([]), h = e.flatMap((C) => C.lanes.map((p) => p.key)), g = h.join("|");
  he(() => {
    const C = new Set(h);
    f((p) => p.filter((j) => C.has(j)));
  }, [g]);
  const b = Jr(t), x = !!as(
    e,
    { nativeOnly: !a }
  );
  return r("section", {
    ref: o,
    tabIndex: -1,
    "aria-label": "Selected segment details",
    className: "min-h-0 space-y-3 overflow-y-auto rounded-md border border-border bg-card p-3 focus:outline-none focus:ring-2 focus:ring-accent"
  }, [
    r("header", { key: "summary", className: "space-y-1" }, [
      r(
        "div",
        { key: "title", className: "text-sm font-semibold text-foreground" },
        `${t.length} segments selected`
      ),
      r(
        "div",
        { key: "scope", className: "text-xs text-secondary" },
        `${h.length} swimlane${h.length === 1 ? "" : "s"} · ${e.length} group${e.length === 1 ? "" : "s"}`
      ),
      a ? r(gn, { key: "counts", counts: b }) : null
    ]),
    r(
      "p",
      { key: "actions", className: "rounded-md border border-border bg-surface px-3 py-2 text-xs text-secondary" },
      Tc({ mergeable: x, reviewable: a, tagEditable: s, slotsEditable: l })
    ),
    l ? r("button", {
      key: "slots",
      ref: c,
      type: "button",
      onClick: d,
      className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm font-medium text-foreground hover:bg-muted/40"
    }, "Edit performer slots") : null,
    u ? r("p", {
      key: "save-message",
      role: "status",
      "aria-live": "polite",
      className: "text-xs text-secondary"
    }, u) : null,
    ...e.map((C) => r("section", {
      key: C.key,
      "data-selected-segment-group": C.key,
      className: "space-y-1.5"
    }, [
      r("div", { key: "heading", className: "flex items-center justify-between gap-2 px-1" }, [
        r("h3", { key: "name", className: "truncate text-xs font-semibold uppercase tracking-wide text-secondary" }, C.name),
        r("span", { key: "count", className: "shrink-0 text-[10px] text-secondary" }, `${C.selectedCount} selected`)
      ]),
      ...C.lanes.map((p) => {
        const j = m.includes(p.key), Y = p.markers.some(({ segment: U }) => U.id === n), V = `selected-segment-lane-${p.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
        return r("div", {
          key: p.key,
          "data-selected-segment-lane": p.key,
          className: `rounded-md border ${Y ? "border-accent bg-accent/10" : "border-border bg-surface"}`
        }, [
          r("button", {
            key: "toggle",
            type: "button",
            "aria-expanded": j,
            "aria-controls": V,
            "aria-current": Y ? "true" : void 0,
            onClick: () => f((U) => j ? U.filter(($) => $ !== p.key) : [...U, p.key]),
            className: "flex w-full items-center gap-2 px-2 py-2 text-left"
          }, [
            r("span", { key: "indicator", "aria-hidden": "true", className: "text-xs text-secondary" }, j ? "▾" : "▸"),
            r("span", { key: "label", className: "min-w-0 flex-1 truncate text-xs font-semibold text-foreground" }, hr(p)),
            r("span", { key: "count", className: "shrink-0 text-[10px] text-secondary" }, String(p.selectedCount)),
            a ? r(gn, { key: "states", counts: p.counts }) : null
          ]),
          j ? r("div", {
            key: "segments",
            id: V,
            className: "space-y-1 border-t border-border p-1.5"
          }, p.markers.map(({ segment: U }) => {
            const $ = U.endSec == null ? Ge(U.startSec) : `${Ge(U.startSec)} – ${Ge(U.endSec)}`;
            return r("button", {
              key: U.id,
              type: "button",
              onClick: () => i(U),
              className: `flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-accent ${U.id === n ? "bg-accent/15" : ""}`,
              "aria-label": a ? `${U.tagName || "Segment"}, ${U.reviewState}, ${$}` : `${U.tagName || "Segment"}, ${$}`,
              "aria-current": U.id === n ? "true" : void 0
            }, [
              a ? r(Nn, {
                key: "state",
                state: U.reviewState,
                includeLabel: !1
              }) : null,
              U.isDerived ? r(oo, { key: "derived" }) : null,
              r("span", { key: "time", className: "shrink-0 font-mono text-[10px] text-foreground" }, $),
              r(
                "span",
                { key: "source", className: "min-w-0 flex-1 truncate text-right text-[10px] text-secondary" },
                zt(U.sourceKey)
              )
            ]);
          })) : null
        ]);
      })
    ]))
  ]);
}
const Wt = {
  resetKey: "segment-studio",
  defaultFilter: { page: 1, perPage: 24, sort: "title", direction: "asc" },
  defaultObjectFilter: {},
  defaultDisplayMode: "grid",
  allowedDisplayModes: ["grid", "list"]
}, bs = "com.midnightrider.segment-studio", Mu = /* @__PURE__ */ new Set(["hasSegments"]), Du = /* @__PURE__ */ new Set(["segment_count", "unreviewed_count"]), Ou = {
  EQUALS: "equals",
  NOT_EQUALS: "notEquals",
  GREATER_THAN: "greaterThan",
  LESS_THAN: "lessThan",
  INCLUDES: "includes",
  EXCLUDES: "excludes",
  INCLUDES_ALL: "includesAll",
  EXCLUDES_ALL: "excludesAll",
  IS_NULL: "isNull",
  NOT_NULL: "notNull",
  BETWEEN: "between",
  NOT_BETWEEN: "notBetween",
  MATCHES_REGEX: "matchesRegex",
  NOT_MATCHES_REGEX: "notMatchesRegex",
  UNDER_PATH: "underPath",
  NOT_UNDER_PATH: "notUnderPath"
};
function gr(e, t, n) {
  return { extensionId: bs, filterId: e, modifier: t, value: n };
}
function la(e) {
  return typeof e == "boolean" ? e : e === "has" ? !0 : e === "none" ? !1 : null;
}
function da(e) {
  const t = Qr(e == null ? void 0 : e.value), n = Qr(e == null ? void 0 : e.excludes), o = { INCLUDES_ALL: "includesall", EXCLUDES: "excludes", IS_NULL: "isnull", NOT_NULL: "notnull" }[e == null ? void 0 : e.modifier] ?? "includes";
  return o === "isnull" || o === "notnull" ? gr("segment-tags", o, {}) : t.length === 0 && (o === "excludes" || n.length === 0) ? null : gr("segment-tags", o, {
    ...t.length > 0 ? { value: t } : {},
    ...n.length > 0 && o !== "excludes" ? { excludes: n } : {},
    ...(e == null ? void 0 : e.depth) === -1 ? { depth: -1 } : {}
  });
}
function Po(e = {}, { fullMode: t = !0 } = {}) {
  var x, C, p;
  const n = [
    "hasSegmentsCriterion",
    "segments",
    "reviewStateCriterion",
    "reviewState",
    "shotBoundariesCriterion",
    "shotBoundaries",
    "segmentTagsCriterion",
    "segmentTagId",
    "tagId",
    "videoTagIds",
    "performerIds",
    "studioId"
  ];
  if (!n.some((j) => Object.hasOwn(e, j))) return e;
  const o = { ...e };
  n.forEach((j) => delete o[j]);
  const i = [], a = la(((x = e.hasSegmentsCriterion) == null ? void 0 : x.value) ?? e.segments);
  a !== null && i.push(gr("has-segments", "equals", a));
  const s = ((C = e.reviewStateCriterion) == null ? void 0 : C.value) ?? e.reviewState;
  t && ["unreviewed", "approved", "rejected"].includes(s) && i.push(gr("review-state", "equals", s));
  const l = la(((p = e.shotBoundariesCriterion) == null ? void 0 : p.value) ?? e.shotBoundaries);
  t && l !== null && i.push(gr("has-shot-boundaries", "equals", l));
  const d = Number(e.segmentTagId ?? e.tagId) || null, c = e.segmentTagsCriterion ? da(e.segmentTagsCriterion) : d ? da({ value: [d] }) : null;
  c && i.push(c);
  const u = Qr(e.videoTagIds);
  u.length > 0 && !o.tagsCriterion && (o.tagsCriterion = { modifier: "INCLUDES", value: u });
  const m = Qr(e.performerIds);
  m.length > 0 && !o.performersCriterion && (o.performersCriterion = { modifier: "INCLUDES", value: m });
  const f = Number(e.studioId) || null;
  f && !o.studiosCriterion && (o.studiosCriterion = { modifier: "INCLUDES", value: [f] });
  const h = Array.isArray(e.extensionCriteria) ? e.extensionCriteria : [], g = new Set(h.filter((j) => (j == null ? void 0 : j.extensionId) === bs).map((j) => j.filterId)), b = [...h, ...i.filter((j) => !g.has(j.filterId))];
  return b.length > 0 ? o.extensionCriteria = b : delete o.extensionCriteria, o;
}
function Lo(e) {
  return Du.has(e == null ? void 0 : e.sort) ? { ...e, sort: Wt.defaultFilter.sort, direction: Wt.defaultFilter.direction } : e;
}
function Yr(e) {
  return Array.isArray(e) ? e.map(Yr) : !e || typeof e != "object" ? e : Object.fromEntries(Object.entries(e).map(([t, n]) => [
    t,
    t === "modifier" && typeof n == "string" ? Ou[n] ?? n : Yr(n)
  ]));
}
function Pu(e, t, { fullMode: n = !0 } = {}) {
  var d;
  const o = Lo(e), i = {
    page: o.page || 1,
    perPage: o.perPage || Wt.defaultFilter.perPage,
    sort: o.sort || Wt.defaultFilter.sort,
    direction: o.direction || Wt.defaultFilter.direction
  };
  o.q && (i.q = o.q), i.sort === "random" && Number.isInteger(o.seed) && o.seed > 0 && (i.seed = o.seed);
  const a = { ...Po(t, { fullMode: n }) };
  delete a.includeCompilationGroups;
  const { _filterExpression: s, ...l } = a;
  return {
    findFilter: i,
    objectFilter: Yr(l),
    ...(d = s == null ? void 0 : s.children) != null && d.length ? { filterExpression: Yr(s) } : {}
  };
}
function Lu(e) {
  return e.filter((t) => !Mu.has(t.id));
}
function ju(e, t) {
  var o;
  const n = Array.isArray(e.files) && e.files.length > 0 ? e.files[0] : null;
  return {
    videoId: e.id,
    title: ((o = e.title) == null ? void 0 : o.trim()) || (n == null ? void 0 : n.basename) || `Video ${e.id}`,
    details: e.details ?? null,
    date: e.date ?? null,
    organized: !!e.organized,
    isVr: !!e.isVr,
    duration: Number(n == null ? void 0 : n.duration) || 0,
    updatedAt: e.updatedAt,
    segmentCount: (t == null ? void 0 : t.segmentCount) ?? 0,
    unreviewedCount: (t == null ? void 0 : t.unreviewedCount) ?? 0,
    approvedCount: (t == null ? void 0 : t.approvedCount) ?? 0,
    rejectedCount: (t == null ? void 0 : t.rejectedCount) ?? 0
  };
}
function kr(e, t, n) {
  e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.preventDefault(), t(n));
}
function hs(e, t, n) {
  e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.preventDefault(), window.history.length > 1 ? window.history.back() : t(n));
}
function Qr(e) {
  const t = Array.isArray(e) ? e : String(e || "").split(",");
  return [...new Set(t.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
}
function Fu(e, t, n, o = null, i = !1) {
  const a = new Set(e), s = t.indexOf(o), l = t.indexOf(n);
  if (i && s >= 0 && l >= 0) {
    const d = Math.min(s, l), c = Math.max(s, l);
    t.slice(d, c + 1).forEach((u) => a.add(u));
  } else a.has(n) ? a.delete(n) : a.add(n);
  return a;
}
function vs({ item: e, showReviewStates: t = !1 }) {
  return e.segmentCount === 0 ? r("div", { className: "text-[11px]" }, r(Yi, null, "No tag segments")) : t ? r("div", { className: "flex flex-wrap items-center gap-1 text-[11px]" }, Rt.flatMap((n) => {
    const o = Number(e[`${n}Count`]) || 0;
    if (o === 0) return [];
    const i = Ut[n];
    return [r("span", {
      key: n,
      title: `${o} ${n} segment${o === 1 ? "" : "s"}`,
      className: "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-semibold",
      style: i.badge
    }, `${i.symbol} ${o}`)];
  })) : r(
    "div",
    { className: "text-[11px]" },
    r(Yi, null, `${e.segmentCount} tag segment${e.segmentCount === 1 ? "" : "s"}`)
  );
}
function Ss({ item: e, selected: t, selectionActive: n, onSelect: o }) {
  return o ? r("button", {
    type: "button",
    "aria-label": t ? "Deselect item" : "Select item",
    "aria-pressed": t,
    onClick: (i) => {
      i.preventDefault(), i.stopPropagation(), o(e.videoId, i.shiftKey);
    },
    className: `absolute left-0.5 top-0.5 z-10 flex h-8 w-8 items-center justify-center rounded-md transition-opacity ${t || n ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`
  }, r("span", {
    className: `flex h-4 w-4 items-center justify-center rounded border shadow-sm ${t ? "border-accent bg-accent text-white" : "border-border bg-background/95 text-transparent"}`
  }, r("svg", {
    viewBox: "0 0 16 16",
    className: "h-3 w-3",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2.2",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": "true"
  }, r("path", { d: "M3.5 8.25 6.5 11.25 12.5 4.75" })))) : null;
}
function Gu({ item: e, onNavigate: t, showReviewStates: n = !1, selected: o = !1, selectionActive: i = !1, onSelect: a = null }) {
  const s = { page: "segment-studio", id: e.videoId };
  return r("article", {
    onClick: i ? (l) => {
      l.button === 0 && a(e.videoId, l.shiftKey);
    } : void 0,
    className: `group relative flex min-h-full flex-col overflow-hidden rounded-md border bg-card shadow-sm transition-colors hover:border-accent/60 ${i ? "cursor-pointer" : ""} ${o ? "border-accent ring-2 ring-accent" : "border-border"}`
  }, [
    i ? null : r("a", {
      key: "link",
      href: `/segment-studio/${e.videoId}`,
      onClick: (l) => kr(l, t, s),
      className: "absolute inset-0 z-[1] rounded-md focus:outline-none focus:ring-2 focus:ring-accent",
      "aria-label": `Open segment editor for ${e.title}`
    }),
    r("div", { key: "media", className: "relative aspect-video bg-black" }, [
      r("img", { key: "image", src: `/api/videos/${e.videoId}/image?maxDimension=640&v=${encodeURIComponent(e.updatedAt)}`, alt: "", loading: "lazy", className: "h-full w-full object-cover" }),
      r(Ss, { key: "selection", item: e, selected: o, selectionActive: i, onSelect: a }),
      e.duration > 0 ? r("span", { key: "duration", className: "absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white" }, hl(e.duration)) : null
    ]),
    r("div", { key: "body", className: "flex flex-1 flex-col gap-1.5 p-2.5" }, [
      r("div", { key: "title", className: "line-clamp-2 text-sm font-semibold leading-snug text-foreground" }, e.title),
      r("div", { key: "meta", className: "flex min-h-4 flex-wrap gap-2 text-[11px] text-secondary" }, [
        e.date ? r("span", { key: "date" }, e.date) : null,
        e.organized ? r("span", { key: "organized" }, "Organized") : null,
        e.isVr ? r("span", { key: "vr" }, "VR") : null
      ]),
      r("div", { key: "segments", className: "mt-auto border-t border-border/50 pt-1.5" }, r(vs, { item: e, showReviewStates: n }))
    ])
  ]);
}
function Bu({ item: e, onNavigate: t, showReviewStates: n = !1, selected: o = !1, selectionActive: i = !1, onSelect: a = null }) {
  const s = { page: "segment-studio", id: e.videoId };
  return r("article", {
    onClick: i ? (l) => {
      l.button === 0 && a(e.videoId, l.shiftKey);
    } : void 0,
    className: `group relative overflow-hidden rounded-md border bg-card ${i ? "cursor-pointer" : ""} ${o ? "border-accent ring-2 ring-accent" : "border-border"}`
  }, [
    r(Ss, { key: "selection", item: e, selected: o, selectionActive: i, onSelect: a }),
    r(i ? "div" : "a", {
      key: "link",
      href: i ? void 0 : `/segment-studio/${e.videoId}`,
      onClick: i ? void 0 : (l) => kr(l, t, s),
      className: "flex items-center gap-3 text-left hover:bg-muted/20 focus:outline-none focus:ring-2 focus:ring-accent",
      "aria-label": `Open segment editor for ${e.title}`
    }, [
      r("img", { key: "image", src: `/api/videos/${e.videoId}/image?maxDimension=320&v=${encodeURIComponent(e.updatedAt)}`, alt: "", loading: "lazy", className: "aspect-video h-20 shrink-0 bg-black object-cover" }),
      r("div", { key: "copy", className: "min-w-0 flex-1 py-2" }, [
        r("div", { key: "title", className: "truncate text-sm font-semibold text-foreground" }, e.title),
        r(vs, { key: "segments", item: e, showReviewStates: n })
      ]),
      r("span", { key: "action", "aria-hidden": "true", className: "shrink-0 px-3 text-secondary" }, "›")
    ])
  ]);
}
function ei({ active: e, onNavigate: t, showBin: n = !1, profile: o }) {
  const i = Nd(o);
  return r("nav", { "aria-label": "Segment Studio", className: "flex items-end justify-between gap-3 border-b border-border" }, [
    r("div", { key: "tabs", className: "flex gap-1" }, i.map((a) => r("a", {
      key: a.key,
      href: a.href,
      onClick: (s) => kr(s, t, a.route),
      "aria-current": e === a.key ? "page" : void 0,
      className: `border-b-2 px-4 py-2 text-sm font-semibold ${e === a.key ? "border-accent text-foreground" : "border-transparent text-secondary hover:text-foreground"}`
    }, a.label))),
    r("div", { key: "actions", className: "mb-1 flex items-center gap-2" }, [
      n && Kn(
        o,
        nn.recyclingBinView
      ) ? r(xs, { key: "bin", onNavigate: t }) : null,
      r(ks, { key: "settings", onNavigate: t })
    ])
  ]);
}
const jo = "segment-studio:recycling-bin-changed";
function _u(e) {
  if (e == null) return "Recycling bin";
  const t = Number(e);
  return !Number.isFinite(t) || t < 0 ? "Recycling bin" : `Recycling bin (${Math.trunc(t)})`;
}
function fr() {
  window.dispatchEvent(new CustomEvent(jo));
}
function xs({ onNavigate: e, compact: t = !1 }) {
  const [n, o] = B(null);
  he(() => {
    let a = !1, s = 0;
    const l = async () => {
      const c = ++s;
      try {
        const u = await re("/bin"), m = Number(u == null ? void 0 : u.totalCount);
        !a && c === s && o(Number.isFinite(m) && m >= 0 ? Math.trunc(m) : null);
      } catch {
        !a && c === s && o(null);
      }
    }, d = () => {
      l();
    };
    return l(), window.addEventListener(jo, d), window.addEventListener("focus", d), () => {
      a = !0, window.removeEventListener(jo, d), window.removeEventListener("focus", d);
    };
  }, []);
  const i = _u(n);
  return r("a", {
    href: "/segment-studio/bin",
    onClick: (a) => kr(a, e, { page: "segment-studio", slug: "bin" }),
    "aria-label": n == null ? "Open recycling bin" : `Open recycling bin, ${n} item${n === 1 ? "" : "s"}`,
    className: `inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 ${t ? "text-xs" : "text-sm"} font-medium text-foreground hover:border-accent/60 hover:bg-muted/40`
  }, [r("span", { key: "icon", "aria-hidden": "true" }, "♲"), r("span", { key: "label" }, i)]);
}
function ks({ onNavigate: e, compact: t = !1 }) {
  return r("a", {
    href: "/segment-studio/settings",
    onClick: (n) => kr(n, e, { page: "segment-studio", slug: "settings" }),
    "aria-label": "Segment Studio settings",
    className: `inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 ${t ? "text-xs" : "text-sm"} font-medium text-foreground hover:border-accent/60 hover:bg-muted/40`
  }, [r("span", { key: "icon", "aria-hidden": "true" }, "⚙"), r("span", { key: "label" }, "Settings")]);
}
function Ku({ mode: e, onModeChange: t, disabled: n = !1 }) {
  function o(i) {
    const a = Ro(i.target.value);
    t == null || t(a);
  }
  return r("label", { className: "block space-y-1 text-xs text-secondary" }, [
    r("span", { key: "label" }, "Mode"),
    r("select", {
      key: "select",
      value: e,
      onChange: o,
      disabled: n,
      className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
    }, [
      r("option", { key: "basic", value: "basic" }, "Basic"),
      r("option", { key: "full", value: "full" }, "Full")
    ]),
    r("span", { key: "help", className: "block max-w-sm" }, "Mode is saved to your Cove user account and applies across browsers.")
  ]);
}
function Uu({ minimum: e, maximum: t, onChange: n }) {
  const o = me(null), [i, a] = B("maximum"), s = (f, h) => {
    const g = Vl(e, t, f, h);
    a(g.coincidentTop), n({ minimum: g.minimum, maximum: g.maximum });
  }, l = (f, h) => {
    var b;
    const g = (b = o.current) == null ? void 0 : b.getBoundingClientRect();
    g && s(f, Wl(h.clientX, g.left, g.width));
  }, d = (f, h) => {
    var g, b;
    h.preventDefault(), (b = (g = h.currentTarget).setPointerCapture) == null || b.call(g, h.pointerId), l(f, h);
  }, c = (f, h) => {
    var g, b;
    (b = (g = h.currentTarget).hasPointerCapture) != null && b.call(g, h.pointerId) && l(f, h);
  }, u = (f, h) => {
    const g = f === "minimum" ? e : t, b = f === "minimum" ? 0 : e, x = f === "minimum" ? t : 1, C = h.shiftKey ? 0.1 : 0.01;
    let p = null;
    ["ArrowLeft", "ArrowDown"].includes(h.key) && (p = g - C), ["ArrowRight", "ArrowUp"].includes(h.key) && (p = g + C), h.key === "PageDown" && (p = g - 0.1), h.key === "PageUp" && (p = g + 0.1), h.key === "Home" && (p = b), h.key === "End" && (p = x), p != null && (h.preventDefault(), s(f, Math.min(x, Math.max(b, p))));
  }, m = (f, h) => r("span", {
    key: f,
    role: "slider",
    tabIndex: 0,
    "aria-label": f === "minimum" ? "Minimum AI confidence" : "Maximum AI confidence",
    "aria-valuemin": Math.round((f === "minimum" ? 0 : e) * 100),
    "aria-valuemax": Math.round((f === "minimum" ? t : 1) * 100),
    "aria-valuenow": Math.round(h * 100),
    "aria-valuetext": `${Math.round(h * 100)} percent`,
    onPointerDown: (g) => d(f, g),
    onPointerMove: (g) => c(f, g),
    onKeyDown: (g) => u(f, g),
    className: "absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full border-2 border-accent bg-card shadow focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-card",
    style: {
      left: `${h * 100}%`,
      touchAction: "none",
      zIndex: e === t && i === f ? 2 : 1
    }
  });
  return r("div", { className: "space-y-2", "data-confidence-range": "true" }, [
    r("div", { key: "values", className: "flex items-center justify-between gap-4 text-xs text-secondary" }, [
      r("span", { key: "minimum" }, ["Minimum ", r("strong", { key: "value", className: "font-mono text-foreground" }, `${Math.round(e * 100)}%`)]),
      r("span", { key: "maximum" }, ["Maximum ", r("strong", { key: "value", className: "font-mono text-foreground" }, `${Math.round(t * 100)}%`)])
    ]),
    r(
      "div",
      { key: "track-wrap", className: "px-2 py-2" },
      r("div", {
        ref: o,
        className: "relative h-2 rounded-full bg-muted"
      }, [
        r("span", {
          key: "selected-range",
          "aria-hidden": "true",
          className: "absolute inset-y-0 rounded-full bg-accent",
          style: { left: `${e * 100}%`, right: `${(1 - t) * 100}%` }
        }),
        m("minimum", e),
        m("maximum", t)
      ])
    )
  ]);
}
function zu({ saving: e, error: t, onSelect: n, onClose: o }) {
  const i = me(null);
  he(() => {
    var l;
    const s = (l = i.current) == null ? void 0 : l.querySelector("input");
    s == null || s.focus({ preventScroll: !0 });
  }, []);
  const a = () => {
    e || o();
  };
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (s) => {
      s.target === s.currentTarget && a();
    },
    onKeyDownCapture: (s) => Dt(s, { onCancel: a })
  }, r("section", {
    ref: i,
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-first-segment-tag-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "w-full max-w-lg space-y-4 rounded-lg border border-border bg-card p-5 shadow-2xl"
  }, [
    r("header", { key: "header", className: "space-y-1" }, [
      r("h2", {
        key: "title",
        id: "segment-studio-first-segment-tag-title",
        className: "text-lg font-semibold text-foreground"
      }, "Choose a tag for the first segment"),
      r(
        "p",
        { key: "description", className: "text-sm text-secondary" },
        "The selected tag creates the first swimlane at the playhead."
      )
    ]),
    r(yr, {
      key: "tag",
      entityType: "tag",
      value: null,
      selectedDisplay: "input",
      selectedLabel: "",
      onChange: (s, l) => {
        s != null && n(s, l == null ? void 0 : l.label);
      },
      disabled: e,
      placeholder: "Find a tag…",
      inputClassName: "w-full rounded-md border border-border bg-surface px-2 py-1.5 text-sm text-foreground",
      creatable: !1,
      allowCreate: !1
    }),
    t ? r("p", { key: "error", role: "status", className: "text-sm text-red-300" }, t) : null,
    r("div", { key: "actions", className: "flex justify-end" }, r("button", {
      type: "button",
      disabled: e,
      onClick: a,
      className: "rounded-md border border-border px-3 py-1.5 text-sm text-secondary hover:bg-muted/40 disabled:opacity-50"
    }, e ? "Creating…" : "Cancel"))
  ]));
}
function Hu({
  filters: e,
  hideDerivedSegments: t,
  performers: n,
  provenanceSources: o,
  reviewCounts: i,
  segments: a,
  segmentGroups: s,
  reviewMode: l = !1,
  onChange: d,
  onHideDerivedChange: c,
  onClose: u
}) {
  const m = Ft(e), f = [...new Map((a || []).map((p) => [
    Number(p.tagId),
    p.tagName || `Tag ${p.tagId}`
  ])).entries()].sort((p, j) => p[1].localeCompare(j[1]) || p[0] - j[0]), h = new Set((a || []).map((p) => Number(p.tagId))), g = (s || []).filter((p) => Number(p.id) === m.segmentGroupId || (p.tags || []).some((j) => h.has(Number(j.tagId)))), b = (p) => d(Ft({ ...m, ...p })), x = (p) => b({
    reviewStates: m.reviewStates.includes(p) ? m.reviewStates.filter((j) => j !== p) : [...m.reviewStates, p]
  }), C = (p) => `rounded-md border px-2.5 py-1.5 text-xs font-medium ${p ? "border-accent bg-accent/20 text-foreground" : "border-border bg-card text-secondary hover:bg-muted/40"}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (p) => {
      p.target === p.currentTarget && u();
    },
    onKeyDownCapture: (p) => Dt(p, { onCancel: u })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-editor-filters-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
  }, [
    r("header", { key: "header", className: "flex items-start justify-between gap-4 border-b border-border px-5 py-4" }, [
      r("div", { key: "copy" }, [
        r("h2", { id: "segment-studio-editor-filters-title", className: "text-lg font-semibold text-foreground" }, "Editor filters"),
        r(
          "p",
          { className: "mt-1 text-sm text-secondary" },
          "These filters apply to the segment rail, swimlanes, selection, counts, and keyboard navigation."
        )
      ]),
      r("button", {
        key: "close",
        type: "button",
        autoFocus: !0,
        onClick: u,
        "aria-label": "Close editor filters",
        className: "rounded-md px-2 py-1 text-xl leading-none text-secondary hover:bg-muted/40 hover:text-foreground"
      }, "×")
    ]),
    r("div", { key: "body", className: "min-h-0 space-y-5 overflow-y-auto p-5" }, [
      l ? r("fieldset", { key: "approval", className: "space-y-2" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "Approval state"),
        r("div", { className: "flex flex-wrap gap-2" }, Rt.map((p) => {
          const j = m.reviewStates.includes(p), Y = Ut[p];
          return r("button", {
            key: p,
            type: "button",
            onClick: () => x(p),
            "aria-pressed": j,
            className: C(j)
          }, `${Y.symbol} ${p} (${i[p] || 0})`);
        }))
      ]) : null,
      l ? r("fieldset", { key: "performer", className: "space-y-2" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "Performer"),
        r("p", { className: "text-xs text-secondary" }, "Any assigned slot may match the selected performer."),
        r("div", { className: "flex flex-wrap gap-2" }, [
          r("button", {
            key: "any",
            type: "button",
            onClick: () => b({ performerId: null }),
            "aria-pressed": m.performerId == null,
            className: C(m.performerId == null)
          }, "All performers"),
          ...n.map((p) => {
            const j = Number(pt(p));
            return r("button", {
              key: j,
              type: "button",
              onClick: () => b({ performerId: j }),
              "aria-pressed": m.performerId === j,
              className: C(m.performerId === j)
            }, p.name);
          })
        ])
      ]) : null,
      r("div", { key: "native-scope", className: "grid gap-3 sm:grid-cols-2" }, [
        r("label", { key: "tag", className: "space-y-1 text-xs text-secondary" }, [
          r("span", { key: "label" }, "Tag"),
          r("select", {
            key: "select",
            value: m.tagId ?? "",
            onChange: (p) => b({
              tagId: p.target.value === "" ? null : Number(p.target.value)
            }),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "all", value: "" }, "All tags"),
            ...f.map(([p, j]) => r("option", { key: p, value: p }, j))
          ])
        ]),
        r("label", {
          key: "segment-group",
          className: "space-y-1 text-xs text-secondary"
        }, [
          r("span", { key: "label" }, "Segment group"),
          r("select", {
            key: "select",
            value: m.segmentGroupId ?? "",
            onChange: (p) => b({
              segmentGroupId: p.target.value === "" ? null : p.target.value === "ungrouped" ? "ungrouped" : Number(p.target.value)
            }),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "all", value: "" }, "All Segment groups"),
            ...g.map((p) => r("option", { key: p.id, value: p.id }, p.name)),
            r("option", { key: "ungrouped", value: "ungrouped" }, "Ungrouped")
          ])
        ])
      ]),
      r("fieldset", { key: "provenance", className: "space-y-2" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "Provenance"),
        r("div", { className: "flex flex-wrap gap-2" }, [
          r("button", {
            key: "all",
            type: "button",
            onClick: () => b({ sourceKey: null }),
            "aria-pressed": m.sourceKey == null,
            className: C(m.sourceKey == null)
          }, "All provenance"),
          ...o.map((p) => r("button", {
            key: p,
            type: "button",
            onClick: () => b({ sourceKey: p }),
            "aria-pressed": m.sourceKey === p,
            title: p,
            className: C(m.sourceKey === p)
          }, zt(p)))
        ])
      ]),
      r("fieldset", { key: "confidence", className: "space-y-3" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "AI confidence"),
        r(
          "p",
          { className: "text-xs text-secondary" },
          "The confidence range applies only to AI segments that record confidence; manual and unscored segments remain visible."
        ),
        r(Uu, {
          minimum: m.confidenceMin,
          maximum: m.confidenceMax,
          onChange: ({ minimum: p, maximum: j }) => b({
            confidenceMin: p,
            confidenceMax: j
          })
        }),
        r("label", {
          key: "unscored",
          className: "flex items-center gap-2 text-xs text-secondary"
        }, [
          r("input", {
            key: "input",
            type: "checkbox",
            checked: m.includeUnscored,
            onChange: (p) => b({
              includeUnscored: p.target.checked
            }),
            className: "h-4 w-4 accent-[var(--color-accent)]"
          }),
          r("span", { key: "label" }, "Include unscored segments")
        ])
      ]),
      l ? r("label", { key: "derived", className: "flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground" }, [
        r("input", {
          key: "input",
          type: "checkbox",
          checked: t,
          onChange: (p) => c(p.target.checked),
          className: "h-4 w-4 accent-[var(--color-accent)]"
        }),
        r(Ru, { key: "icon", hidden: t }),
        r("span", { key: "label" }, "Hide derived segments")
      ]) : null
    ]),
    r("footer", { key: "footer", className: "flex items-center justify-between gap-3 border-t border-border px-5 py-4" }, [
      r("button", {
        key: "reset",
        type: "button",
        onClick: () => {
          d(Ft({})), l && c(!1);
        },
        className: "rounded-md border border-border px-3 py-1.5 text-sm text-secondary hover:bg-muted/40"
      }, "Reset filters"),
      r("button", {
        key: "done",
        type: "button",
        onClick: u,
        className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium text-foreground"
      }, "Done")
    ])
  ]));
}
const ws = "segment-studio-editor-history";
function qu({ history: e, historySaving: t, anchorRef: n, onRestore: o, onClose: i }) {
  const a = me(null);
  return he(() => {
    const s = (d) => {
      wc(d.target, a.current, n == null ? void 0 : n.current) && i();
    }, l = (d) => {
      var m, f, h;
      if (d.key !== "Escape" || d.defaultPrevented || document.querySelector("[role='dialog'], [aria-modal='true']")) return;
      const c = document.activeElement, u = c instanceof Element && (((m = a.current) == null ? void 0 : m.contains(c)) || ((f = n == null ? void 0 : n.current) == null ? void 0 : f.contains(c)));
      d.preventDefault(), i(), u && ((h = n == null ? void 0 : n.current) == null || h.focus({ preventScroll: !0 }));
    };
    return document.addEventListener("pointerdown", s), document.addEventListener("keydown", l), () => {
      document.removeEventListener("pointerdown", s), document.removeEventListener("keydown", l);
    };
  }, [n, i]), r("div", {
    ref: a,
    id: ws,
    role: "group",
    "aria-label": "Editor history",
    className: "absolute right-3 top-full z-30 mt-1 w-full max-w-md rounded-md border border-border bg-surface p-2 shadow-lg"
  }, [
    r("div", { key: "heading", className: "flex items-center justify-between gap-3 px-2 py-1" }, [
      r("h2", { key: "title", className: "text-sm font-semibold text-foreground" }, "Editor history"),
      r("button", {
        key: "close",
        type: "button",
        onClick: i,
        className: "rounded px-2 py-1 text-xs text-secondary hover:bg-muted/40"
      }, "Close")
    ]),
    r("div", { key: "actions", className: "max-h-72 overflow-y-auto" }, [
      ...[...e.actions].reverse().map((s) => r("button", {
        key: s.sequence,
        type: "button",
        disabled: t,
        onClick: () => o(s.sequence),
        "aria-current": e.cursorSequence === s.sequence ? "step" : void 0,
        className: `flex w-full items-center justify-between gap-3 rounded px-2 py-2 text-left text-sm hover:bg-muted/40 disabled:opacity-50 ${s.sequence > e.cursorSequence ? "text-secondary" : "text-foreground"} ${e.cursorSequence === s.sequence ? "bg-accent/15" : ""}`
      }, [
        r("span", { key: "label", className: "min-w-0 flex-1 truncate" }, s.label),
        r("time", {
          key: "time",
          dateTime: s.createdAt,
          className: "shrink-0 text-[10px] text-secondary"
        }, new Date(s.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))
      ])),
      r("button", {
        key: "baseline",
        type: "button",
        disabled: t,
        onClick: () => o(e.baselineSequence),
        "aria-current": e.cursorSequence === e.baselineSequence ? "step" : void 0,
        className: `w-full rounded px-2 py-2 text-left text-sm hover:bg-muted/40 disabled:opacity-50 ${e.cursorSequence === e.baselineSequence ? "bg-accent/15 text-foreground" : "text-secondary"}`
      }, "Before recent changes")
    ])
  ]);
}
function Wu({ reviewMode: e, bindings: t, onClose: n }) {
  const o = Sr.filter((l) => _n(l, e)), i = Gi(o, 1)[0], a = Gi(o), s = ({ category: l, shortcuts: d }) => {
    const c = d.map((u) => r("div", { key: u.id, className: "flex items-center justify-between text-sm" }, [
      r("span", { key: "description", className: "min-w-0 flex-1 text-foreground" }, u.description),
      r(
        "span",
        { key: "bindings", className: "ml-4 flex shrink-0 flex-wrap justify-end gap-2" },
        (t[u.id] ? t[u.id].length > 0 ? t[u.id] : ["Unassigned"] : u.bindings.map(Da)).map((m, f) => r("kbd", { key: `${u.id}:${f}`, className: "rounded bg-surface px-2 py-0.5 font-mono text-xs text-foreground" }, m))
      )
    ]));
    return r("section", { key: l, className: "space-y-2", "aria-label": `${l} shortcuts` }, [
      r("h3", { key: "heading", className: "mb-3 font-semibold text-primary" }, l),
      r("div", { key: "items", className: "space-y-1" }, c)
    ]);
  };
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (l) => {
      l.target === l.currentTarget && n();
    },
    onKeyDownCapture: (l) => Dt(l, { onCancel: n })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-shortcuts-title",
    className: "flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
  }, [
    r("header", { key: "header", className: "flex shrink-0 items-center justify-between gap-4 p-6 pb-4" }, [
      r("h2", { key: "title", id: "segment-studio-shortcuts-title", className: "text-xl font-bold text-foreground" }, "Keyboard shortcuts"),
      r("button", { key: "close", type: "button", autoFocus: !0, onClick: n, className: "rounded-md px-2 py-1 text-xl leading-none text-secondary hover:bg-muted/40 hover:text-foreground", "aria-label": "Close keyboard shortcuts" }, "×")
    ]),
    r("div", { key: "body", className: "min-h-0 overflow-y-auto px-6 pb-6" }, [
      r("div", { key: "mobile", className: "space-y-6 lg:hidden" }, i.map(s)),
      r(
        "div",
        { key: "desktop", className: "hidden items-start gap-6 lg:grid lg:grid-cols-2" },
        a.map((l, d) => r("div", { key: d, className: "space-y-6" }, l.map(s)))
      )
    ])
  ]));
}
function Vu({
  examples: e,
  exporting: t,
  removingExampleId: n,
  onExport: o,
  onRemove: i,
  onClose: a
}) {
  const s = Wc(e), [l, d] = B([]), c = s.map((u) => u.tagName).join("|");
  return he(() => {
    const u = new Set(s.map((m) => m.tagName));
    d((m) => m.filter((f) => u.has(f)));
  }, [c]), r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (u) => {
      u.target === u.currentTarget && !t && n == null && a();
    },
    onKeyDownCapture: (u) => Dt(u, {
      onCancel: t || n != null ? void 0 : a
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-examples-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    style: { maxHeight: "calc(100dvh - 2rem)" }
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r("h2", { key: "title", id: "segment-studio-examples-title", className: "text-lg font-semibold text-foreground" }, "AI Feedback"),
      r("p", { key: "description", className: "mt-1 text-sm text-secondary" }, `${e.length} registered-AI example${e.length === 1 ? "" : "s"} in this video. Expand a tag to inspect or restore examples before export.`)
    ]),
    r("div", { key: "body", className: "min-h-0 flex-1 overflow-y-auto p-5" }, [
      r("div", { key: "items", className: "space-y-3" }, e.length ? s.map((u, m) => {
        const f = l.includes(u.tagName), h = `incorrect-example-tag-${m}`;
        return r("section", {
          key: u.tagName,
          className: "overflow-hidden rounded-md border border-border bg-card"
        }, [
          r("button", {
            key: "toggle",
            type: "button",
            "aria-expanded": f,
            "aria-controls": h,
            onClick: () => d((g) => f ? g.filter((b) => b !== u.tagName) : [...g, u.tagName]),
            className: "flex w-full items-center gap-2 px-3 py-2 text-left",
            style: { background: eo(!1) }
          }, [
            r(
              "span",
              { key: "indicator", "aria-hidden": "true", className: "text-xs text-secondary" },
              f ? "▾" : "▸"
            ),
            r(
              "span",
              { key: "tag", className: "min-w-0 flex-1 truncate text-sm font-semibold text-foreground" },
              u.tagName
            ),
            r(
              "span",
              { key: "count", className: "shrink-0 text-xs text-secondary" },
              `${u.examples.length} example${u.examples.length === 1 ? "" : "s"}`
            )
          ]),
          f ? r("div", {
            key: "examples",
            id: h,
            className: "divide-y divide-border border-t border-border"
          }, u.examples.map((g) => {
            const b = `${Ge(g.startSec)}${g.endSec == null ? "" : ` – ${Ge(g.endSec)}`}`, x = n === g.id;
            return r("div", {
              key: g.id,
              className: "flex items-center justify-between gap-3 px-3 py-2 text-sm"
            }, [
              r(
                "span",
                { key: "time", className: "font-mono text-xs text-secondary" },
                b
              ),
              r("button", {
                key: "remove",
                type: "button",
                disabled: t || n != null,
                onClick: () => i(g),
                "aria-label": `${x ? "Restoring" : "Restore to review"} ${u.tagName} example at ${b}`,
                className: "rounded border border-border px-2 py-1 text-xs font-medium disabled:opacity-50"
              }, x ? "Restoring…" : "Restore to review")
            ]);
          })) : null
        ]);
      }) : [r("p", { key: "empty", className: "text-sm text-secondary" }, "Select one or more segments and press C to collect incorrect examples.")]),
      r(
        "p",
        { key: "artifact-help", className: "mt-4 text-xs text-secondary" },
        "The ZIP contains sampled JPEG frames, legacy metadata.json, and a provenance-rich manifest.json. Download it for manual submission; Segment Studio does not upload it automatically."
      )
    ]),
    r("footer", { key: "footer", className: "flex items-center justify-end gap-2 border-t border-border px-5 py-4" }, [
      r("button", {
        key: "cancel",
        type: "button",
        autoFocus: !0,
        disabled: t || n != null,
        onClick: a,
        className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50"
      }, "Cancel"),
      r("button", {
        key: "confirm",
        type: "button",
        disabled: t || n != null || e.length === 0,
        onClick: o,
        className: "rounded-md border border-cyan-400/60 bg-cyan-500/20 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-cyan-500/30 disabled:opacity-50"
      }, t ? "Capturing frames…" : `Download ${e.length} Example${e.length === 1 ? "" : "s"}`)
    ])
  ]));
}
function Ju({ segments: e, onSelect: t, onClose: n }) {
  const [o, i] = B(""), [a, s] = B(0), l = me(null), d = We(() => Yd(e, o), [e, o]), c = Math.min(a, Math.max(0, d.length - 1)), u = Xd(d);
  he(() => {
    var f;
    (f = l.current) == null || f.scrollIntoView({ block: "nearest" });
  }, [c, o]);
  const m = () => {
    const f = d[c];
    f && t(f.segment || f);
  };
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-start justify-center bg-black/70 p-4 pt-[10vh]",
    onMouseDown: (f) => {
      f.target === f.currentTarget && n();
    }
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-quick-search-title",
    tabIndex: -1,
    className: "flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    onKeyDownCapture: (f) => {
      var h;
      if (f.key === "Tab")
        Jt(f);
      else if (f.key === "Escape")
        f.preventDefault(), f.stopPropagation(), n();
      else if (f.key === "ArrowDown" || f.key === "ArrowUp") {
        f.preventDefault(), f.stopPropagation();
        const g = f.key === "ArrowDown" ? 1 : -1;
        s((b) => d.length ? (b + g + d.length) % d.length : 0);
      } else f.key === "Enter" && !((h = f.nativeEvent) != null && h.isComposing) && (f.preventDefault(), f.stopPropagation(), m());
    }
  }, [
    r("header", { key: "header", className: "border-b border-border p-4" }, [
      r(
        "h2",
        { key: "title", id: "segment-studio-quick-search-title", className: "text-base font-semibold text-foreground" },
        "Select a segment"
      ),
      r("input", {
        key: "input",
        type: "search",
        autoFocus: !0,
        value: o,
        onChange: (f) => {
          i(f.target.value), s(0);
        },
        placeholder: "Search segment tags…",
        "aria-label": "Search segment tags",
        "aria-controls": "segment-studio-quick-search-results",
        "aria-activedescendant": d[c] ? `segment-quick-search-${(d[c].segment || d[c]).id}` : void 0,
        className: "mt-3 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
      })
    ]),
    r("div", {
      key: "results",
      id: "segment-studio-quick-search-results",
      role: "listbox",
      "aria-label": "Matching segments",
      className: "min-h-0 flex-1 overflow-y-auto p-2"
    }, d.length ? d.flatMap((f, h) => {
      var V;
      const g = f.segment || f, b = g.endSec == null ? Ge(g.startSec) : `${Ge(g.startSec)} – ${Ge(g.endSec)}`, x = `${zt(g.sourceKey)}${g.confidence == null ? "" : ` · ${Math.round(g.confidence * 100)}%`}`, C = h === c, p = h > 0 ? d[h - 1].groupKey : null, j = u && f.groupKey !== p ? r("div", {
        key: `group:${f.groupKey}`,
        role: "presentation",
        className: "mb-1 mt-2 rounded-md border border-border bg-muted/30 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-secondary first:mt-0"
      }, f.groupName) : null, Y = r("button", {
        key: g.id,
        id: `segment-quick-search-${g.id}`,
        ref: C ? l : null,
        type: "button",
        role: "option",
        "aria-selected": C,
        onMouseEnter: () => s(h),
        onClick: () => t(g),
        className: `mb-1 flex w-full min-w-0 items-center gap-1.5 rounded-md border px-2 py-1.5 text-left last:mb-0 ${C ? "border-accent bg-accent/15" : "border-border bg-surface hover:bg-muted/40"}`
      }, [
        u ? r("span", { key: "group", className: "sr-only" }, `${f.groupName} group`) : null,
        r(Nn, { key: "review", state: g.reviewState, includeLabel: !1 }),
        r(
          "span",
          { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
          g.tagName || "Tag segment"
        ),
        (V = f.performers) != null && V.length ? r(no, {
          key: "performers",
          performers: f.performers,
          performerAssignments: f.performerAssignments
        }) : null,
        r(
          "span",
          { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" },
          b
        ),
        r("span", {
          key: "provenance",
          className: "max-w-28 shrink truncate text-right text-[10px] text-secondary",
          title: x
        }, x)
      ]);
      return j ? [j, Y] : [Y];
    }) : r("p", { className: "p-6 text-center text-sm text-secondary" }, "No visible segments match that search."))
  ]));
}
function Yu(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e || []) {
    if (!Zr(n)) continue;
    const o = String(n.tagId ?? `name:${n.tagName || ""}`);
    t.has(o) || t.set(o, {
      key: o,
      tagName: n.tagName || "Tag segment",
      drafts: []
    }), t.get(o).drafts.push(n);
  }
  return [...t.values()].map((n) => ({
    ...n,
    drafts: n.drafts.sort((o, i) => o.startSec - i.startSec || String(o.id).localeCompare(String(i.id)))
  })).sort((n, o) => n.tagName.localeCompare(o.tagName) || n.key.localeCompare(o.key));
}
function Qu({
  drafts: e,
  processing: t,
  error: n,
  cancelButtonRef: o,
  onConfirm: i,
  onClose: a
}) {
  const s = We(() => Yu(e), [e]), [l, d] = B([]), c = s.reduce((h, g) => h + g.drafts.length, 0), u = me(null);
  Vo({ confirmRef: u, cancelRef: o, confirmReady: !t && c > 0 });
  const m = (h) => d((g) => g.includes(h) ? g.filter((b) => b !== h) : [...g, h]), f = (h) => `segment-studio-publish-approved-${h.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (h) => {
      h.target === h.currentTarget && !t && a();
    },
    onKeyDownCapture: (h) => Dt(h, {
      onCancel: t ? void 0 : a,
      onConfirm: c > 0 && !t ? i : void 0
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-publish-approved-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    style: { maxHeight: "calc(100dvh - 2rem)" }
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r(
        "h2",
        { key: "title", id: "segment-studio-publish-approved-title", className: "text-lg font-semibold text-foreground" },
        "Publish approved drafts?"
      ),
      r(
        "p",
        { key: "description", className: "mt-1 text-sm text-secondary" },
        "These approved drafts will become native Cove segments. Expand a tag to inspect timing and provenance before publishing."
      )
    ]),
    r("div", { key: "body", className: "min-h-0 flex-1 overflow-y-auto p-5" }, [
      r("dl", { key: "summary", className: "mb-4 grid grid-cols-2 gap-2 rounded-md border border-border bg-surface p-3 text-sm" }, [
        ["Approved drafts", c],
        ["Tags", s.length]
      ].flatMap(([h, g]) => [
        r("dt", { key: `${h}:label`, className: "text-secondary" }, h),
        r("dd", { key: `${h}:value`, className: "font-semibold text-foreground" }, String(g))
      ])),
      s.length ? r("div", { key: "groups", className: "space-y-2" }, s.map((h) => {
        const g = l.includes(h.key);
        return r("section", { key: h.key, className: "overflow-hidden rounded-md border border-border bg-surface" }, [
          r("button", {
            key: "toggle",
            type: "button",
            disabled: t,
            "aria-expanded": g,
            "aria-controls": f(h),
            onClick: () => m(h.key),
            className: "flex w-full items-center gap-2 px-3 py-2 text-left disabled:opacity-50",
            style: { background: eo(!1) }
          }, [
            r("span", { key: "indicator", "aria-hidden": "true", className: "shrink-0 text-xs text-secondary" }, g ? "▾" : "▸"),
            r("span", { key: "tag", className: "min-w-0 flex-1 truncate text-sm font-semibold text-foreground" }, h.tagName),
            r(
              "span",
              { key: "count", className: "shrink-0 text-xs text-secondary" },
              `${h.drafts.length} draft${h.drafts.length === 1 ? "" : "s"}`
            )
          ]),
          g ? r("div", {
            key: "drafts",
            id: f(h),
            className: "divide-y divide-border border-t border-border"
          }, h.drafts.map((b) => {
            const x = b.endSec == null ? Ge(b.startSec) : `${Ge(b.startSec)} – ${Ge(b.endSec)}`, C = `${zt(b.sourceKey)}${b.confidence == null ? "" : ` · ${Math.round(b.confidence * 100)}%`}`;
            return r("div", { key: b.id, className: "flex min-w-0 items-center gap-1.5 bg-card px-2 py-1.5" }, [
              r(Nn, { key: "review", state: b.reviewState, includeLabel: !1 }),
              r("span", { key: "time", className: "min-w-0 flex-1 whitespace-nowrap font-mono text-xs text-foreground" }, x),
              r("span", {
                key: "provenance",
                className: "max-w-36 shrink truncate text-right text-[10px] text-secondary",
                title: C
              }, C)
            ]);
          })) : null
        ]);
      })) : r(
        "p",
        { key: "empty", className: "rounded-md border border-dashed border-border p-6 text-center text-sm text-secondary" },
        "No unpublished approved drafts are available."
      )
    ]),
    n ? r("p", { key: "error", role: "alert", className: "mx-5 mb-3 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" }, n) : null,
    r("footer", { key: "footer", className: "flex items-center justify-end gap-2 border-t border-border px-5 py-4" }, [
      r("button", {
        key: "cancel",
        ref: o,
        type: "button",
        disabled: t,
        onClick: a,
        className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50"
      }, "Cancel"),
      r("button", {
        key: "confirm",
        ref: u,
        type: "button",
        disabled: t || c === 0,
        onClick: i,
        className: "rounded-md border border-emerald-500/60 bg-emerald-500/20 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-emerald-500/30 disabled:opacity-50"
      }, t ? "Publishing…" : `Publish ${c} approved draft${c === 1 ? "" : "s"}`)
    ])
  ]));
}
function Xu({ candidates: e, processing: t, error: n, onConfirm: o, onClose: i }) {
  const a = Jd(e), [s, l] = B(() => /* @__PURE__ */ new Set()), [d, c] = B(() => new Set(a.map((b) => b.key))), u = a.flatMap((b) => d.has(b.key) ? b.candidates : []), m = (b) => l((x) => {
    const C = new Set(x);
    return C.has(b) ? C.delete(b) : C.add(b), C;
  }), f = (b) => c((x) => {
    const C = new Set(x);
    return C.has(b) ? C.delete(b) : C.add(b), C;
  }), h = (b) => b.assignment.map(({ slot: x, performer: C }) => `${x.label || `Slot ${x.sortOrder + 1}`}: ${C.name}`).join(", "), g = (b) => `segment-studio-auto-assign-${b.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (b) => {
      b.target === b.currentTarget && !t && i();
    },
    onKeyDownCapture: (b) => {
      b.key === "Enter" && b.target instanceof HTMLInputElement || Dt(b, {
        onCancel: t ? void 0 : i,
        onConfirm: u.length && !t ? () => o(u) : void 0
      });
    }
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-auto-assign-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "flex max-h-[80vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r("h2", { key: "title", id: "segment-studio-auto-assign-title", className: "text-lg font-semibold text-foreground" }, "Auto-Assign Performers"),
      r(
        "p",
        { key: "description", className: "mt-1 text-sm text-secondary" },
        `${e.length} unfilled segment${e.length === 1 ? "" : "s"} ${e.length === 1 ? "has" : "have"} one valid complete assignment. Only these reviewed segments can change.`
      )
    ]),
    r(
      "div",
      { key: "body", className: "min-h-0 flex-1 overflow-y-auto p-5" },
      e.length ? r("div", { className: "space-y-3" }, a.map((b) => r("section", { key: b.key, className: "overflow-hidden rounded-md border border-border bg-surface" }, [
        r("header", {
          key: "header",
          className: "flex min-w-0 flex-wrap items-center gap-2 border-b border-border px-3 py-2",
          style: { background: eo(!1) }
        }, [
          r("input", {
            key: "selected",
            type: "checkbox",
            checked: d.has(b.key),
            disabled: t,
            onChange: () => f(b.key),
            "aria-label": `Include ${b.tagName} assignment: ${h(b)}`,
            className: "h-4 w-4 shrink-0 accent-violet-500"
          }),
          r("button", {
            key: "toggle",
            type: "button",
            disabled: t,
            "aria-expanded": s.has(b.key),
            "aria-controls": g(b),
            "aria-label": `${s.has(b.key) ? "Collapse" : "Expand"} ${b.tagName} assignment: ${h(b)}`,
            onClick: () => m(b.key),
            className: "shrink-0 rounded px-1 text-sm text-secondary hover:bg-muted/50 hover:text-foreground disabled:opacity-50"
          }, s.has(b.key) ? "▾" : "▸"),
          r(
            "span",
            { key: "tag", className: "min-w-24 flex-1 truncate text-sm font-semibold text-foreground" },
            b.tagName
          ),
          r(
            "span",
            { key: "performers", className: "flex min-w-0 flex-wrap items-center gap-2" },
            b.assignment.map(({ slot: x, performer: C }) => {
              const p = x.label || `Slot ${x.sortOrder + 1}`;
              return r("span", {
                key: x.slotDefinitionId,
                className: "flex items-center gap-1",
                "aria-label": `${p}: ${C.name}`
              }, [
                r("span", {
                  key: "assignment",
                  "aria-hidden": "true",
                  className: "max-w-28 truncate text-[10px] font-medium text-secondary",
                  title: `${p}: ${C.name}`
                }, `${p}: ${C.name}`),
                r(vr, {
                  key: "avatar",
                  performer: { id: C.performerId, name: C.name },
                  compact: !0
                })
              ]);
            })
          ),
          r(gn, { key: "states", counts: b.counts }),
          r("button", {
            key: "assign-group",
            type: "button",
            disabled: t,
            onClick: () => o(b.candidates),
            "aria-label": `Auto-Assign ${b.tagName}: ${h(b)}`,
            className: "shrink-0 rounded-md border border-violet-400/60 bg-violet-500/15 px-2 py-1 text-[10px] font-medium text-foreground hover:bg-violet-500/25 disabled:opacity-50"
          }, `Auto-Assign (${b.candidates.length})`)
        ]),
        s.has(b.key) ? r(
          "div",
          { key: "segments", id: g(b), className: "divide-y divide-border/70" },
          b.candidates.map((x) => {
            const C = x.endSec == null ? Ge(x.startSec) : `${Ge(x.startSec)} – ${Ge(x.endSec)}`, p = `${zt(x.sourceKey)}${x.confidence == null ? "" : ` · ${Math.round(x.confidence * 100)}%`}`;
            return r("div", {
              key: x.id,
              className: "flex min-w-0 items-center gap-1.5 bg-card px-2 py-1.5"
            }, [
              r(Nn, { key: "review", state: x.reviewState, includeLabel: !1 }),
              r(
                "span",
                { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
                x.tagName || "Tag segment"
              ),
              r(
                "span",
                { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" },
                C
              ),
              r("span", {
                key: "provenance",
                className: "max-w-28 shrink truncate text-right text-[10px] text-secondary",
                title: p
              }, p)
            ]);
          })
        ) : null
      ]))) : r(
        "p",
        { className: "rounded-md border border-dashed border-border p-6 text-center text-sm text-secondary" },
        "No segments have completely unfilled performer slots."
      )
    ),
    n ? r("p", { key: "error", role: "alert", className: "mx-5 mb-3 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" }, n) : null,
    r("footer", { key: "footer", className: "flex items-center justify-end gap-2 border-t border-border px-5 py-4" }, [
      r("button", { key: "cancel", type: "button", disabled: t, onClick: i, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Cancel"),
      r("button", {
        key: "confirm",
        type: "button",
        autoFocus: !0,
        disabled: t || u.length === 0,
        onClick: () => o(u),
        className: "rounded-md border border-violet-400/60 bg-violet-500/20 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-violet-500/30 disabled:opacity-50"
      }, t ? "Assigning…" : `Auto-Assign ${u.length} Segment${u.length === 1 ? "" : "s"}`)
    ])
  ]));
}
function Zu({ preview: e, onConfirm: t, onClose: n }) {
  const o = Number(e.selectedSegmentCount) || 0, i = Number(e.dependentSegmentCount) || 0, a = Number(e.deletedSegmentCount) || o + i, s = Number(e.retainedSharedSegmentCount) || 0, l = Number(e.deferredRejectedSegmentCount) || 0;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (d) => {
      d.target === d.currentTarget && n();
    },
    onKeyDownCapture: (d) => Dt(d, { onCancel: n, onConfirm: t })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-delete-rejected-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "w-full max-w-lg overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r("h2", { key: "title", id: "segment-studio-delete-rejected-title", className: "text-lg font-semibold text-foreground" }, "Permanently delete rejected segments?"),
      r(
        "p",
        { key: "summary", className: "mt-1 text-sm text-secondary" },
        `${o} rejected segment${o === 1 ? "" : "s"}${i ? ` and ${i} dependent derived segment${i === 1 ? "" : "s"}` : ""} will be deleted (${a} total).`
      )
    ]),
    r("div", { key: "body", className: "space-y-2 px-5 py-4 text-sm text-secondary" }, [
      s ? r("p", { key: "retained" }, `${s} shared derived segment${s === 1 ? "" : "s"} will be kept.`) : null,
      l ? r("p", { key: "deferred" }, `${l} feedback-protected rejected segment${l === 1 ? "" : "s"} will be kept until AI feedback is exported.`) : null,
      r("p", { key: "warning", className: "font-medium text-foreground" }, "This cannot be undone.")
    ]),
    r("footer", { key: "footer", className: "flex justify-end gap-2 border-t border-border px-5 py-4" }, [
      r("button", { key: "cancel", type: "button", onClick: n, className: "rounded-md border border-border px-3 py-1.5 text-sm" }, "Cancel"),
      r("button", { key: "confirm", type: "button", autoFocus: !0, onClick: t, className: "rounded-md border border-destructive/60 bg-destructive/15 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-destructive/25" }, "Delete permanently")
    ])
  ]));
}
function em({
  merge: e,
  processing: t,
  undoable: n = !1,
  cancelButtonRef: o,
  onConfirm: i,
  onClose: a
}) {
  const [s, l] = B(!1), d = me(null);
  if (Vo({ confirmRef: d, cancelRef: o, confirmReady: !t }), !e) return null;
  const c = e.endSec == null ? "open end" : Ge(e.endSec);
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (u) => {
      u.target === u.currentTarget && !t && a();
    },
    onKeyDownCapture: (u) => Dt(u, {
      onCancel: t ? void 0 : a,
      onConfirm: t ? void 0 : () => i(s)
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-merge-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "w-full max-w-lg rounded-lg border border-border bg-card shadow-2xl"
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r(
        "h2",
        { key: "title", id: "segment-studio-merge-title", className: "text-lg font-semibold text-foreground" },
        `Merge ${e.segments.length} selected segments?`
      ),
      r(
        "p",
        { key: "range", className: "mt-1 font-mono text-xs text-secondary" },
        `${Ge(e.startSec)} – ${c}`
      )
    ]),
    r("div", { key: "body", className: "space-y-3 px-5 py-4 text-sm text-secondary" }, [
      r(
        "p",
        { key: "survivor" },
        n ? "The chronologically first segment is retained and replaces the other selected native ranges." : "The chronologically first segment is retained and the others are permanently removed."
      ),
      r(
        "p",
        { key: "provenance" },
        n ? "The merged result becomes manually sourced. You can undo the native merge from the editor toolbar." : "The merged result becomes manually sourced; model, confidence, and active provenance are removed. This cannot be undone."
      ),
      r("label", { key: "skip", className: "flex items-center gap-2 rounded-md border border-border bg-surface px-3 py-2 text-foreground" }, [
        r("input", {
          key: "input",
          type: "checkbox",
          checked: s,
          onChange: (u) => l(u.target.checked),
          className: "h-4 w-4 accent-[var(--color-accent)]"
        }),
        r("span", { key: "label" }, "Do not ask again")
      ])
    ]),
    r("footer", { key: "footer", className: "flex justify-end gap-2 border-t border-border px-5 py-4" }, [
      r("button", {
        key: "cancel",
        ref: o,
        type: "button",
        disabled: t,
        onClick: a,
        className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50"
      }, "Cancel"),
      r("button", {
        key: "confirm",
        ref: d,
        type: "button",
        disabled: t,
        onClick: () => i(s),
        className: "rounded-md border border-destructive/60 bg-destructive/15 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-destructive/25 disabled:opacity-50"
      }, t ? "Merging…" : "Merge segments")
    ])
  ]));
}
function tm(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e || []) {
    const o = String(n.rootItemId || `${n.rootTagName}:${n.rootStartSec}`);
    t.has(o) || t.set(o, {
      key: o,
      rootTagName: n.rootTagName || n.sourceTagName,
      rootStartSec: n.rootStartSec,
      outputs: []
    }), t.get(o).outputs.push(n);
  }
  return [...t.values()];
}
function nm({ preview: e, loading: t, processing: n, error: o, cancelButtonRef: i, onConfirm: a, onClose: s }) {
  var m, f;
  const l = e ? e.createCount + e.linkCount : 0, d = me(null);
  Vo({ confirmRef: d, cancelRef: i, confirmReady: !t && !n && l > 0 && !o });
  const c = ((m = e == null ? void 0 : e.outputs) == null ? void 0 : m.slice(0, 200)) || [], u = tm(c);
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (h) => {
      h.target === h.currentTarget && !n && s();
    },
    onKeyDownCapture: (h) => Dt(h, {
      onCancel: n ? void 0 : s,
      onConfirm: e && l > 0 && !n ? a : void 0
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-materialize-derived-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    style: { maxHeight: "calc(100dvh - 2rem)" }
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r("h2", { key: "title", id: "segment-studio-materialize-derived-title", className: "text-lg font-semibold text-foreground" }, "Auto-Materialize Derived Segments"),
      r(
        "p",
        { key: "description", className: "mt-1 text-sm text-secondary" },
        "Preview derivation rules before creating or linking any segments."
      )
    ]),
    r(
      "div",
      { key: "body", className: "min-h-0 flex-1 overflow-y-auto p-5" },
      t ? r("p", { className: "rounded-md border border-dashed border-border p-6 text-center text-sm text-secondary" }, "Analyzing derived segments…") : e ? r("div", { className: "space-y-4" }, [
        r("dl", { key: "summary", className: "grid grid-cols-2 gap-2 rounded-md border border-border bg-surface p-3 text-sm sm:grid-cols-5" }, [
          ["Source roots", e.sourceCount],
          ["Create", e.createCount],
          ["Link existing", e.linkCount],
          ["Already materialized", e.alreadyMaterializedCount],
          ["Conflicts skipped", e.conflictCount || 0]
        ].flatMap(([h, g]) => [
          r("dt", { key: `${h}:label`, className: "text-secondary" }, h),
          r("dd", { key: `${h}:value`, className: "font-semibold text-foreground" }, String(g))
        ])),
        e.conflictCount > 0 ? r(
          "p",
          { key: "conflicts", role: "status", className: "rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-sm text-foreground" },
          `${e.conflictCount} existing derivation ${e.conflictCount === 1 ? "branch was" : "branches were"} skipped because its lineage no longer matches the active rule. Resolve these through lineage maintenance.`
        ) : null,
        u.length ? r("div", { key: "outputs", className: "space-y-2" }, [
          ...u.map((h) => r("article", {
            key: h.key,
            className: "rounded-md border border-border bg-surface p-3"
          }, [
            r("div", { key: "root", className: "flex min-w-0 items-center gap-2" }, [
              r(
                "span",
                { key: "tag", className: "min-w-0 flex-1 truncate text-sm font-semibold text-foreground" },
                `${h.rootTagName} @ ${Ge(h.rootStartSec)}`
              ),
              r(
                "span",
                { key: "count", className: "shrink-0 text-xs font-medium text-secondary" },
                `${h.outputs.length} ${h.outputs.length === 1 ? "change" : "changes"}`
              )
            ]),
            r(
              "div",
              { key: "tree", className: "mt-2 space-y-1 border-l border-border pl-2" },
              h.outputs.map((g, b) => r("div", {
                key: `${g.ruleId}:${g.depth}:${b}`,
                className: "flex min-w-0 items-center gap-2 text-sm",
                style: { marginLeft: `${Math.max(0, g.depth - 1) * 1.25}rem` }
              }, [
                r("span", { key: "branch", "aria-hidden": "true", className: "shrink-0 text-secondary" }, "↳"),
                r(
                  "span",
                  { key: "tags", className: "min-w-0 flex-1 truncate text-foreground" },
                  `${g.sourceTagName} → ${g.derivedTagName}`
                ),
                r("span", { key: "depth", className: "shrink-0 text-[11px] text-secondary" }, `Level ${g.depth}`),
                r(
                  "span",
                  { key: "action", className: "shrink-0 rounded-full border border-border px-2 py-0.5 text-[11px] font-medium text-foreground" },
                  g.action === "create" ? "Create" : "Link existing"
                )
              ]))
            )
          ])),
          (((f = e.outputs) == null ? void 0 : f.length) || 0) > c.length ? r(
            "p",
            { key: "more", className: "text-xs text-secondary" },
            `${e.outputs.length - c.length} additional output${e.outputs.length - c.length === 1 ? "" : "s"} omitted from this preview list.`
          ) : null
        ]) : r(
          "p",
          { key: "empty", className: "rounded-md border border-dashed border-border p-6 text-center text-sm text-secondary" },
          e.conflictCount > 0 ? "No safe materialization changes are available until the conflicting lineage is resolved." : "Every applicable derivation is already materialized."
        )
      ]) : null
    ),
    o ? r("p", { key: "error", role: "alert", className: "mx-5 mb-3 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive" }, o) : null,
    r("footer", { key: "footer", className: "flex items-center justify-end gap-2 border-t border-border px-5 py-4" }, [
      r("button", { key: "cancel", ref: i, type: "button", disabled: n, onClick: s, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Cancel"),
      r("button", {
        key: "confirm",
        ref: d,
        type: "button",
        disabled: t || n || l === 0,
        onClick: a,
        className: "rounded-md border border-indigo-400/60 bg-indigo-500/20 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-indigo-500/30 disabled:opacity-50"
      }, n ? "Materializing…" : `Materialize ${l} change${l === 1 ? "" : "s"}`)
    ])
  ]));
}
function rm({
  compatibilityMode: e,
  selectedSegment: t,
  selectedSegments: n = [],
  selectedGroups: o = [],
  saveMessage: i,
  savingSegmentId: a,
  selectionBusy: s = a != null,
  creatingSegmentId: l = null,
  saveTag: d,
  saveTiming: c,
  slotStatus: u,
  performerSlotsAvailable: m,
  selectedPerformerSlots: f,
  performerSlots: h,
  detail: g,
  video: b,
  slotButtonRef: x,
  tagSearchRef: C,
  onDetailChange: p,
  setSaveMessage: j,
  acquireSaveLock: Y,
  onSlotsChanged: V,
  onRecordHistory: U,
  onCancelQueuedReview: $,
  splitSegment: E,
  duplicateSegment: k,
  provenance: y,
  lineage: M,
  onNavigateLineageItem: L,
  tagEditing: F,
  onCancelTagEditing: A,
  detailPanelRef: _,
  onReduceSelection: J
}) {
  var pe, Se, xe;
  const P = me(null), X = me(null), le = () => {
    var z;
    (z = X.current) == null || z.call(X), X.current = null;
  }, ie = me(null), ke = me(null), ce = me(null), je = me(null), [ye, ae] = B(!1);
  he(() => {
    P.current && (P.current.scrollTop = 0), ae(!1);
  }, [t == null ? void 0 : t.id]), he(() => {
    var z, ge;
    ye && ((ge = (z = ie.current) == null ? void 0 : z.querySelector("input, select, button")) == null || ge.focus({ preventScroll: !0 }));
  }, [ye]);
  function ee() {
    ae(!1), requestAnimationFrame(() => {
      var z;
      return (z = x.current) == null ? void 0 : z.focus({ preventScroll: !0 });
    });
  }
  if (n.length > 1) {
    const z = !n.some((W) => W.isDerived), ge = e && m ? $c(h, n) : null, de = (ge == null ? void 0 : ge.map((W, G) => {
      var I;
      const T = n[G];
      return {
        segmentId: T.nativeSegmentId,
        itemId: T.published ? null : T.itemId,
        revision: (I = g.performerSlotRevisions) == null ? void 0 : I[T.id],
        slots: W
      };
    })) || [];
    return r(Fo.Fragment, null, [
      r(Au, {
        key: "details",
        selectedGroups: o,
        selectedSegments: n,
        activeSegmentId: t == null ? void 0 : t.id,
        detailPanelRef: _,
        onReduceSelection: J,
        reviewable: e,
        tagEditable: z,
        slotsEditable: de.length > 0 && a == null,
        onEditSlots: () => ae(!0),
        slotButtonRef: x,
        saveMessage: i
      }),
      F && z ? r("div", {
        key: "multi-tag-dialog-overlay",
        className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
        onMouseDown: (W) => {
          W.target === W.currentTarget && A();
        },
        onKeyDownCapture: (W) => Dt(W, { onCancel: A })
      }, r("section", {
        ref: C,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "segment-studio-multi-tag-dialog-title",
        className: "w-full max-w-lg space-y-3 rounded-lg border border-border bg-card p-4 shadow-2xl"
      }, [
        r("header", { key: "header", className: "space-y-1" }, [
          r("h2", {
            key: "title",
            id: "segment-studio-multi-tag-dialog-title",
            className: "text-base font-semibold text-foreground"
          }, `Change tag for ${n.length} segments`),
          r(
            "p",
            { key: "description", className: "text-xs text-secondary" },
            "Choose one tag to apply across the complete selection."
          )
        ]),
        r(yr, {
          key: "tag",
          entityType: "tag",
          value: null,
          selectedDisplay: "input",
          selectedLabel: "",
          onChange: (W, G) => W == null ? A() : d(W, G == null ? void 0 : G.label),
          disabled: a != null,
          placeholder: "Find a tag…",
          inputClassName: "w-full rounded-md border border-border bg-surface px-2 py-1.5 text-sm text-foreground",
          creatable: !1,
          allowCreate: !1
        }),
        r("button", {
          key: "cancel",
          type: "button",
          onClick: A,
          className: "rounded-md border border-border px-3 py-1.5 text-sm text-secondary hover:bg-muted/40"
        }, "Cancel")
      ])) : null,
      ye && de.length > 0 ? r("div", {
        key: "performer-slot-dialog-overlay",
        className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
        onMouseDown: (W) => {
          W.target === W.currentTarget && ee();
        },
        onKeyDownCapture: (W) => {
          var T, I;
          if (!(typeof ((T = W.target) == null ? void 0 : T.closest) == "function" ? W.target.closest("input, textarea, select, [contenteditable='true']") : null) && !W.repeat && !W.ctrlKey && !W.altKey && !W.metaKey && !W.shiftKey && /^[1-9]$/.test(W.key) && ((I = je.current) != null && I.call(je, Number(W.key) - 1))) {
            W.preventDefault(), W.stopPropagation();
            return;
          }
          Dt(W, { onCancel: ee });
        }
      }, r("section", {
        ref: ie,
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": "segment-studio-multi-slot-dialog-title",
        tabIndex: -1,
        className: "flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
      }, [
        r("header", { key: "header", className: "flex items-start justify-between gap-4 border-b border-border px-4 py-3" }, [
          r("div", { key: "copy" }, [
            r("h2", { key: "title", id: "segment-studio-multi-slot-dialog-title", className: "text-base font-semibold text-foreground" }, "Performer slots"),
            r("p", { key: "description", className: "mt-0.5 text-xs text-secondary" }, "Assign the shared performer-slot shape across the selection.")
          ]),
          r("button", { key: "close", type: "button", onClick: ee, className: "rounded-md border border-border px-2 py-1 text-sm text-secondary hover:bg-muted/40", "aria-label": "Close performer slots" }, "×")
        ]),
        r("div", { key: "body", className: "min-h-0 overflow-y-auto p-4" }, r($u, {
          videoId: b.id,
          targets: de,
          performerCandidates: g.performerCandidates || [],
          shortcutRef: je,
          acquireSaveLock: () => Y("slots", -1),
          onSaved: async ({ beforeState: W, afterState: G }) => {
            await U(
              "performer-slots.assign",
              `Assigned performers to ${de.length} segments`,
              W,
              G
            ), ee(), await V();
          },
          onConflict: V
        }))
      ])) : null
    ]);
  }
  return r("div", {
    ref: (z) => {
      P.current = z, _ && (_.current = z);
    },
    tabIndex: -1,
    role: "region",
    "aria-label": "Selected segment editor",
    "data-active-segment-scroll": "true",
    className: "min-h-0 space-y-2 overflow-y-auto rounded-md border border-border bg-card p-3 focus:outline-none focus:ring-2 focus:ring-accent"
  }, [
    r("div", { key: "selected-header", className: "min-w-0 space-y-1.5" }, [
      r("div", { key: "title-row", className: "flex min-w-0 items-center gap-1.5" }, [
        e && t ? r(Nn, { key: "state", state: t.reviewState, includeLabel: !1 }) : null,
        t != null && t.isDerived ? r(oo, { key: "derived" }) : null,
        t && F ? r("div", {
          key: "tag-editor",
          ref: C,
          className: "min-w-0 flex-1",
          onKeyDownCapture: (z) => {
            z.key === "Escape" && (z.preventDefault(), z.stopPropagation(), A());
          },
          onKeyDown: (z) => {
            Nc(z, t.tagName) && (z.preventDefault(), z.stopPropagation(), d(t.tagId));
          }
        }, r(yr, {
          entityType: "tag",
          value: t.tagId,
          selectedDisplay: "input",
          selectedLabel: t.tagName,
          onChange: (z, ge) => z == null ? A() : d(z, ge == null ? void 0 : ge.label),
          // Until lineage loads, the projection's derived flag says whether a rule sets the tag.
          disabled: bd(s ? a ?? -1 : null, t.id, l) || (M.data ? M.data.tagReadOnly === !0 : t.isDerived === !0),
          placeholder: "Find a tag…",
          inputClassName: "w-full rounded-md border border-border bg-surface px-2 py-1 text-sm text-foreground",
          creatable: !1,
          allowCreate: !1
        })) : t ? r("div", { key: "selected", className: "min-w-0 flex-1 truncate text-sm font-semibold text-foreground" }, t.tagName || "Tag segment") : r("div", { key: "none", className: "text-sm text-secondary" }, "No segment selected")
      ]),
      t ? r("div", { key: "timing-row", className: "flex items-center gap-2 font-mono text-xs text-secondary" }, [
        r("span", { key: "start" }, Ge(t.startSec)),
        t.endSec == null ? null : r("span", { key: "time-separator" }, "–"),
        t.endSec == null ? null : r("span", { key: "end" }, Ge(t.endSec))
      ]) : null,
      e && t && (u === "empty" || u === "partial") ? r("div", { key: "slots-row" }, r(Iu, { status: u })) : null,
      t && m && f.length > 0 ? r("div", {
        key: "slot-assignments",
        role: "group",
        "aria-label": "Performer slots",
        className: "rounded-md border border-border bg-surface p-2"
      }, r(ss, {
        assignments: f.map((z) => {
          const ge = Ac(z);
          return {
            key: String(z.slotDefinitionId),
            label: ge.label,
            performer: ge.filled ? { id: Number(z.performerId), name: ge.performer } : null,
            title: ge.title
          };
        })
      })) : null,
      i ? r("span", { key: "save", role: "status", "aria-live": "polite", className: "block text-xs text-secondary" }, i) : null
    ]),
    t ? r(Eu, {
      key: `provenance:${t.id}`,
      segment: t,
      provenance: y
    }) : null,
    t ? r("div", { key: "controls", hidden: !0 }, [
      r("section", { key: "lineage", "aria-label": "Segment lineage", className: "rounded-md border border-border bg-surface p-2" }, [
        r("h3", { key: "heading", className: "text-[11px] font-semibold uppercase tracking-wide text-secondary" }, "Lineage"),
        M.loading ? r("p", { key: "loading", className: "mt-1 text-xs text-secondary" }, "Loading lineage…") : M.error ? r("p", { key: "error", className: "mt-1 text-xs text-secondary" }, M.error) : M.data ? r("div", { key: "details", className: "mt-1 space-y-1 text-xs text-secondary" }, [
          r(
            "p",
            { key: "summary" },
            `${M.data.derived ? "Derived segment" : "Root segment"} · ${M.data.componentSize} segment${M.data.componentSize === 1 ? "" : "s"} · ${M.data.integrityState}`
          ),
          (pe = M.data.parents) != null && pe.length ? r("div", { key: "parents" }, [
            r("span", { key: "label" }, "Parents: "),
            ...M.data.parents.map((z) => r("button", {
              key: z.nodeId,
              type: "button",
              onClick: () => L(z.itemId),
              className: "mr-1 underline decoration-dotted hover:text-foreground"
            }, `${z.ruleKey} ${z.ruleVersion}`))
          ]) : null,
          (Se = M.data.children) != null && Se.length ? r("p", { key: "children" }, `Children: ${M.data.children.length}`) : null
        ]) : r("p", { key: "empty", className: "mt-1 text-xs text-secondary" }, "No lineage recorded.")
      ]),
      r("div", { key: "actions", className: "flex flex-wrap items-center gap-2" }, [
        r("button", { key: "apply", type: "button", disabled: s, onClick: c, className: "rounded-md border border-accent bg-accent/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent/25 disabled:opacity-50" }, "Save timing"),
        e ? r("button", {
          key: "slots",
          ref: x,
          type: "button",
          disabled: a != null || !m || f.length === 0,
          onClick: () => ae(!0),
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50",
          title: m ? f.length === 0 ? "No performer slots are defined for this segment tag." : "Assign performers; candidates matching each slot's gender hints are ranked first." : "Performer slot details are unavailable for your current access."
        }, f.length === 0 ? "No performer slots" : "Edit performer slots") : null,
        r("button", {
          key: "split",
          type: "button",
          disabled: s,
          onClick: E,
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
        }, "Split at playhead"),
        r("button", {
          key: "duplicate",
          type: "button",
          disabled: s,
          onClick: () => k(!1),
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
        }, "Duplicate in place"),
        r("button", {
          key: "duplicate-at-playhead",
          type: "button",
          disabled: s,
          onClick: () => k(!0),
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
        }, "Duplicate at playhead")
      ])
    ]) : null,
    ye && e && t && m && f.length > 0 ? r("div", {
      key: "performer-slot-dialog-overlay",
      className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
      onMouseDown: (z) => {
        z.target === z.currentTarget && ee();
      },
      onKeyDownCapture: (z) => {
        var de, W;
        if (!(typeof ((de = z.target) == null ? void 0 : de.closest) == "function" ? z.target.closest("input, textarea, select, [contenteditable='true']") : null) && !z.repeat && !z.ctrlKey && !z.altKey && !z.metaKey && !z.shiftKey && /^[1-9]$/.test(z.key) && ((W = ce.current) != null && W.call(ce, Number(z.key) - 1))) {
          z.preventDefault(), z.stopPropagation();
          return;
        }
        Dt(z, {
          onCancel: ee,
          onConfirm: () => {
            var G;
            return (G = ke.current) == null ? void 0 : G.click();
          }
        });
      }
    }, r("section", {
      ref: ie,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": "segment-studio-slot-dialog-title",
      "data-performer-slot-dialog": "true",
      className: "flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
    }, [
      r("header", { key: "header", className: "flex shrink-0 items-start justify-between gap-4 border-b border-border px-4 py-3" }, [
        r("div", { key: "copy" }, [
          r("h2", { key: "title", id: "segment-studio-slot-dialog-title", className: "text-base font-semibold text-foreground" }, "Performer slots"),
          r("p", { key: "description", className: "mt-0.5 text-xs text-secondary" }, "Candidates matching each slot's gender hints are ranked first.")
        ]),
        r("button", { key: "close", type: "button", onClick: ee, className: "rounded-md border border-border px-2 py-1 text-sm text-secondary hover:bg-muted/40", "aria-label": "Close performer slots" }, "×")
      ]),
      r("div", { key: "body", className: "min-h-0 overflow-y-auto p-4" }, r(Cu, {
        key: `${t.id}:${g.performerSlotsRevision || g.slotRevision || ""}`,
        videoId: b.id,
        segmentId: t.nativeSegmentId,
        itemId: t.published ? null : t.itemId,
        slots: f,
        revision: (xe = g.performerSlotRevisions) == null ? void 0 : xe[t.id],
        performerCandidates: g.performerCandidates || [],
        confirmRef: ke,
        shortcutRef: ce,
        onOptimisticSave: (z) => {
          const ge = Y("slots", t.id);
          if (!ge)
            return j("Wait for the current save to finish before saving performer slots."), !1;
          X.current = ge, p((de) => Bn(
            de,
            t.id,
            z
          ), b.id), j("Saving performer slots…"), ee();
        },
        onSaved: async (z, { beforeState: ge, afterState: de }) => {
          p((W) => Bn(
            W,
            t.id,
            z.slots || [],
            z.revision
          ), b.id), j("Performer slots saved.");
          try {
            await U(
              "performer-slots.assign",
              "Assigned performers",
              ge,
              de
            ), await V(z) || $([t]);
          } finally {
            le();
          }
        },
        onRollback: async (z, ge) => {
          $([t]), p((de) => {
            var W;
            return Bn(
              de,
              t.id,
              z,
              (W = g.performerSlotRevisions) == null ? void 0 : W[t.id]
            );
          }, b.id), j(ge.message || "Unable to save performer slots.");
          try {
            ge.status === 409 && await V();
          } finally {
            le();
          }
        },
        onConflict: V
      }))
    ])) : null
  ]);
}
function om({ segments: e, shotBoundaries: t = [], segmentGroups: n, performerSlots: o = [], collapsedGroupKeys: i = [], selectedGroupKey: a, selectedSegmentId: s, selectedSegmentIds: l = [], duration: d, currentTime: c, zoom: u, onZoomChange: m, onSelectGroup: f, onToggleGroup: h, onSelect: g, onSelectSegments: b, onSelectAll: x, onConfigureTag: C, onSeekTime: p, centerRef: j, showReviewState: Y = !0, swimlaneTitleWidth: V, onSwimlaneTitleWidthChange: U }) {
  const $ = me(null), E = me(null), [k, y] = B(0), [M, L] = B({ scrollTop: 0, height: 320 }), [F, A] = B(null), _ = We(
    () => kn(e, n, o),
    [e, n, o]
  ), J = We(
    () => rs(o),
    [o]
  ), P = We(() => Qo(_), [_]), X = We(
    () => Lc(P, i, os(P)),
    [P, i]
  ), le = We(
    () => is(X.rows, Math.max(0, M.scrollTop - 24), M.height),
    [X, M]
  ), ie = Math.max(0, Number(d) || 0), ke = Fl(k), ce = _r(V, ke), je = ce / 16, ye = Ll(c, ie, je), ae = Al(ie), ee = Ml(ie, Math.max(1, k - je * 16), u), pe = ae.filter((I, S) => S === 0 || S % ee === 0), Se = We(() => _.map((I) => `${I.key}:${I.trackCount}:${I.markers.map(({ segment: S, track: K }) => `${S.id}:${S.startSec}:${S.endSec ?? ""}:${K}`).join(",")}`).join("|"), [_]);
  function xe() {
    const I = E.current;
    if (!I) return;
    const S = I.querySelector("[data-timeline-track]"), K = I.firstElementChild, O = S == null ? void 0 : S.getBoundingClientRect(), w = K == null ? void 0 : K.getBoundingClientRect(), N = O && w ? Math.max(0, O.left - w.left) : je * 16, ue = (w == null ? void 0 : w.width) ?? I.scrollWidth;
    I.scrollTo({
      left: Pl(c, ie, ue, I.clientWidth, N, Ia),
      behavior: "smooth"
    });
  }
  he(() => (j.current = xe, () => {
    j.current === xe && (j.current = null);
  })), he(() => {
    xe();
  }, [u]);
  function z() {
    const I = E.current, S = X.rows.find((ue) => ue.kind === "lane" && ue.lane.markers.some(({ segment: Ie }) => Ie.id === s));
    if (!I || !S) return;
    const K = 24, O = S.top + K, w = O + S.height;
    let N = I.scrollTop;
    O < I.scrollTop + K ? N = Math.max(0, O - K) : w > I.scrollTop + I.clientHeight && (N = Math.max(0, w - I.clientHeight)), N !== I.scrollTop && (I.scrollTop = N), L({ scrollTop: N, height: I.clientHeight });
  }
  he(() => {
    z();
  }, [s, Se, X]), he(() => {
    const I = E.current, S = X.rows.find((ue) => ue.kind === "group" && ue.group.key === a);
    if (!I || !S) return;
    const K = 24, O = S.top + K, w = O + S.height;
    let N = I.scrollTop;
    O < I.scrollTop + K ? N = Math.max(0, O - K) : w > I.scrollTop + I.clientHeight && (N = Math.max(0, w - I.clientHeight)), N !== I.scrollTop && (I.scrollTop = N), L({ scrollTop: N, height: I.clientHeight });
  }, [a, X]), he(() => {
    const I = E.current;
    if (!I || typeof ResizeObserver > "u") return;
    const S = () => {
      y(I.clientWidth), L({ scrollTop: I.scrollTop, height: I.clientHeight }), z();
    }, K = new ResizeObserver(S);
    return K.observe(I), S(), () => K.disconnect();
  }, [s, Se, X]);
  function ge(I) {
    if (!(ie > 0)) return;
    const S = I.currentTarget.getBoundingClientRect(), K = Math.min(1, Math.max(0, (I.clientX - S.left) / S.width));
    p(K * ie);
  }
  function de(I) {
    const S = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: -10,
      PageUp: 10
    };
    let K = null;
    Object.hasOwn(S, I.key) && (K = c + S[I.key]), I.key === "Home" && (K = 0), I.key === "End" && (K = ie), K != null && (I.preventDefault(), I.stopPropagation(), p(Math.min(ie, Math.max(0, K))));
  }
  function W(I) {
    var K;
    const S = (K = $.current) == null ? void 0 : K.getBoundingClientRect();
    S && U(_r(I.clientX - S.left, ke));
  }
  function G(I) {
    const S = I.shiftKey ? 40 : 16;
    let K = null;
    I.key === "ArrowLeft" && (K = ce - S), I.key === "ArrowRight" && (K = ce + S), I.key === "Home" && (K = 160), I.key === "End" && (K = ke), K != null && (I.preventDefault(), I.stopPropagation(), U(_r(K, ke)));
  }
  const T = "rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50";
  return r("section", {
    ref: $,
    "aria-label": "Segment swimlane timeline",
    className: "relative flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface"
  }, [
    r("header", { key: "header", className: "flex h-9 items-center gap-2 border-b border-border px-2" }, [
      r("button", {
        key: "title",
        type: "button",
        onClick: (I) => {
          (I.metaKey || I.ctrlKey) && (I.preventDefault(), x == null || x());
        },
        onKeyDown: (I) => {
          I.key !== "Enter" && I.key !== " " || (I.preventDefault(), x == null || x());
        },
        title: "Cmd/Ctrl+click or press Enter to select every segment in this video",
        "aria-label": "Swimlanes; Command or Control click, Enter, or Space selects every segment",
        className: "mr-auto text-xs font-semibold text-foreground hover:underline focus:outline-none focus:underline"
      }, "Swimlanes"),
      r("button", { key: "out", type: "button", className: T, disabled: u <= 1, onClick: () => m(Wr(u - 0.5)), "aria-label": "Zoom out", title: "Zoom out (-)" }, "−"),
      r("button", { key: "fit", type: "button", className: T, disabled: u === 1, onClick: () => m(1), "aria-label": "Fit timeline", title: "Fit timeline (0)" }, `${Math.round(u * 100)}%`),
      r("button", { key: "in", type: "button", className: T, disabled: u >= 8, onClick: () => m(Wr(u + 0.5)), "aria-label": "Zoom in", title: "Zoom in (+)" }, "+"),
      r("button", { key: "center", type: "button", className: T, onClick: xe, "aria-label": "Center playhead", title: "Center playhead (H)" }, "◎")
    ]),
    r("div", {
      key: "title-separator",
      role: "separator",
      tabIndex: 0,
      "aria-label": "Resize swimlane titles",
      "aria-orientation": "vertical",
      "aria-valuemin": 160,
      "aria-valuemax": Math.round(ke),
      "aria-valuenow": Math.round(ce),
      "aria-valuetext": `${Math.round(ce)} pixels wide`,
      title: "Drag or use Left/Right to resize · Shift for larger steps · double-click to reset",
      onPointerDown: (I) => {
        I.currentTarget.setPointerCapture(I.pointerId), W(I);
      },
      onPointerMove: (I) => {
        I.currentTarget.hasPointerCapture(I.pointerId) && W(I);
      },
      onKeyDown: G,
      onDoubleClick: () => U(Mt.swimlaneTitleWidth),
      className: "absolute bottom-0 z-50 flex w-2 items-center justify-center hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent",
      style: { top: "2.25rem", left: `${ce - 4}px`, touchAction: "none", cursor: "col-resize" }
    }, r("span", { className: "h-16 w-1 rounded-full bg-border" })),
    r("div", {
      key: "scroll",
      ref: E,
      onScroll: (I) => L({
        scrollTop: I.currentTarget.scrollTop,
        height: I.currentTarget.clientHeight
      }),
      className: "min-h-0 flex-1 overflow-x-auto overflow-y-auto"
    }, r("div", { style: jl(u) }, [
      r("div", { key: "axis", "data-timeline-axis": "true", className: "sticky top-0 z-30 grid border-b border-border bg-surface", style: { gridTemplateColumns: `${je}rem minmax(0,1fr)`, height: "1.5rem" } }, [
        r("div", { key: "axis-label", "data-timeline-label-gutter": "true", "aria-hidden": "true", className: "sticky left-0 z-40 border-r border-border", style: { backgroundColor: "var(--color-surface)" } }),
        r("div", {
          key: "ticks",
          role: "slider",
          tabIndex: 0,
          "data-timeline-seeker": "true",
          "data-timeline-track": "true",
          "aria-label": "Timeline seek",
          "aria-valuemin": 0,
          "aria-valuemax": ie,
          "aria-valuenow": Math.min(ie, Math.max(0, c)),
          "aria-valuetext": Ge(c),
          className: "relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent",
          onClick: ge,
          onKeyDown: de
        }, pe.map((I, S) => r("span", {
          key: I,
          className: `absolute top-0 ${Dl(S, pe.length, ie > 0 ? I / ie * 100 : 0)} font-mono text-[10px] text-secondary`,
          style: Ol(S, pe.length, ie > 0 ? I / ie * 100 : 0)
        }, Ge(I))).concat(t.map((I) => {
          const S = ie > 0 ? I.startSec / ie * 100 : 0;
          return r("button", {
            key: `shot-boundary:${I.startSec}`,
            type: "button",
            "data-shot-boundary-marker": "true",
            "aria-label": `Shot ${Ge(I.startSec)} – ${Ge(I.endSec)}`,
            title: `Shot boundary · ${I.source || "manual"} · ${Ge(I.startSec)} – ${Ge(I.endSec)}`,
            className: "group absolute top-0 z-10 h-full cursor-pointer border-0 bg-transparent p-0",
            style: { left: `${S}%`, width: "2px" },
            onClick: (K) => {
              K.stopPropagation(), p(I.startSec);
            }
          }, [
            r("span", {
              key: "line",
              "aria-hidden": "true",
              className: "block h-full w-full bg-orange-400 opacity-60 transition-opacity group-hover:opacity-100"
            }),
            r("span", {
              key: "indicator",
              "aria-hidden": "true",
              className: "absolute bottom-0 left-0 h-1 w-1 -translate-x-1/2 rounded-full bg-orange-400 opacity-80"
            })
          ]);
        }), r("span", {
          key: "playhead",
          "data-timeline-playhead": "axis",
          "aria-hidden": "true",
          className: "pointer-events-none absolute top-0 z-20",
          style: {
            ...Oi(ye),
            width: "2px",
            height: "calc(100% + 2px)",
            backgroundColor: "var(--color-accent)"
          }
        })))
      ]),
      r("div", {
        key: "body",
        "data-timeline-body": "true",
        className: "relative",
        style: _.length > 0 ? { height: X.height } : void 0
      }, [
        _.length > 0 ? r("span", {
          key: "playhead",
          "data-timeline-playhead": "body",
          "aria-hidden": "true",
          className: "pointer-events-none absolute inset-y-0 z-30",
          style: {
            ...Oi(ye, !0),
            width: "2px",
            backgroundColor: "var(--color-accent)"
          }
        }) : null,
        _.length === 0 ? r("p", { key: "empty", className: "px-3 py-4 text-xs text-secondary" }, "No segments match the current filter.") : le.map((I) => {
          var te;
          const S = I.group, K = i.includes(S.key), O = a === S.key, w = eo(O, S.color);
          if (I.kind === "group") return r("div", {
            key: I.key,
            "data-segment-group": S.key,
            "data-segment-group-collapsed": K ? "true" : "false",
            className: "absolute left-0 right-0 grid border-b border-border",
            style: {
              gridTemplateColumns: `${je}rem minmax(0,1fr)`,
              backgroundColor: w,
              top: I.top,
              height: I.height
            }
          }, [
            r("button", {
              key: "name",
              type: "button",
              onClick: (v) => {
                if (v.metaKey || v.ctrlKey) {
                  b(S.lanes.flatMap((D) => D.markers.map((ne) => ne.segment.id)));
                  return;
                }
                f(S.key), h(S.key);
              },
              "aria-expanded": !K,
              "aria-current": O ? "true" : void 0,
              "data-selected-timeline-group": O ? "true" : "false",
              className: "sticky left-0 z-40 flex min-w-0 items-center gap-1.5 border-l-4 border-r border-border px-2 text-left hover:ring-1 hover:ring-inset hover:ring-accent/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent",
              style: {
                borderLeftColor: hc(S),
                backgroundColor: w,
                // Headers are tinted by their own group colors, so selection needs the accent to stand out.
                // An outline leaves the box-shadow hover and focus rings free.
                ...O ? { outline: "1px solid var(--color-accent)", outlineOffset: "-1px" } : {}
              },
              title: `${K ? "Expand" : "Collapse"} ${S.name}`
            }, [
              r("span", { key: "chevron", "aria-hidden": "true", className: "shrink-0 text-[10px] text-secondary" }, K ? "▶" : "▼"),
              r("span", { key: "label", className: "truncate text-xs font-semibold capitalize text-foreground" }, S.name)
            ]),
            r(
              "div",
              { key: "summary", className: "flex min-w-0 items-center justify-between gap-2 px-2" },
              K ? [
                r(
                  "span",
                  { key: "lanes", className: "truncate rounded-full bg-card px-2 py-0.5 text-[10px] text-secondary" },
                  `${S.lanes.length} swimlane${S.lanes.length === 1 ? "" : "s"} hidden`
                ),
                Y ? r(gn, { key: "states", counts: S.counts }) : null
              ] : null
            )
          ]);
          const N = I.lane, ue = bc(I.laneIndex), Ie = N.markers.some(({ segment: v }) => v.id === s);
          return r("div", {
            key: I.key,
            "data-grouped-swimlane": S.key,
            className: "absolute left-0 right-0 grid border-b border-border",
            style: {
              gridTemplateColumns: `${je}rem minmax(0,1fr)`,
              top: I.top,
              height: I.height,
              backgroundColor: ue
            }
          }, [
            r("div", {
              key: "label",
              "data-timeline-label-gutter": "true",
              "data-active-swimlane": Ie ? "true" : void 0,
              className: "sticky left-0 z-40 flex min-w-0 items-center gap-2 border-r border-border px-3 pl-5",
              style: vc(Ie, ue, S.color),
              title: `${hr(N)} · Cmd/Ctrl+click to toggle all segments`,
              "aria-label": hr(N),
              onClick: (v) => {
                (v.metaKey || v.ctrlKey) && b(N.markers.map((D) => D.segment.id));
              },
              onMouseEnter: () => A(N.key),
              onMouseLeave: () => A((v) => v === N.key ? null : v)
            }, [
              N.tagId != null ? r("button", {
                key: "configure",
                type: "button",
                onClick: (v) => {
                  v.stopPropagation(), C({ tagId: N.tagId, tagName: N.label, trigger: v.currentTarget });
                },
                "aria-label": `Configure ${N.label}`,
                title: "Configure tag",
                className: "absolute left-0.5 flex items-center justify-center rounded text-secondary opacity-0 transition-opacity hover:bg-muted/60 hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-accent",
                style: { width: "1.125rem", height: "1.125rem", fontSize: "1rem", lineHeight: 1, opacity: F === N.key ? 1 : void 0 }
              }, "⚙") : null,
              r("span", { key: "name", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" }, N.label),
              (te = N.performers) != null && te.length ? r(no, {
                key: "performers",
                performers: N.performers,
                performerAssignments: N.performerAssignments
              }) : null,
              Y ? r(gn, { key: "counts", counts: N.counts }) : null
            ]),
            r("div", { key: "track", className: "relative" }, N.markers.map(({ segment: v, track: D }) => {
              var mt;
              const ne = No(v.startSec, ie), se = v.endSec == null ? v.startSec : Math.max(v.startSec, v.endSec), Q = Math.max(0, No(se, ie) - ne), Le = l.includes(v.id), Re = v.id === s, Te = Yo(J.get(v.id)), Oe = v.endSec == null ? Ge(v.startSec) : `${Ge(v.startSec)} – ${Ge(v.endSec)}`, ze = (mt = ts[Te]) == null ? void 0 : mt.label;
              return r("button", {
                key: v.id,
                type: "button",
                onClick: (Be) => {
                  Be.stopPropagation(), g(v, {
                    additive: Be.metaKey || Be.ctrlKey,
                    rangeSegmentIds: Be.shiftKey ? N.markers.map((gt) => gt.segment.id) : null
                  });
                },
                "aria-pressed": Le,
                "aria-current": Re ? "true" : void 0,
                "data-selected-timeline-marker": Re ? "true" : void 0,
                "data-selected-segment-shortcut-target": Re ? "true" : void 0,
                "aria-label": Y ? `${v.tagName || "Tag segment"}${N.performerLabel ? `, ${N.performerLabel}` : ""}, ${v.reviewState}${ze ? `, ${ze}` : ""}, ${Oe}` : `${v.tagName || "Tag segment"}${N.performerLabel ? `, ${N.performerLabel}` : ""}, ${Oe}`,
                title: Y ? `${v.tagName || "Tag segment"}${N.performerLabel ? ` · ${N.performerLabel}` : ""} · ${v.reviewState}${ze ? ` · ${ze}` : ""} · ${Oe}` : `${v.tagName || "Tag segment"}${N.performerLabel ? ` · ${N.performerLabel}` : ""} · ${Oe}`,
                className: "absolute rounded-sm border",
                style: {
                  borderColor: "var(--color-border)",
                  ...Y ? fc(v.reviewState, Le, Te, Re) : pc(Le, Re),
                  left: `${ne}%`,
                  top: `${Sc(D)}rem`,
                  width: yc(v.endSec, Q),
                  height: "1rem"
                }
              });
            }))
          ]);
        })
      ])
    ]))
  ]);
}
function ti({
  tagId: e,
  tagName: t,
  performerSlotsEnabled: n = !0,
  onSaved: o,
  onClose: i
}) {
  const [a, s] = B(null), [l, d] = B([]), [c, u] = B(null), [m, f] = B(""), [h, g] = B(!0), [b, x] = B(null), [C, p] = B(""), [j, Y] = B(!1), [V, U] = B(!1), $ = me(null), E = me(0);
  he(() => {
    const _ = requestAnimationFrame(() => {
      var J;
      return (J = $.current) == null ? void 0 : J.focus({ preventScroll: !0 });
    });
    return () => cancelAnimationFrame(_);
  }, [e]), he(() => {
    const _ = new AbortController();
    return g(!0), p(""), Promise.all([
      n ? re(`/slot-definitions/${e}`, { signal: _.signal }) : Promise.resolve(null),
      re("/segment-groups", { signal: _.signal })
    ]).then(([J, P]) => {
      const X = P.find((le) => (le.tags || []).some((ie) => Number(ie.tagId) === Number(e)));
      s(J), d(P), u((X == null ? void 0 : X.id) ?? null), f(X == null ? "" : String(X.id)), Y(!1), U(!1);
    }).catch((J) => {
      J.name !== "AbortError" && p(J.message || "Unable to load tag configuration.");
    }).finally(() => {
      _.signal.aborted || g(!1);
    }), () => _.abort();
  }, [n, e]);
  function k(_, J) {
    s({
      ...a,
      definitions: a.definitions.map((P, X) => X === _ ? { ...P, ...J } : P)
    });
  }
  function y(_, J) {
    const P = _ + J;
    if (P < 0 || P >= a.definitions.length) return;
    const X = [...a.definitions];
    [X[_], X[P]] = [X[P], X[_]], s({
      ...a,
      definitions: X.map((le, ie) => ({ ...le, sortOrder: ie }))
    });
  }
  function M(_) {
    const J = a.definitions[_], P = Number(J.assignmentCount) || 0, X = P === 0 ? "" : ` and its ${P} assignment${P === 1 ? "" : "s"}`, le = J.derivationRules || [], ie = le.length === 0 ? "" : `

Its performer slot mapping will also be removed from ${le.length === 1 ? "this derivation rule" : `these ${le.length} derivation rules`}:
${le.map((ke) => `• ${ke}`).join(`
`)}`;
    window.confirm(`Delete “${Ot(J)}”${X}?${ie}`) && (P > 0 && Y(!0), le.length > 0 && U(!0), s({
      ...a,
      definitions: a.definitions.filter((ke, ce) => ce !== _).map((ke, ce) => ({ ...ke, sortOrder: ce }))
    }));
  }
  async function L() {
    var J;
    x("slots"), p("Saving performer slots…");
    let _;
    try {
      _ = await re(`/slot-definitions/${e}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: a.revision,
          allowSamePerformerInMultipleSlots: !!a.allowSamePerformerInMultipleSlots,
          confirmDeleteAssigned: j,
          confirmRemoveDerivationRuleMappings: V,
          definitions: a.definitions.map((P, X) => {
            var le;
            return {
              id: P.id || void 0,
              label: ((le = P.label) == null ? void 0 : le.trim()) || null,
              sortOrder: X,
              genderHints: P.genderHints || []
            };
          })
        })
      }), s(_), Y(!1), U(!1);
    } catch (P) {
      P.status === 409 ? (p("Performer slots changed elsewhere; current values were reloaded."), (J = P.payload) != null && J.current && (s(P.payload.current), Y(!1), U(!1))) : p(P.message || "Unable to save performer slots."), x(null);
      return;
    }
    try {
      await o(), p("Performer slots saved.");
    } catch {
      p("Performer slots saved, but the editor could not be refreshed.");
    } finally {
      x(null);
    }
  }
  async function F() {
    const _ = m === "" ? null : Number(m);
    if (_ !== c) {
      x("group"), p("Saving tag group…");
      try {
        await re(`/segment-groups/tags/${e}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId: _ })
        });
      } catch (J) {
        p(J.message || "Unable to assign the tag group."), x(null);
        return;
      }
      try {
        const [J, P] = await Promise.allSettled([
          re("/segment-groups"),
          o()
        ]);
        if (J.status === "fulfilled") {
          d(J.value);
          const X = J.value.find((ie) => (ie.tags || []).some((ke) => Number(ke.tagId) === Number(e))), le = (X == null ? void 0 : X.id) ?? null;
          u(le), f(le == null ? "" : String(le));
        }
        p(
          J.status === "fulfilled" && P.status === "fulfilled" ? "Tag group saved." : "Tag group saved, but the configuration could not be fully refreshed."
        );
      } finally {
        x(null);
      }
    }
  }
  l.find((_) => Number(_.id) === Number(c));
  const A = "rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50";
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (_) => {
      _.target === _.currentTarget && !b && i();
    },
    onKeyDownCapture: (_) => Dt(_, {
      onCancel: b ? void 0 : i
    })
  }, r("section", {
    ref: $,
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-inline-tag-configuration-title",
    tabIndex: -1,
    onKeyDownCapture: Jt,
    className: "flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl"
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r("h2", {
        key: "title",
        id: "segment-studio-inline-tag-configuration-title",
        className: "text-lg font-semibold text-foreground"
      }, `Configure Tag: ${t}`),
      r(
        "p",
        { key: "description", className: "mt-1 text-sm text-secondary" },
        n ? "Assign this tag to a Cove tag group and configure its performer roles." : "Assign this tag to a Cove tag group."
      )
    ]),
    r("div", { key: "body", className: "min-h-0 flex-1 space-y-5 overflow-y-auto p-5" }, [
      r("section", { key: "group", className: "space-y-3", "aria-labelledby": "inline-tag-segment-group-heading" }, [
        r("div", { key: "heading" }, [
          r("h3", { key: "title", id: "inline-tag-segment-group-heading", className: "text-sm font-semibold text-foreground" }, "Cove tag group"),
          r(
            "p",
            { key: "copy", className: "text-xs text-secondary" },
            "Choose where this tag appears in the swimlane hierarchy."
          )
        ]),
        h ? null : r("label", { key: "choice", className: "block space-y-1 text-xs text-secondary" }, [
          r("span", { key: "label" }, "Assigned group"),
          r("select", {
            key: "select",
            value: m,
            disabled: b != null,
            onChange: (_) => f(_.target.value),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "ungrouped", value: "" }, "Ungrouped"),
            ...l.map((_) => r("option", { key: _.id, value: String(_.id) }, _.name))
          ])
        ]),
        h ? null : r("button", {
          key: "save",
          type: "button",
          disabled: b != null || (m === "" ? null : Number(m)) === c,
          onClick: F,
          className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        }, b === "group" ? "Saving…" : "Save tag group")
      ]),
      n ? r("section", { key: "slots", className: "space-y-3 border-t border-border pt-5", "aria-labelledby": "inline-tag-slots-heading" }, [
        r("div", { key: "heading" }, [
          r("h3", { key: "title", id: "inline-tag-slots-heading", className: "text-sm font-semibold text-foreground" }, "Performer slots"),
          r("p", { key: "copy", className: "text-xs text-secondary" }, "Define the ordered performer roles used by this tag.")
        ]),
        h ? r("p", { key: "loading", className: "rounded-md border border-dashed border-border p-4 text-sm text-secondary" }, "Loading performer slots…") : a ? r("div", { key: "editor", className: "space-y-3" }, [
          r("label", { key: "duplicates", className: "flex items-center gap-2 text-sm" }, [
            r("input", {
              key: "input",
              type: "checkbox",
              checked: !!a.allowSamePerformerInMultipleSlots,
              disabled: b != null,
              onChange: (_) => s({ ...a, allowSamePerformerInMultipleSlots: _.target.checked })
            }),
            r("span", { key: "label" }, "Allow the same performer in multiple slots")
          ]),
          ...(a.definitions || []).map((_, J) => r("article", {
            key: _.id || _._clientKey,
            className: "grid gap-2 rounded-md border border-border bg-surface p-3 sm:grid-cols-[1fr_1fr_auto]"
          }, [
            r("label", { key: "name", className: "space-y-1 text-xs text-secondary" }, [
              r("span", { key: "label" }, "Slot label"),
              r("input", {
                key: "input",
                value: _.label || "",
                disabled: b != null,
                onChange: (P) => k(J, { label: P.target.value }),
                className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm"
              })
            ]),
            r("fieldset", { key: "hints", className: "space-y-1 text-xs text-secondary" }, [
              r("legend", { key: "label" }, "Gender hints"),
              r("div", { key: "choices", className: "flex flex-wrap gap-x-3 gap-y-1" }, $l.map((P) => r("label", { key: P, className: "inline-flex items-center gap-1" }, [
                r("input", {
                  key: "input",
                  type: "checkbox",
                  disabled: b != null,
                  checked: (_.genderHints || []).includes(P),
                  onChange: (X) => k(J, {
                    genderHints: X.target.checked ? [.../* @__PURE__ */ new Set([..._.genderHints || [], P])] : (_.genderHints || []).filter((le) => le !== P)
                  })
                }),
                r("span", { key: "text" }, to(P))
              ])))
            ]),
            r("div", { key: "actions", className: "flex items-end gap-1" }, [
              r("span", { key: "count", className: "mr-1 text-xs text-secondary" }, `${_.assignmentCount || 0} assigned`),
              r("button", { key: "up", type: "button", disabled: b != null || J === 0, onClick: () => y(J, -1), className: A, "aria-label": `Move ${Ot(_)} up` }, "↑"),
              r("button", { key: "down", type: "button", disabled: b != null || J === a.definitions.length - 1, onClick: () => y(J, 1), className: A, "aria-label": `Move ${Ot(_)} down` }, "↓"),
              r("button", { key: "delete", type: "button", disabled: b != null, onClick: () => M(J), className: `${A} text-red-300` }, "Delete")
            ])
          ])),
          r("div", { key: "buttons", className: "flex items-center gap-2" }, [
            r("button", {
              key: "add",
              type: "button",
              disabled: b != null,
              onClick: () => s({
                ...a,
                definitions: [...a.definitions, {
                  _clientKey: `new-${++E.current}`,
                  label: "",
                  sortOrder: a.definitions.length,
                  genderHints: [],
                  assignmentCount: 0
                }]
              }),
              className: A
            }, "Add slot"),
            r("button", {
              key: "save",
              type: "button",
              disabled: b != null,
              onClick: L,
              className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
            }, b === "slots" ? "Saving…" : "Save performer slots")
          ])
        ]) : null
      ]) : null,
      C ? r("p", { key: "message", role: "status", className: "text-sm text-secondary" }, C) : null
    ]),
    r(
      "footer",
      { key: "footer", className: "flex items-center justify-end border-t border-border px-5 py-4" },
      r("button", {
        type: "button",
        disabled: b != null,
        onClick: i,
        className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50"
      }, "Close")
    )
  ]));
}
function im(e, t, n) {
  if (!(e != null && e.disabled) || !n) return !1;
  const o = (t == null ? void 0 : t.querySelector(`[data-action-id="${n}"]:not(:disabled)`)) || (t == null ? void 0 : t.querySelector("button:not(:disabled)"));
  return o ? (o.focus(), !0) : !1;
}
function am(e) {
  const { acquireSaveLock: t, activeFilterCount: n, allSwimlanes: o, approvalFacetCounts: i, autoAssignCandidates: a, autoAssignError: s, autoAssignOpen: l, autoAssignPerformers: d, autoAssigning: c, cancelQueuedReviewsForSegments: u, canMoveSelectionToBin: m, captureTrainingExport: f, centerTimelineRef: h, closeEditorFilters: g, closeFirstSegmentTagDialog: b, closeMaterializeDialog: x, closeMergeConfirmation: C, closePublishApprovedDialog: p, closeTagEditing: j, collapsedSegmentGroups: Y, commonActionsRef: V, compatibilityMode: U, configuringTag: $, createSegment: E, creatingSegmentId: k, currentTime: y, deleteRejectedSegments: M, detail: L, detailPanelRef: F, detailWidth: A, duplicateSegment: _, editorFilters: J, editorLayout: P, editorRef: X, exportingExamples: le, filtersButtonRef: ie, filtersOpen: ke, firstSegmentTagOpen: ce, focusRowRef: je, handleSeparatorKeyDown: ye, handleSeparatorPointerDown: ae, handleSeparatorPointerMove: ee, hasNextUnreviewed: pe, hasPreviousUnreviewed: Se, hideDerivedSegments: xe, history: z, historyOpen: ge, historySaving: de, horizontalLayoutSize: W, importNativeSegments: G, incorrectExamples: T, incorrectExamplesOpen: I, lineage: S, markerRailWidth: K, materializeButtonRef: O, materializeCancelButtonRef: w, materializeDerivedSegments: N, materializeError: ue, materializeLoading: Ie, materializeOpen: te, materializePreview: v, materializing: D, mediaStackRef: ne, mergeCancelButtonRef: se, mergeConfirmation: Q, mergeSaving: Le, mergeSelectedSwimlane: Re, nativeImportState: Te, onDetailChange: Oe, onNavigate: ze, onReload: mt, onSlotsChanged: Be, openPublishApprovedDialog: gt, panelSeparatorProps: ot, pendingInitialSeekRef: Pe, performerSlots: nt, performerSlotsAvailable: xt, playbackControlsRef: lt, previewDerivedSegments: bt, provenance: Ze, provenanceSources: it, publishApprovedCancelButtonRef: H, publishApprovedDrafts: Z, publishApprovedError: fe, publishApprovedOpen: ve, quickSearchOpen: be, railScrollRef: Me, railToggleRef: Ae, recordHistoryAction: Xe, rejectedDeletionPreview: we, removeIncorrectExample: qe, removingExampleId: Ve, restoreHistoryTarget: Je, runEditorAction: De, saveMessage: et, saveTag: Ue, saveTiming: _e, savingSegmentId: Ce, editorHeldByOtherWork: Gt, segmentCreationPending: He, selectionBusy: ht, seekRef: Et, segmentGroups: tt, segmentRailLayout: Ee, segments: $e, selectAllVideoSegments: dt, selectSegment: kt, selectSegmentCollection: yt, selectedGroups: Ht, selectedPerformerSlots: vt, selectedSegment: It, selectedSegmentGroupKey: rn, selectedSegmentIds: pn, selectedSegments: on, selectedSlotStatus: zn, setAutoAssignError: Hn, setAutoAssignOpen: wr, setConfiguringTag: Nr, setCurrentTime: qn, setEditorFilters: Ir, setEditorLayout: Wn, setFiltersOpen: yn, setHideDerivedSegments: In, setHistoryOpen: Cn, setIncorrectExamplesOpen: Cr, setQuickSearchOpen: Vn, setRailViewport: io, setRejectedDeletionPreview: Jn, setSaveMessage: an, setSelectedSegmentGroupKey: $n, setSelectedSegmentId: ao, setShortcutsOpen: $r, setTimelineZoom: Yt, shotBoundaries: so, shortcutsOpen: Tn, slotButtonRef: lo, splitLayout: qt, splitSegment: Yn, stepVideoFrame: sn, tagEditing: Qn, tagSearchRef: Xn, timelineDuration: Ct, timelineRatioBounds: Zn, timelineZoom: er, toggleSegmentGroup: tr, toggleSegmentRail: Tr, updateTimelineRatio: nr, video: at, videoPerformers: Rr, visibleCounts: co, visibleSegmentRailRows: rr, visibleSegments: Rn, wideLayout: Qt, workspaceRef: st } = e;
  oc(at ? at.title || `Video ${at.id}` : null);
  const St = We(
    () => $e.filter((q) => Zr(q)),
    [$e]
  ), Er = vl(Bo), or = St.length, Bt = me(null), At = We(() => () => Cn(!1), [Cn]), ir = v ? v.createCount + v.linkCount : null, Xt = on.length > 0, bn = on.length === 1, ar = Xt && on.every((q) => q.reviewState === "approved"), Ar = Xt && on.every((q) => q.reviewState === "rejected"), uo = [
    // Segment edits queue behind saves of other segments; only saves of the selection, or work that
    // holds the whole editor, disable them.
    // A create already waiting would be repeated by a second press, so it waits for that one.
    { id: "marker.create", label: "New segment", disabled: Gt || He },
    // Retagging several segments at once holds the whole editor, so it waits for every save.
    { id: "marker.editTag", label: "Edit tag", disabled: ht || !Xt || on.length > 1 && Ce != null },
    { id: "marker.setStart", label: "Set start", disabled: ht || !bn },
    { id: "marker.setEnd", label: "Set end", disabled: ht || !bn },
    { id: "marker.split", label: "Split", disabled: ht || !bn },
    ...U ? [
      { id: "navigation.previousUnreviewedGlobal", label: "Previous unreviewed", disabled: !Se, focusWhenDisabled: "navigation.nextUnreviewedGlobal" },
      { id: "marker.confirm", label: ar ? "Unapprove" : "Approve", disabled: ht || !Xt, tone: "approve" },
      { id: "marker.reject", label: Ar ? "Unreject" : "Reject", disabled: ht || !Xt, tone: "reject" },
      { id: "navigation.nextUnreviewedGlobal", label: "Next unreviewed", disabled: !pe, focusWhenDisabled: "navigation.previousUnreviewedGlobal" }
    ] : [],
    ...U ? [] : [
      { id: "marker.moveToBin", label: "Move to bin", disabled: Ce != null || !m, tone: "reject" }
    ]
  ];
  function Mr(q) {
    const Ke = pn.includes(q.id), Pt = q.id === (It == null ? void 0 : It.id), Lt = q.endSec == null ? Ge(q.startSec) : `${Ge(q.startSec)} – ${Ge(q.endSec)}`, ln = `${zt(q.sourceKey)}${q.confidence != null ? ` · ${Math.round(q.confidence * 100)}%` : ""}`;
    return r("button", {
      key: q.id,
      type: "button",
      onClick: (Zt) => kt(q, { additive: Zt.metaKey || Zt.ctrlKey, playTrigger: "pointer" }),
      "aria-pressed": Ke,
      "aria-current": Pt ? "true" : void 0,
      "data-selected-segment-shortcut-target": Pt ? "true" : void 0,
      "aria-label": U ? `${q.tagName || "Tag segment"}, ${q.reviewState}${q.isDerived ? ", derived segment" : ""}, ${Lt}` : `${q.tagName || "Tag segment"}${q.isDerived ? ", derived segment" : ""}, ${Lt}`,
      className: "relative mb-1 w-full rounded-md border border-border bg-card px-2 py-1.5 text-left transition-colors hover:bg-muted/40 last:mb-0",
      style: gc(Ke, Pt)
    }, [
      r("div", { key: "row", className: "flex min-w-0 items-center gap-1.5" }, [
        U ? r(Nn, { key: "review", state: q.reviewState, includeLabel: !1 }) : null,
        q.isDerived ? r(oo, { key: "derived" }) : null,
        r(
          "span",
          { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
          q.tagName || "Tag segment"
        ),
        r("span", { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" }, Lt),
        r("span", {
          key: "provenance",
          className: "max-w-24 shrink truncate text-right text-[10px] text-secondary",
          title: ln
        }, ln)
      ])
    ]);
  }
  const En = "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-secondary hover:bg-muted/40 hover:text-foreground disabled:opacity-50", An = [...z.actions || []].reverse().find((q) => q.sequence <= z.cursorSequence);
  return r("section", {
    ref: X,
    tabIndex: -1,
    "aria-label": "Segment Studio segment editor",
    className: `${qt ? "min-h-0 flex-1" : ""} flex flex-col gap-2 outline-none`
  }, [
    r("header", { key: "header", className: "relative flex shrink-0 flex-col items-stretch gap-2 rounded-md border border-border bg-surface px-3 py-2" }, [
      r("div", { key: "title-row", className: "flex min-w-0 items-center gap-3" }, [
        r("div", { key: "identity", className: "flex min-w-0 flex-1 items-center gap-1.5" }, [
          r("a", {
            key: "exit",
            href: "/segment-studio",
            onClick: (q) => hs(q, ze, { page: "segment-studio" }),
            "aria-label": "Go back",
            title: "Go back",
            className: "shrink-0 px-1 text-lg leading-none text-secondary hover:text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          }, "←"),
          r("h1", { key: "title", className: "min-w-0 truncate text-lg font-semibold text-foreground" }, r("a", {
            href: `/video/${at.id}`,
            className: "hover:underline focus:underline focus:outline-none",
            title: at.title || `Video ${at.id}`
          }, at.title || `Video ${at.id}`)),
          ...Rr.map((q) => r(vr, {
            key: pt(q),
            performer: { id: pt(q), name: q.name },
            compact: !0,
            tooltip: q.name
          })),
          U ? r(gn, { key: "review-counts", counts: co }) : null
        ]),
        r("div", { key: "actions", className: "flex shrink-0 items-center gap-1.5" }, [
          U ? null : r(xs, { key: "bin", onNavigate: ze, compact: !0 }),
          r(ks, { key: "settings", onNavigate: ze, compact: !0 })
        ])
      ]),
      U && L.nativeImportCount > 0 ? r("div", {
        key: "native-import",
        className: "flex flex-wrap items-center gap-2 rounded-md border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-xs"
      }, [
        r(
          "span",
          { key: "message", className: "mr-auto text-amber-100" },
          `${L.nativeImportCount} Cove segment${L.nativeImportCount === 1 ? "" : "s"} ${L.nativeImportCount === 1 ? "is" : "are"} not in Segment Studio.`
        ),
        Te.busy ? r("span", {
          key: "progress",
          role: "status",
          className: "font-medium text-foreground"
        }, Te.reviewState === "approved" ? "Importing as approved…" : "Importing for review…") : [
          r("button", {
            key: "review",
            type: "button",
            onClick: () => G("unreviewed"),
            className: "rounded-md border border-amber-300/60 px-2.5 py-1 font-medium text-foreground hover:bg-amber-500/20"
          }, "Import for review"),
          r("button", {
            key: "approved",
            type: "button",
            onClick: () => G("approved"),
            className: "rounded-md border border-emerald-400/60 bg-emerald-500/10 px-2.5 py-1 font-medium text-foreground hover:bg-emerald-500/20"
          }, "Import as approved")
        ],
        Te.error ? r("span", {
          key: "error",
          role: "alert",
          className: "w-full text-red-300"
        }, Te.error) : null
      ]) : null,
      r("div", { key: "toolbar", className: "flex flex-wrap items-center justify-between gap-2" }, [
        r("div", { key: "workflow", className: "flex flex-wrap items-center gap-1.5" }, [
          // Run AI and any other contributed video action, rendered by the host
          // exactly as they are on a video's own page rather than reimplemented here.
          // The host queues the run and returns at once. In Full mode,
          // useSegmentAnalysis reloads the editor when Segment Studio's review
          // results for the run arrive.
          at != null && at.id ? r(ec, {
            key: "extension-actions",
            entityType: "video",
            entityId: at.id,
            pageType: Cl,
            renderMode: "toolbar"
          }) : null,
          U ? r("button", {
            key: "auto-assign-performers",
            type: "button",
            disabled: Ce != null || a.length === 0,
            onClick: () => {
              Hn(""), wr(!0);
            },
            title: "Auto-assign performers to segments with one valid complete slot match",
            className: "rounded-md border border-violet-400/60 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-violet-500/25 disabled:opacity-50"
          }, `Auto-Assign Performers${a.length ? ` (${a.length})` : ""}`) : null,
          U ? r("button", {
            key: "materialize-derived",
            ref: O,
            type: "button",
            disabled: Ce != null || Ie || D || ir === 0,
            onClick: bt,
            title: "Preview and materialize segments implied by derivation rules",
            className: "rounded-md border border-indigo-400/60 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-indigo-500/25 disabled:opacity-50"
          }, Ie ? "Analyzing…" : `Auto-Materialize${ir != null ? ` (${ir})` : ""}`) : null,
          U ? r("button", {
            key: "complete-review",
            type: "button",
            disabled: Ce != null || or === 0,
            onClick: (q) => gt(q.currentTarget),
            "aria-haspopup": "dialog",
            "aria-expanded": ve,
            className: "rounded-md border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-emerald-500/25 disabled:opacity-50"
          }, `Publish approved${or ? ` (${or})` : ""}`) : null,
          r("button", {
            key: "feedback",
            type: "button",
            disabled: le || Ve != null || T.length === 0,
            onClick: () => Cr(!0),
            "aria-haspopup": "dialog",
            "aria-expanded": I,
            "aria-label": `Open AI feedback collection, ${T.length} example${T.length === 1 ? "" : "s"}`,
            title: "Manage incorrect examples (Shift+C)",
            className: "rounded-md border border-cyan-400/60 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-cyan-500/25 disabled:opacity-50"
          }, `AI Feedback${T.length ? ` (${T.length})` : ""}`)
        ]),
        r("div", { key: "utilities", className: "ml-auto flex flex-wrap items-center justify-end gap-1.5" }, [
          r("button", {
            key: "filters",
            ref: ie,
            type: "button",
            onClick: () => yn(!0),
            "aria-haspopup": "dialog",
            "aria-expanded": ke,
            className: `${En} ${n ? "border-accent bg-accent/20 text-foreground" : ""}`
          }, [
            r(ur, { key: "icon", name: "filter" }),
            r("span", { key: "label" }, `Filter${n ? ` (${n})` : ""}`)
          ]),
          r("button", {
            key: "shortcuts",
            type: "button",
            onClick: () => $r(!0),
            className: En
          }, [r(ur, { key: "icon", name: "keyboard" }), r("span", { key: "label" }, "Shortcuts")]),
          r("button", {
            key: "history",
            ref: Bt,
            type: "button",
            disabled: (U ? z.actions.length === 0 : An == null) || Ce != null || de,
            onClick: U ? () => Cn((q) => !q) : () => Je(
              An.sequence - 1
            ),
            "aria-controls": U ? ws : void 0,
            "aria-expanded": U ? ge : void 0,
            className: En
          }, [
            r(ur, { key: "icon", name: "history" }),
            r("span", { key: "label" }, U ? `History${z.actions.length ? ` (${z.actions.length})` : ""}` : An ? `Undo ${An.label}` : "Undo")
          ]),
          r("button", {
            key: "rail",
            ref: Ae,
            type: "button",
            onClick: Tr,
            "aria-controls": "segment-studio-segment-rail",
            "aria-expanded": P.markerRailOpen,
            className: En
          }, [
            r(ur, { key: "icon", name: "list" }),
            r("span", { key: "label" }, P.markerRailOpen ? "Hide segment rail" : "Show segment rail")
          ])
        ])
      ]),
      U && ge ? r(qu, {
        key: "history-popover",
        history: z,
        historySaving: de,
        anchorRef: Bt,
        onRestore: Je,
        onClose: At
      }) : null
    ]),
    ke ? r(Hu, {
      key: "editor-filters",
      filters: J,
      hideDerivedSegments: xe,
      performers: Rr,
      provenanceSources: it,
      reviewCounts: i,
      segments: $e,
      segmentGroups: tt,
      reviewMode: U,
      onChange: Ir,
      onHideDerivedChange: In,
      onClose: g
    }) : null,
    ce ? r(zu, {
      key: "first-segment-tag-dialog",
      saving: Ce != null,
      error: et,
      onSelect: (q, Ke) => E(q, Ke),
      onClose: b
    }) : null,
    be ? r(Ju, {
      key: "quick-search-dialog",
      segments: Qd(o),
      onSelect: (q) => {
        Vn(!1), kt(q, { focusEditor: !0, seekToSegment: !1, playTrigger: "pointer" });
      },
      onClose: () => {
        Vn(!1), requestAnimationFrame(() => {
          var q;
          return (q = X.current) == null ? void 0 : q.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    l ? r(Xu, {
      key: "auto-assign-dialog",
      candidates: a,
      processing: c,
      error: s,
      onConfirm: d,
      onClose: () => wr(!1)
    }) : null,
    Q ? r(em, {
      key: "merge-selection-dialog",
      merge: Q,
      processing: Le,
      undoable: !U,
      cancelButtonRef: se,
      onConfirm: (q) => Re(!0, q, Q),
      onClose: C
    }) : null,
    te ? r(nm, {
      key: "materialize-derived-dialog",
      preview: v,
      loading: Ie,
      processing: D,
      error: ue,
      cancelButtonRef: w,
      onConfirm: N,
      onClose: () => {
        D || x();
      }
    }) : null,
    r("div", {
      key: "workspace",
      ref: st,
      className: `${qt ? "min-h-0 flex-1" : ""} relative grid gap-2`
    }, [
      P.markerRailOpen ? r("aside", {
        key: "segment-rail",
        id: "segment-studio-segment-rail",
        "aria-label": "Segment rail",
        className: "order-2 flex min-h-[24rem] flex-col overflow-hidden rounded-md border border-border bg-surface lg:min-h-0",
        style: Qt ? { position: "absolute", top: 0, right: 0, width: K, height: W.focusRowHeight || "16rem", zIndex: 1 } : { height: "32rem" }
      }, [
        $e.length === 0 ? r("p", { key: "empty", className: "p-4 text-sm text-secondary" }, "This video has no ordinary tag segments.") : Rn.length === 0 ? r(
          "p",
          { key: "filtered-empty", className: "p-4 text-sm text-secondary" },
          "No segments match the current editor filters."
        ) : r("div", {
          key: "segments",
          ref: Me,
          onScroll: (q) => io({
            scrollTop: q.currentTarget.scrollTop,
            height: q.currentTarget.clientHeight
          }),
          className: "min-h-0 flex-1 overflow-y-auto p-2"
        }, r("div", {
          className: "relative",
          style: { height: Ee.height }
        }, rr.map((q) => {
          var Pt;
          let Ke;
          if (q.kind === "group") {
            const Lt = Y.includes(q.group.key), ln = q.group.lanes.reduce((Zt, mo) => Zt + mo.markers.length, 0);
            Ke = r("button", {
              type: "button",
              onClick: () => {
                $n(q.group.key), tr(q.group.key);
              },
              "aria-expanded": !Lt,
              "aria-current": rn === q.group.key ? "true" : void 0,
              "data-segment-rail-group": q.group.key,
              className: `flex w-full items-center gap-2 rounded-md border px-2 py-1.5 text-left text-xs font-semibold text-foreground hover:bg-muted/50 ${rn === q.group.key ? "border-accent bg-accent/15" : "border-border bg-muted/30"}`
            }, [
              r("span", { key: "toggle", "aria-hidden": "true", className: "w-3 shrink-0 text-center" }, Lt ? "▸" : "▾"),
              r("span", { key: "name", className: "min-w-0 flex-1 truncate", title: q.group.name }, q.group.name),
              r("span", { key: "count", className: "shrink-0 tabular-nums text-secondary" }, ln),
              U && Lt ? r(gn, { key: "states", counts: q.group.counts }) : null
            ]);
          } else q.kind === "lane" ? Ke = r("div", {
            className: "flex min-w-0 items-center gap-2 rounded-md border border-border bg-muted/30 px-2 py-1.5",
            title: hr(q.lane),
            "aria-label": hr(q.lane)
          }, [
            r("span", { key: "name", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" }, q.lane.label),
            (Pt = q.lane.performers) != null && Pt.length ? r(no, {
              key: "performers",
              performers: q.lane.performers,
              performerAssignments: q.lane.performerAssignments
            }) : null,
            U ? r(gn, { key: "states", counts: q.lane.counts }) : null
          ]) : Ke = Mr(q.segment);
          return r("div", {
            key: q.key,
            className: "absolute left-0 right-0",
            style: { top: q.top, height: q.height }
          }, Ke);
        })))
      ]) : null,
      r("div", { key: "review-pane", className: `${qt ? "min-h-0" : ""} order-1 flex min-w-0 flex-col gap-2 lg:order-1` }, [
        r("div", {
          key: "media-stack",
          ref: ne,
          className: `${qt ? "min-h-0 flex-1" : ""} grid`,
          style: qt ? {
            gridTemplateRows: `minmax(16rem, ${(1 - P.timelineRatio) * 100}fr) auto 0.5rem minmax(14rem, ${P.timelineRatio * 100}fr)`
          } : { rowGap: "0.5rem" }
        }, [
          r("div", {
            key: "focus-row",
            ref: je,
            className: "grid min-h-0 gap-2",
            style: Qt ? {
              gridTemplateColumns: P.markerRailOpen ? `${A}px 0.5rem minmax(0,1fr) 0.5rem ${K}px` : `${A}px 0.5rem minmax(0,1fr)`
            } : void 0
          }, [
            r(rm, {
              key: "tools",
              compatibilityMode: U,
              selectedSegment: It,
              selectedSegments: on,
              selectedGroups: Ht,
              saveMessage: et,
              savingSegmentId: Ce,
              selectionBusy: ht,
              creatingSegmentId: k,
              acquireSaveLock: t,
              setSaveMessage: an,
              saveTag: Ue,
              slotStatus: zn,
              performerSlotsAvailable: xt,
              selectedPerformerSlots: vt,
              performerSlots: nt,
              detail: L,
              onDetailChange: Oe,
              onCancelQueuedReview: u,
              video: at,
              slotButtonRef: lo,
              tagSearchRef: Xn,
              tagEditing: Qn,
              onCancelTagEditing: j,
              detailPanelRef: F,
              onReduceSelection: (q) => {
                kt(q), requestAnimationFrame(() => {
                  var Ke;
                  return (Ke = F.current) == null ? void 0 : Ke.focus({ preventScroll: !0 });
                });
              },
              saveTiming: _e,
              onSlotsChanged: Be,
              onRecordHistory: Xe,
              splitSegment: Yn,
              duplicateSegment: _,
              provenance: Ze,
              lineage: S,
              onNavigateLineageItem: (q) => {
                const Ke = $e.find((Pt) => Pt.itemId === q);
                Ke && ao(Ke.id);
              }
            }),
            Qt ? r(
              "div",
              { key: "detail-separator", ...ot("detailWidth", "Resize segment details") },
              r("span", { className: "h-16 w-1 rounded-full bg-border" })
            ) : null,
            at.videoFile ? r(
              "div",
              { key: "player", "data-segment-player": "true", className: "flex min-h-0 items-center overflow-hidden rounded-md border border-border bg-black", style: { minHeight: "16rem" } },
              r("div", { className: "h-full min-h-0 w-full" }, r(fa, {
                streamUrl: `/api/stream/video/${at.id}`,
                posterUrl: `/api/stream/video/${at.id}/screenshot?v=${encodeURIComponent(at.updatedAt || "")}`,
                format: at.videoFile.format,
                audioCodec: at.videoFile.audioCodec,
                duration: at.videoFile.duration,
                videoId: at.id,
                trackingEnabled: !1,
                onSeekRegister: (q) => {
                  Et.current = q, Wd(Pe.current, $e, q) && (Pe.current = null);
                },
                onPlaybackControlRegister: (q) => {
                  lt.current = q;
                },
                onTimeUpdate: qn
              }))
            ) : r("p", { key: "no-player", className: "flex min-h-0 items-center justify-center rounded-md border border-dashed border-border p-4 text-sm text-secondary", style: { minHeight: "16rem" } }, "This video has no playable file."),
            Qt && P.markerRailOpen ? r(
              "div",
              { key: "rail-separator", ...ot("markerRailWidth", "Resize segment rail") },
              r("span", { className: "h-16 w-1 rounded-full bg-border" })
            ) : null,
            Qt && P.markerRailOpen ? r("div", { key: "rail-placeholder", "aria-hidden": "true" }) : null
          ]),
          r("div", {
            key: "common-actions",
            ref: V,
            role: "toolbar",
            "aria-label": "Common segment actions",
            className: "flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1.5"
          }, [
            ...uo.map((q) => {
              var Lt;
              const Ke = (Lt = Er[q.id]) == null ? void 0 : Lt[0], Pt = q.tone === "approve" ? "border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/20" : q.tone === "reject" ? "border-red-500/50 bg-red-500/10 hover:bg-red-500/20" : "border-border bg-card hover:bg-muted/50";
              return r("button", {
                key: q.id,
                type: "button",
                disabled: q.disabled,
                "data-action-id": q.id,
                onClick: (ln) => {
                  const Zt = ln.currentTarget;
                  De(q.id, { target: Zt, preserveFocus: !0 }), q.focusWhenDisabled && requestAnimationFrame(() => {
                    im(Zt, V.current, q.focusWhenDisabled);
                  });
                },
                title: Ke ? `${q.label} (${Ke})` : q.label,
                className: `inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-40 ${Pt}`
              }, [
                r("span", { key: "label" }, q.label),
                Ke ? r("kbd", {
                  key: "shortcut",
                  className: "rounded border border-border/70 bg-background/70 px-1 py-0.5 font-mono text-[10px] leading-none text-secondary"
                }, Ke) : null
              ]);
            }),
            r("div", { key: "frame-actions", className: "ml-auto flex items-center gap-1" }, [
              r("button", {
                key: "previous-frame",
                type: "button",
                disabled: !at.videoFile,
                onClick: () => sn(-1),
                title: "Previous frame",
                "aria-label": "Previous frame",
                className: "inline-flex rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
              }, r(wl, { className: "h-4 w-4", "aria-hidden": !0 })),
              r("button", {
                key: "next-frame",
                type: "button",
                disabled: !at.videoFile,
                onClick: () => sn(1),
                title: "Next frame",
                "aria-label": "Next frame",
                className: "inline-flex rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
              }, r(Nl, { className: "h-4 w-4", "aria-hidden": !0 }))
            ])
          ]),
          qt ? r("div", {
            key: "separator",
            role: "separator",
            tabIndex: 0,
            "aria-label": "Resize player and swimlanes",
            "aria-orientation": "horizontal",
            "aria-valuemin": Math.round(Zn.minimum * 100),
            "aria-valuemax": Math.round(Zn.maximum * 100),
            "aria-valuenow": Math.round(P.timelineRatio * 100),
            "aria-valuetext": `Swimlanes use ${Math.round(P.timelineRatio * 100)} percent of the media area`,
            title: "Drag or use Up/Down to resize · Shift for larger steps · double-click to reset",
            onPointerDown: ae,
            onPointerMove: ee,
            onKeyDown: ye,
            onDoubleClick: () => nr(Mt.timelineRatio),
            className: "flex items-center justify-center rounded-sm hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent",
            style: { touchAction: "none", cursor: "row-resize" }
          }, r("span", { className: "h-1 w-16 rounded-full bg-border" })) : null,
          r("div", { key: "timeline", className: "min-h-0", style: qt ? void 0 : { height: "20rem" } }, r(om, {
            segments: Rn,
            shotBoundaries: so,
            segmentGroups: tt,
            performerSlots: nt,
            collapsedGroupKeys: Y,
            selectedGroupKey: rn,
            selectedSegmentId: It == null ? void 0 : It.id,
            selectedSegmentIds: pn,
            duration: Ct,
            currentTime: y,
            zoom: er,
            onZoomChange: Yt,
            onSelectGroup: $n,
            onToggleGroup: tr,
            onSelect: (q, Ke) => kt(q, { ...Ke, playTrigger: "pointer" }),
            onSelectSegments: yt,
            onSelectAll: dt,
            onConfigureTag: (q) => Nr(q),
            onSeekTime: (q) => {
              var Ke;
              return (Ke = Et.current) == null ? void 0 : Ke.call(Et, q, !1);
            },
            centerRef: h,
            showReviewState: U,
            swimlaneTitleWidth: P.swimlaneTitleWidth,
            onSwimlaneTitleWidthChange: (q) => Wn((Ke) => ({ ...Ke, swimlaneTitleWidth: q }))
          }))
        ])
      ])
    ]),
    $ ? r(ti, {
      key: `configure-tag:${$.tagId}`,
      tagId: $.tagId,
      tagName: $.tagName,
      performerSlotsEnabled: U,
      onSaved: mt,
      onClose: () => {
        const q = $.trigger;
        Nr(null), requestAnimationFrame(() => {
          var Ke;
          q != null && q.isConnected ? q.focus({ preventScroll: !0 }) : (Ke = X.current) == null || Ke.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    ve ? r(Qu, {
      key: "publish-approved-dialog",
      drafts: St,
      processing: Ce === -1,
      error: fe,
      cancelButtonRef: H,
      onConfirm: Z,
      onClose: p
    }) : null,
    we ? r(Zu, {
      key: "rejected-deletion-dialog",
      preview: we,
      onConfirm: () => {
        M(we), requestAnimationFrame(() => {
          var q;
          return (q = X.current) == null ? void 0 : q.focus({ preventScroll: !0 });
        });
      },
      onClose: () => {
        Jn(null), requestAnimationFrame(() => {
          var q;
          return (q = X.current) == null ? void 0 : q.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    Tn ? r(Wu, {
      key: "shortcuts-dialog",
      reviewMode: U,
      bindings: Er,
      onClose: () => $r(!1)
    }) : null,
    I ? r(Vu, {
      key: "incorrect-examples-dialog",
      examples: T,
      exporting: le,
      removingExampleId: Ve,
      onExport: f,
      onRemove: qe,
      onClose: () => Cr(!1)
    }) : null
  ]);
}
function sm(e) {
  const { allSwimlanes: t, editorRef: n, performerSlots: o, playOnSelectEnabled: i = !1, playOnSelectRef: a, seekRef: s, segmentGroups: l, segments: d, selectedSegmentId: c, selectedSegmentIds: u, selectionAnchorIdRef: m, selectionRangeBaseIdsRef: f, setCollapsedSegmentGroups: h, setEditorFilters: g, setHideDerivedSegments: b, setSaveMessage: x, setSelectedSegmentGroupKey: C, setSelectedSegmentId: p, setSelectedSegmentIds: j } = e;
  function Y(k) {
    const y = Kt(t, k);
    y && h((M) => ls(M, y));
  }
  function V(k) {
    var y;
    (y = a == null ? void 0 : a.current) == null || y.cancel(), p(k), j(k == null ? [] : [k]), m.current = k, f.current = [];
  }
  function U(k, {
    focusEditor: y = !1,
    seekToSegment: M = !1,
    additive: L = !1,
    rangeSegmentIds: F = null,
    // "pointer" or "keyboard" when the user picked this one segment, so that play-on-select applies.
    playTrigger: A = null
  } = {}) {
    var J, P, X;
    const _ = Zl({
      selectedSegmentIds: u,
      activeSegmentId: c,
      anchorSegmentId: m.current,
      rangeBaseSegmentIds: f.current
    }, k.id, F, L);
    j(_.selectedSegmentIds), p(_.activeSegmentId), m.current = _.anchorSegmentId, f.current = _.rangeBaseSegmentIds, _.activeSegmentId != null && C(Kt(t, _.activeSegmentId)), Y(k.id), y && ((J = n.current) == null || J.focus({ preventScroll: !0 })), M && ((P = s.current) == null || P.call(s, k.startSec, !1)), (X = a == null ? void 0 : a.current) == null || X.select(k, Xc({
      enabled: i,
      trigger: A,
      additive: L,
      rangeSegmentIds: F
    }));
  }
  function $(k) {
    var M;
    (M = a == null ? void 0 : a.current) == null || M.cancel();
    const y = Ql(
      u,
      c,
      k
    );
    j(y.selectedSegmentIds), p(y.activeSegmentId), m.current = y.activeSegmentId, f.current = [], y.activeSegmentId != null && (C(Kt(t, y.activeSegmentId)), Y(y.activeSegmentId));
  }
  function E() {
    var M, L;
    (M = a == null ? void 0 : a.current) == null || M.cancel();
    const k = td(d), y = k.includes(c) ? c : k[0] ?? null;
    g(Ft({})), b(!1), j(k), p(y), m.current = y, f.current = [], y != null && C(Kt(
      kn(d, l, o),
      y
    )), x(k.length === 0 ? "There are no segments to select." : `${k.length} segments selected. Collapsed Segment groups keep their selected segments.`), (L = n.current) == null || L.focus({ preventScroll: !0 });
  }
  return { revealSegmentGroupForSelection: Y, replaceSegmentSelection: V, selectSegment: U, selectSegmentCollection: $, selectAllVideoSegments: E };
}
function lm(e) {
  const { acceptHistory: t, acquireSaveLock: n, compatibilityMode: o, detail: i, detailPanelRef: a, dispatchPendingChanges: s, enqueueSave: l, getSaveQueueSnapshot: d, pendingChanges: c, stableSaveIdentity: u, historyRef: m, onConflict: f, onDetailChange: h, onReload: g, recordHistoryAction: b, revealSegmentGroupForSelection: x, savingSegmentId: C, selectedGroups: p, selectedSegment: j, selectedSegmentIdRef: Y, selectedSegments: V, selectionAnchorIdRef: U, selectionRangeBaseIdsRef: $, setMergeConfirmation: E, setSaveMessage: k, setSelectedSegmentId: y, setSelectedSegmentIds: M, video: L } = e;
  function F() {
    E(null), requestAnimationFrame(() => {
      var P;
      return (P = a.current) == null ? void 0 : P.focus({ preventScroll: !0 });
    });
  }
  async function A(P = !1, X = !1, le = null) {
    if (C != null) return;
    const ie = le || as(
      p,
      { nativeOnly: !o }
    );
    if (!ie) {
      k("Select at least two segments from one swimlane.");
      return;
    }
    if (!P && Ta()) {
      E(ie);
      return;
    }
    X && Ra(!1);
    const ke = ie.endSec == null ? "open end" : Ge(ie.endSec);
    let ce = ie.segments[0];
    const je = o ? null : jt(ie.segments, !1), ye = o ? null : Vt(), ae = ie.segments.map((z) => z.id), ee = ou(i, ie.segments).segments.find((z) => z.id === ce.id), pe = {
      startSec: ee.startSec,
      endSec: ee.endSec,
      sourceKey: ee.sourceKey,
      sourceRunId: ee.sourceRunId,
      confidence: ee.confidence,
      isDerived: ee.isDerived
    }, Se = n("merge", ie.segments[0].id);
    if (!Se) return;
    F();
    const xe = Tt();
    s({
      type: "add",
      entry: { id: xe, op: "merge", targets: ie.segments.map(ft), values: pe }
    }), M([ce.id]), y(ce.id), U.current = ce.id, $.current = [];
    try {
      const z = ie.segments.slice(1);
      if (!o || ce.nativeSegmentId != null) {
        const ge = z.map((W) => {
          const G = `merge-native-selection:${L.id}:${ce.id}:${W.id}:${ce.updatedAt}:${W.updatedAt}`;
          return { key: G, operationId: Ye(G), segmentId: W.id, expectedUpdatedAt: W.updatedAt };
        }), de = await re(`/videos/${L.id}/segments/merge-selection`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            survivorSegmentId: ce.id,
            expectedSurvivorUpdatedAt: ce.updatedAt,
            consumedSegments: ge.map(({ key: W, ...G }) => G),
            historyReceiptId: ye
          })
        });
        ce = de.survivor, h((W) => Zi(W, de), L.id), s({ type: "confirm", key: xe, applied: !0 }), ge.forEach(({ key: W }) => Qe(W));
      } else {
        const ge = z.map((W) => {
          const G = `merge-draft-selection:${L.id}:${ce.itemId}:${W.itemId}:${ce.revision}:${W.revision}`;
          return { key: G, operationId: Ye(G), itemId: W.itemId, expectedRevision: W.revision };
        }), de = await re(`/videos/${L.id}/drafts/merge-selection`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            survivorItemId: ce.itemId,
            expectedSurvivorRevision: ce.revision,
            consumedDrafts: ge.map(({ key: W, ...G }) => G)
          })
        });
        ce = de.survivor, h((W) => Zi(W, de), L.id), s({ type: "confirm", key: xe, applied: !0 }), ge.forEach(({ key: W }) => Qe(W));
      }
      M([ce.id]), y(ce.id), U.current = ce.id, $.current = [], o ? t(tn) : await b(
        "segments.merge",
        `Merged ${ie.segments.length} segments`,
        je,
        jt([ce], !1),
        ye
      ), x(ce.id), k(`${ie.segments.length} segments merged into ${Ge(ie.startSec)} – ${ke}.`);
    } catch (z) {
      s({ type: "discard", key: xe }), M(ae), y((j == null ? void 0 : j.id) ?? ae[0] ?? null), U.current = (j == null ? void 0 : j.id) ?? ae[0] ?? null, $.current = [], z.status === 409 ? await f() : k(z.message || "Unable to merge selected segments.");
    } finally {
      Se();
    }
  }
  function _(P, X = V, le = j) {
    if (X.length === 0) return Promise.resolve(null);
    const ie = md(P, X, le), ke = Math.max(0, ie.identities.indexOf(ie.activeIdentity)), ce = d(), je = us(ce) != null || ce.queued.some((z) => ro(z.targets, ie.identities.map(u))), ye = Zo(X, (c || []).filter((z) => z.op !== "insert")), ae = _i(ye, P), ee = ye.filter((z) => z.reviewState !== ae).map(ft), pe = ee.length > 0 ? Tt() : null;
    pe && s({
      type: "add",
      entry: { id: pe, op: "patch", targets: ee, values: { reviewState: ae } }
    });
    const Se = () => {
      pe && s({ type: "discard", key: pe });
    }, xe = l({
      kind: "review",
      lockId: ie.activeIdentity.id,
      targets: ie.identities,
      whenBusy: "enqueue",
      // The queue may retarget identities (a created segment receiving its saved id), so read them when the task runs.
      run: (z) => (Se(), J(z, {
        ...ie,
        identities: z.targets,
        activeIdentity: z.targets[ke]
      }))
    });
    return xe ? (je && k(`${P === "approved" ? "Approval" : "Rejection"} queued…`), xe.done.then((z) => (z.status !== "fulfilled" && Se(), z))) : (Se(), k("Wait for the history restore to finish."), Promise.resolve(null));
  }
  async function J({ detail: P, segments: X, onConflict: le, onReload: ie }, ke) {
    var de;
    const ce = gd(ke, X);
    if (!ce) {
      k("The queued review could not find its segment after refreshing.");
      return;
    }
    const { requestedState: je, selectedSegments: ye, selectedSegment: ae } = ce, ee = _i(ye, je), pe = ye.filter((W) => W.reviewState !== ee);
    if (pe.length === 0) return;
    const Se = ye.map((W) => ({
      id: W.id,
      itemId: W.itemId,
      nativeSegmentId: W.nativeSegmentId
    })), xe = Se.find((W) => W.id === (ae == null ? void 0 : ae.id)) || Se[0], z = (W, G = !1) => {
      if (!(W != null && W.segments) || !G && !To(Y.current, xe.id))
        return;
      const T = Se.map((S) => ut(W == null ? void 0 : W.segments, S)).filter(Boolean), I = ut(W == null ? void 0 : W.segments, xe) || T[0] || null;
      M(T.map((S) => S.id)), y((I == null ? void 0 : I.id) ?? null), U.current = (I == null ? void 0 : I.id) ?? null, $.current = [];
    };
    k(`Updating ${pe.length} selected segment${pe.length === 1 ? "" : "s"}…`);
    const ge = Tt();
    s({
      type: "add",
      entry: { id: ge, op: "patch", targets: pe.map(ft), values: { reviewState: ee } }
    });
    try {
      const W = await re(`/videos/${L.id}/segments/review-state`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Vt(),
          expectedHistoryRevision: m.current.revision,
          reviewState: ee,
          segments: ye.map((S) => S.published ? {
            nativeSegmentId: S.nativeSegmentId,
            expectedUpdatedAt: S.updatedAt
          } : {
            itemId: S.itemId,
            expectedRevision: S.revision
          })
        })
      }), G = new Map((W.items || []).map((S) => [
        S.requestedNativeSegmentId != null ? `native:${S.requestedNativeSegmentId}` : `item:${S.requestedItemId}`,
        S
      ]));
      if (Se.forEach((S) => {
        const K = G.get(S.nativeSegmentId != null ? `native:${S.nativeSegmentId}` : `item:${S.itemId}`);
        K && (S.nativeSegmentId = K.nativeSegmentId, S.itemId = K.itemId);
      }), W.history && t(W.history), ee === "rejected" && !W.editorDelta || (W.items || []).some((S) => S.requestedNativeSegmentId != null && S.nativeSegmentId !== S.requestedNativeSegmentId)) {
        const S = await ie();
        s({ type: "confirm", key: ge, applied: S != null }), z(S), k(`${W.updatedCount} selected segment${W.updatedCount === 1 ? "" : "s"} ${ee === "rejected" ? "rejected" : "reset to unreviewed"}.`);
        return;
      }
      const I = W.editorDelta ? (S) => mn(S, W.editorDelta) : (S) => ({
        ...S,
        approvedSetVersion: W.approvedSetVersion || S.approvedSetVersion,
        segments: (S.segments || []).map((K) => {
          const O = G.get(K.nativeSegmentId != null ? `native:${K.nativeSegmentId}` : `item:${K.itemId}`);
          return O ? {
            ...K,
            id: O.nativeSegmentId != null ? O.nativeSegmentId : -O.itemId,
            itemId: O.itemId,
            nativeSegmentId: O.nativeSegmentId,
            published: O.nativeSegmentId != null,
            reviewState: ee,
            revision: O.nativeSegmentId != null ? K.revision : O.revision,
            updatedAt: O.updatedAt
          } : K;
        })
      });
      h(I, L.id), s({ type: "confirm", key: ge, applied: !0 }), z(I(P)), k(`${W.updatedCount} selected segment${W.updatedCount === 1 ? "" : "s"} ${ee === "approved" ? "approved" : ee === "rejected" ? "rejected" : "reset to unreviewed"}.`);
    } catch (W) {
      s({ type: "discard", key: ge }), W.status === 409 && ((de = W.payload) != null && de.currentHistory) && t(W.payload.currentHistory);
      const G = W.status === 409 ? await le() : P;
      z(G, !0), k(W.message || "Unable to update the selected segments.");
    }
  }
  return { closeMergeConfirmation: F, mergeSelectedSwimlane: A, saveSelectedReviewState: _ };
}
function dm(e) {
  const { acceptHistory: t, acquireSaveLock: n, allSwimlanes: o, autoAssignCandidates: i, autoAssigning: a, binEmptyingRef: s, canMoveSelectionToBin: l, closeTagEditing: d, compatibilityMode: c, creatingSegmentId: u, detail: m, displayedSelectedSegment: f, editorFilters: h, editorRef: g, cancelSaveTasks: b, dispatchPendingChanges: x, enqueueSave: C, stableSaveIdentity: p, exportingExamples: j, hideDerivedSegments: Y, incorrectExamples: V, lineage: U, materializeButtonRef: $, materializePreview: E, materializeRestoreFocusRef: k, materializing: y, mutateSegment: M, runSegmentMutation: L, pendingChanges: F, onConflict: A, onDetailChange: _, onReload: J, performerSlots: P, recordHistoryAction: X, refreshMaterializationPreview: le, removingExampleId: ie, revealSegmentGroupForSelection: ke, savingSegmentId: ce, segmentGroups: je, segments: ye, selectedSegment: ae, selectedSegmentIdRef: ee, selectedSegments: pe, selectionAnchorIdRef: Se, selectionRangeBaseIdsRef: xe, setAutoAssignError: z, setAutoAssignOpen: ge, setAutoAssigning: de, setEditorFilters: W, setExportingExamples: G, setHideDerivedSegments: T, setIncorrectExamples: I, setMaterializeError: S, setMaterializeLoading: K, setMaterializeOpen: O, setMaterializePreview: w, setMaterializing: N, setRejectedDeletionPreview: ue, setRemovingExampleId: Ie, setSaveMessage: te, setSelectedSegmentGroupKey: v, setSelectedSegmentId: D, setSelectedSegmentIds: ne, swimlanes: se, video: Q } = e;
  async function Le() {
    var Je, De, et;
    if (pe.length === 0 || !ae || ce != null) return;
    const H = Hc(pe, V), Z = H.segments;
    if (Z.length === 0) return;
    const fe = pe.map((Ue) => ({
      id: Ue.id,
      itemId: Ue.itemId,
      nativeSegmentId: Ue.nativeSegmentId
    })), ve = fe.find((Ue) => Ue.id === ae.id) || fe[0], be = [], Me = [];
    let Ae = !1, Xe = m, we = !1;
    const qe = [], Ve = n("feedback", ve.id);
    if (Ve) {
      te(H.action === "remove" ? `Removing ${Z.length} selected incorrect example${Z.length === 1 ? "" : "s"}…` : `Collecting ${Z.length} selected segment${Z.length === 1 ? "" : "s"} as incorrect AI feedback…`);
      try {
        const Ue = async (Ee, $e) => {
          const dt = Ee.nativeSegmentId != null, kt = H.action === "remove" ? `incorrect-example-remove:${Q.id}:${$e == null ? void 0 : $e.id}:${$e == null ? void 0 : $e.revision}:${$e == null ? void 0 : $e.representationRevision}` : `incorrect-example-collect:${Q.id}:${dt ? `native:${Ee.nativeSegmentId}:${Ee.updatedAt}` : `item:${Ee.itemId}:${Ee.revision}`}`;
          if (H.action === "remove" && !$e)
            throw new Error("The incorrect-example collection changed. Reload and try again.");
          let yt;
          try {
            yt = H.action === "remove" ? await re(
              `/videos/${Q.id}/incorrect-examples/${$e.id}/remove`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  operationId: Ye(kt),
                  expectedExampleRevision: $e.revision,
                  expectedRepresentationRevision: $e.representationRevision
                })
              }
            ) : await re(`/videos/${Q.id}/incorrect-examples/collect`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                operationId: Ye(kt),
                nativeSegmentId: dt ? Ee.nativeSegmentId : null,
                itemId: dt ? null : Ee.itemId,
                expectedUpdatedAt: dt ? Ee.updatedAt : null,
                expectedRevision: dt ? null : Ee.revision
              })
            });
          } catch (Ht) {
            throw Ht.operationKey = kt, Ht;
          }
          if (!qc(H.action, yt))
            throw new Error("The server returned an unexpected incorrect-example state. Reload and try again.");
          return Qe(kt), yt;
        };
        for (const Ee of Z) {
          const $e = H.action === "remove" ? V.find((dt) => dt.itemId != null && dt.itemId === Ee.itemId) : null;
          try {
            const dt = fe.find((vt) => vt.id === Ee.id);
            let kt = ut(
              Xe == null ? void 0 : Xe.segments,
              dt
            ) || Ee, yt;
            try {
              yt = await Ue(kt, $e);
            } catch (vt) {
              if (vt.status === 409 && ((De = (Je = vt.payload) == null ? void 0 : Je.result) == null ? void 0 : De.code) === "OPERATION_REPLAYED")
                Xe = await re(
                  `/videos/${Q.id}/editor`
                ), we = !0, qe.length = 0, Qe(vt.operationKey), yt = vt.payload.result;
              else {
                if (H.action !== "collect" || vt.status !== 409) throw vt;
                const It = await re(
                  `/videos/${Q.id}/editor`
                );
                Xe = It, we = !0, qe.length = 0;
                const rn = ut(
                  It == null ? void 0 : It.segments,
                  dt
                );
                if (!rn) throw vt;
                kt = rn, yt = await Ue(kt, null);
              }
            }
            dt && yt.itemId != null && (dt.itemId = yt.itemId), Xe = mn(
              Xe,
              yt.editorDelta
            ), qe.push(yt.editorDelta);
            const Ht = { segment: Ee, result: yt, example: $e };
            be.push(Ht);
          } catch (dt) {
            if (Me.push(dt), ![400, 404, 409].includes(dt.status)) break;
          }
        }
        if (c && be.length > 0) {
          const Ee = H.action === "remove", $e = be.length;
          await X(
            Ee ? "feedback.remove" : "feedback.collect",
            Ee ? `Removed ${$e} incorrect AI example${$e === 1 ? "" : "s"}` : `Collected ${$e} incorrect AI example${$e === 1 ? "" : "s"}`,
            Fr(be, Ee),
            Fr(be, !Ee)
          ) || (Ae = !0);
        }
        be.some(({ result: Ee }) => Ee.representation === "basicNativeBin") && fr();
        const _e = To(
          ee.current,
          ve.id
        ), Ce = H.action === "collect" && be.some(({ segment: Ee }) => Ee.id === ve.id), Gt = be.map(({ segment: Ee }) => Ee.id), He = Ce ? Ur(
          se,
          Kr(o, ve.id),
          { removedIds: Gt }
        ) : null, ht = Ce ? (He == null ? void 0 : He.id) ?? null : ve.id;
        _e && Ce && (ne(He ? [He.id] : []), D((He == null ? void 0 : He.id) ?? jn), Se.current = (He == null ? void 0 : He.id) ?? null, xe.current = []);
        const Et = await re(`/videos/${Q.id}/incorrect-examples`);
        I(Et);
        const tt = Xe;
        if (_(we ? tt : (Ee) => qe.reduce(mn, Ee), Q.id), _e && To(
          ee.current,
          ht
        )) {
          let Ee, $e;
          Ce ? ($e = He ? ut(tt == null ? void 0 : tt.segments, {
            id: He.id,
            itemId: He.itemId,
            nativeSegmentId: He.nativeSegmentId
          }) : null, Ee = $e ? [$e] : []) : (Ee = fe.map((dt) => ut(tt == null ? void 0 : tt.segments, dt)).filter(Boolean), $e = ut(tt == null ? void 0 : tt.segments, ve) || Ee[0] || null), ne(Ee.map((dt) => dt.id)), D(($e == null ? void 0 : $e.id) ?? (Ce ? jn : null)), Se.current = ($e == null ? void 0 : $e.id) ?? null, xe.current = [], v($e ? Kt(o, $e.id) : null), $e && ke($e.id);
        }
        if (Me.length > 0) {
          const Ee = ((et = Me[0]) == null ? void 0 : et.message) || "Only segments with registered AI provenance can be collected.";
          be.length === 0 ? te(Ee) : H.action === "remove" ? te(
            `Partially removed ${be.length} of ${Z.length} selected incorrect examples. ${Ee}`
          ) : te(
            `Partially collected ${be.length} of ${Z.length} selected segments. ${Ee}`
          );
        } else if (H.action === "remove")
          te(
            `${be.length} incorrect example${be.length === 1 ? "" : "s"} removed and ${be.length === 1 ? "segment returned" : "segments returned"} to unreviewed.`
          );
        else {
          const Ee = be.filter(({ result: $e }) => $e.representation === "basicNativeBin").length;
          te(Ee === be.length ? `${be.length} incorrect AI example${be.length === 1 ? "" : "s"} collected and moved to the recycling bin.` : `${be.length} incorrect AI example${be.length === 1 ? "" : "s"} collected and ${be.length === 1 ? "segment rejected" : "segments rejected"}.`);
        }
        Ae && te("The change saved, but editor history could not be updated.");
      } catch (Ue) {
        te(Ue.message || "Unable to update the selected incorrect examples.");
      } finally {
        Ve();
      }
    }
  }
  async function Re(H) {
    if (!H || ie != null || j) return;
    const Z = n("feedback", -1);
    if (!Z) {
      te("Wait for the current save to finish before removing the incorrect example.");
      return;
    }
    try {
      await Te(H);
    } finally {
      Z();
    }
  }
  async function Te(H) {
    var fe, ve;
    Ie(H.id);
    const Z = `incorrect-example-remove:${Q.id}:${H.id}:${H.revision}:${H.representationRevision}`;
    try {
      let be, Me = !1;
      try {
        be = await re(
          `/videos/${Q.id}/incorrect-examples/${H.id}/remove`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(Z),
              expectedExampleRevision: H.revision,
              expectedRepresentationRevision: H.representationRevision
            })
          }
        );
      } catch (we) {
        if (we.status !== 409 || ((ve = (fe = we.payload) == null ? void 0 : fe.result) == null ? void 0 : ve.code) !== "OPERATION_REPLAYED")
          throw we;
        be = we.payload.result, Me = !0;
      }
      Qe(Z);
      let Ae = !0;
      if (c) {
        const qe = [{ segment: ut(m.segments, {
          itemId: H.itemId
        }) || {
          id: H.itemId == null ? null : -H.itemId,
          itemId: H.itemId,
          nativeSegmentId: null,
          published: !1,
          revision: H.representationRevision
        }, result: be, example: H }];
        Ae = await X(
          "feedback.remove",
          "Removed 1 incorrect AI example",
          Fr(qe, !0),
          Fr(qe, !1)
        );
      }
      const Xe = await re(
        `/videos/${Q.id}/incorrect-examples`
      );
      I(Xe), Me ? await J() : _(
        (we) => mn(we, be.editorDelta),
        Q.id
      ), H.representation === "basicNativeBin" && fr(), te(Ae ? Me ? c ? "Incorrect example removal was already applied and added to history." : "Incorrect example removal was already applied." : H.representation === "basicNativeBin" ? "Incorrect example removed and its native segment restored." : "Incorrect example removed and segment returned to unreviewed." : "The change saved, but editor history could not be updated.");
    } catch (be) {
      be.status === 409 && await A(), te(be.message || "Unable to remove the incorrect example.");
    } finally {
      Ie(null);
    }
  }
  async function Oe() {
    if (j || ie != null || V.length === 0) return;
    G(!0);
    const H = `incorrect-example-export:${Q.id}:${V.map((Z) => `${Z.id}:${Z.revision}:${Z.representationRevision}`).join(",")}`;
    try {
      const Z = await Vc(
        Q.id,
        V
      ), fe = new FormData();
      fe.append("metadata", JSON.stringify({
        operationId: Ye(H),
        examples: Z.captures
      }));
      for (const we of Z.files)
        fe.append(we.fieldName, we.file);
      const ve = await re(
        `/videos/${Q.id}/incorrect-examples/export`,
        { method: "POST", body: fe }
      ), be = await dc(ve.downloadUrl), Me = URL.createObjectURL(be.blob), Ae = document.createElement("a");
      Ae.href = Me, Ae.download = be.fileName, Ae.click(), setTimeout(() => URL.revokeObjectURL(Me), 1e3);
      const Xe = await re(
        `/training-exports/${ve.id}/complete`,
        { method: "POST" }
      );
      Qe(H), I(await re(
        `/videos/${Q.id}/incorrect-examples`
      )), te(
        `Downloaded ${ve.exampleCount} incorrect example${ve.exampleCount === 1 ? "" : "s"} in an AI Feedback ZIP and cleared ${Xe.clearedExampleCount} from the working collection.`
      );
    } catch (Z) {
      te(Z.message || "Unable to capture and download the training export. The working collection was kept.");
    } finally {
      G(!1);
    }
  }
  async function ze(H = null) {
    const Z = ye.filter((De) => De.reviewState === "rejected"), fe = Z.length, ve = V.some((De) => De.representation === "fullItem");
    if (H == null && fe === 0 && !ve) {
      te("There are no rejected segments to delete.");
      return;
    }
    if (H == null) {
      const De = n("delete-rejected", -1);
      if (!De) return;
      te("Preparing deletion summary…");
      try {
        const et = await re(`/videos/${Q.id}/rejected/deletion/preview`, { method: "POST" }), Ue = Number(et.deletedSegmentCount) || 0, _e = Number(et.deferredRejectedSegmentCount) || 0, Ce = Number(et.protectedIncorrectExampleCount) || 0;
        if (Ue === 0) {
          _e > 0 ? te(
            `${_e} feedback-protected rejected segment${_e === 1 ? "" : "s"} kept. ${Ce} AI feedback example${Ce === 1 ? "" : "s"} must be exported before ${_e === 1 ? "this segment can" : "these segments can"} be deleted.`
          ) : te("There are no rejected segments to delete.");
          return;
        }
        if (!Qa(et, te)) return;
        ue(et), te("");
      } catch (et) {
        te(et.message || "Unable to prepare rejected segment deletion.");
      } finally {
        De();
      }
      return;
    }
    const be = H, Me = Number(be.deferredRejectedSegmentCount) || 0, Ae = ee.current, Xe = Z.map((De) => De.id), we = Me === 0 && Xe.includes(Ae), qe = we ? Ur(
      se,
      Kr(o, Ae),
      { removedIds: Xe }
    ) : null, Ve = n("delete-rejected", -1);
    if (!Ve) return;
    ue(null), te("Deleting rejected segments…");
    const Je = Me === 0 ? Tt() : null;
    Je && x({
      type: "add",
      entry: { id: Je, op: "remove", targets: Z.map(ft) }
    }), we && (ne(qe ? [qe.id] : []), D((qe == null ? void 0 : qe.id) ?? jn), Se.current = (qe == null ? void 0 : qe.id) ?? null, xe.current = []);
    try {
      const De = `rejected-dependency-delete:${Q.id}:${be.fingerprint}`, et = await re(`/videos/${Q.id}/rejected/deletion/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(De),
          fingerprint: be.fingerprint
        })
      });
      Qe(De);
      const Ue = await J();
      Je && x({ type: "confirm", key: Je, applied: Ue != null }), et.deletedSegmentCount > 0 && t(tn);
      const _e = Me > 0 ? ` ${Me} feedback-protected rejected segment${Me === 1 ? " was" : "s were"} kept for a later post-export batch.` : "";
      te(`${et.deletedSegmentCount} segment${et.deletedSegmentCount === 1 ? "" : "s"} permanently deleted.${_e}`);
    } catch (De) {
      Je && x({ type: "discard", key: Je }), we && (ne(Ae == null ? [] : [Ae]), D(Ae), Se.current = Ae, xe.current = []), te(De.message || "Unable to delete rejected segments.");
    } finally {
      Ve();
    }
  }
  async function mt(H = i) {
    if (a || H.length === 0) return;
    const Z = n("auto-assign", -1);
    if (!Z) {
      z("Wait for the current save to finish before assigning performers.");
      return;
    }
    try {
      await Be(H);
    } finally {
      Z();
    }
  }
  async function Be(H) {
    de(!0), z("");
    try {
      const Z = await re(`/videos/${Q.id}/segments/auto-assign-performer-slots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nativeSegmentIds: H.flatMap((fe) => fe.nativeSegmentId == null ? [] : [fe.nativeSegmentId]),
          itemIds: H.flatMap((fe) => fe.published || fe.itemId == null ? [] : [fe.itemId])
        })
      });
      ge(!1), await J(), te(`${Z.assignedSegmentCount} segment${Z.assignedSegmentCount === 1 ? "" : "s"} received ${Z.assignedSlotCount} performer-slot assignment${Z.assignedSlotCount === 1 ? "" : "s"}.`);
    } catch (Z) {
      z(Z.message || "Unable to auto-assign performers.");
    } finally {
      de(!1);
    }
  }
  async function gt() {
    O(!0), S(""), !E && (K(!0), le());
  }
  function ot() {
    k.current = !0, O(!1), requestAnimationFrame(() => {
      var H;
      return (H = $.current) == null ? void 0 : H.focus({ preventScroll: !0 });
    });
  }
  async function Pe() {
    if (!E || y || E.createCount + E.linkCount === 0)
      return;
    const H = n("materialize", -1);
    if (!H) {
      S("Wait for the current save to finish before materializing derived segments.");
      return;
    }
    try {
      await nt();
    } finally {
      H();
    }
  }
  async function nt() {
    N(!0), S("");
    let H;
    try {
      const Z = `materialize-derived:${Q.id}:${E.fingerprint}`;
      H = await re(`/videos/${Q.id}/derived-segments/materialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(Z),
          fingerprint: E.fingerprint,
          maxDepth: 3
        })
      }), Qe(Z);
    } catch (Z) {
      Z.status === 409 && w(null), S(Z.message || "Unable to materialize derived segments."), N(!1);
      return;
    }
    w((Z) => Z && { ...Z, createCount: 0, linkCount: 0 });
    try {
      await J(), ot(), w(null);
      const Z = H.createdCount + H.linkedCount;
      te(`${H.createdCount} derived segment${H.createdCount === 1 ? "" : "s"} created and ${H.linkedCount} existing segment${H.linkedCount === 1 ? "" : "s"} linked.`), Z === 0 && te("Every applicable derivation was already materialized.");
    } catch {
      S("Derived segments were materialized, but the editor could not refresh. Close this dialog and reload Segment Studio.");
    }
    N(!1);
  }
  async function xt(H, Z = null) {
    var Ae, Xe, we, qe;
    const fe = {
      tagId: H,
      ...Z ? { tagName: Z } : {},
      // The previous tag's sort name would misplace the destination lane until the reload.
      tagSortName: null
    };
    if (pe.length > 1) {
      const Ve = pe.filter((Ce) => Ce.tagId !== H);
      if (Ve.length === 0) {
        d();
        return;
      }
      const Je = pe.map((Ce) => ({
        id: Ce.id,
        itemId: Ce.itemId,
        nativeSegmentId: Ce.nativeSegmentId
      })), De = pe.map((Ce) => !c || Ce.nativeSegmentId != null ? `native:${Ce.nativeSegmentId}:${Ce.updatedAt}` : `item:${Ce.itemId}:${Ce.revision}`).sort().join(","), et = `bulk-tag:${Q.id}:${H}:${De}`, Ue = n("tag", (ae == null ? void 0 : ae.id) ?? Ve[0].id);
      if (!Ue) return;
      te(`Changing tag for ${Ve.length} selected segment${Ve.length === 1 ? "" : "s"}…`);
      const _e = Tt();
      x({
        type: "add",
        entry: { id: _e, op: "patch", targets: Ve.map(ft), values: fe }
      }), d();
      try {
        const Ce = c ? null : Vt();
        await re(`/videos/${Q.id}/segments/tag`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(et),
            tagId: H,
            historyReceiptId: Ce,
            segments: pe.map((tt) => {
              const Ee = !c || tt.nativeSegmentId != null;
              return {
                nativeSegmentId: Ee ? tt.nativeSegmentId : null,
                itemId: Ee ? null : tt.itemId,
                expectedUpdatedAt: Ee ? tt.updatedAt : null,
                expectedRevision: Ee ? null : tt.revision
              };
            })
          })
        }), Qe(et);
        const Gt = jt(
          pe,
          c
        ), He = await J();
        x({ type: "confirm", key: _e, applied: He != null });
        const ht = Je.map((tt) => ut(He == null ? void 0 : He.segments, tt)).filter(Boolean);
        await X(
          "segments.tag",
          `Changed tag for ${Ve.length} segment${Ve.length === 1 ? "" : "s"}`,
          Gt,
          jt(ht, c),
          Ce
        );
        const Et = Je.map((tt) => ut(He == null ? void 0 : He.segments, tt)).filter(Boolean);
        ne(Et.map((tt) => tt.id)), D(((Ae = Et.find((tt) => tt.id === (ae == null ? void 0 : ae.id))) == null ? void 0 : Ae.id) ?? ((Xe = Et[0]) == null ? void 0 : Xe.id) ?? null), d(), te(`${Ve.length} selected segment${Ve.length === 1 ? "" : "s"} retagged.`);
      } catch (Ce) {
        x({ type: "discard", key: _e });
        const Gt = Je.map((ht) => ut(m.segments, ht)).filter(Boolean), He = ut(m.segments, {
          id: ae == null ? void 0 : ae.id,
          itemId: ae == null ? void 0 : ae.itemId,
          nativeSegmentId: ae == null ? void 0 : ae.nativeSegmentId
        }) || Gt[0] || null;
        ne(Gt.map((ht) => ht.id)), D((He == null ? void 0 : He.id) ?? null), Se.current = (He == null ? void 0 : He.id) ?? null, xe.current = [], Ce.status === 409 && await A(), te(Ce.message || "Unable to change the selected segment tags.");
      } finally {
        Ue();
      }
      return;
    }
    if (pe.length !== 1 || !ae) return;
    const ve = ms(F, ae);
    if (ae.id === u || ve) {
      const Ve = ve ? { segmentId: ae.id, tagId: ve.values.tagId, tagName: ve.meta.tagName } : null, Je = hd(Ve, ae, H, Z);
      if (Je && !lt(ae, Je)) {
        d();
        return;
      }
      if (ve && (b((De) => {
        var et;
        return ((et = De.meta) == null ? void 0 : et.pendingChangeId) === ve.id;
      }), x({ type: "discard", key: ve.id })), Je) {
        const De = Ea(
          { ...ae, tagId: Je.tagId },
          P,
          h,
          Y,
          je
        );
        W(De.filters), T(De.hideDerivedSegments), te("Tag change queued…");
      } else ve && te("");
      d();
      return;
    }
    if (H === ae.tagId) {
      d();
      return;
    }
    let be = ((we = U.data) == null ? void 0 : we.children) ?? null;
    if (be == null && U.loading && ae.itemId != null) {
      d();
      try {
        const Ve = await re(`/videos/${Q.id}/items/${ae.itemId}/metadata`);
        be = ((qe = Ve == null ? void 0 : Ve.lineage) == null ? void 0 : qe.children) ?? null;
      } catch {
      }
    }
    if (ae.itemId != null && (be == null ? void 0 : be.length) > 0) {
      const Ve = n("lineage-tag", ae.id);
      if (!Ve) {
        te("Wait for the current save to finish, then choose the tag again.");
        return;
      }
      te("Checking lineage impact…");
      let Je = null;
      try {
        const De = await re(`/items/${ae.itemId}/tag-change/preview`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expectedRevision: ae.revision, tagId: H })
        }), et = De.deletedItemIds.length > 0 || De.removedEdgeIds.length > 0;
        if (et && !window.confirm(
          `Changing this tag removes ${De.removedEdgeIds.length} lineage edge${De.removedEdgeIds.length === 1 ? "" : "s"} and permanently deletes ${De.deletedItemIds.length} derived segment${De.deletedItemIds.length === 1 ? "" : "s"}. Continue?`
        )) {
          te("Tag change canceled.");
          return;
        }
        Je = Tt(), x({
          type: "add",
          entry: { id: Je, op: "patch", targets: [ft(ae)], values: fe }
        }), d();
        const Ue = `tag-change:${ae.itemId}:${ae.revision}:${De.componentFingerprint}:${H}`;
        await re(`/items/${ae.itemId}/tag-change/execute`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(Ue),
            expectedRevision: ae.revision,
            componentFingerprint: De.componentFingerprint,
            tagId: H
          })
        }), Qe(Ue);
        const _e = await J();
        x({ type: "confirm", key: Je, applied: _e != null }), d(), te(et ? "Tag changed and lineage reconciled." : "Tag changed.");
      } catch (De) {
        Je && x({ type: "discard", key: Je }), ne([ae.id]), D(ae.id), Se.current = ae.id, xe.current = [], De.status === 409 ? (te("Lineage changed — loading the latest segments…"), await A()) : te(De.message || "Unable to reconcile the lineage.");
      } finally {
        Ve();
      }
      return;
    }
    d();
    const Me = (f == null ? void 0 : f.id) === ae.id ? f : ae;
    await M(ae, {
      startSec: Me.startSec,
      endSec: Me.endSec,
      tagId: H
    }, !0, null, !0, fe);
  }
  function lt(H, Z) {
    const fe = Tt(), ve = p(ft(H));
    x({
      type: "add",
      entry: {
        id: fe,
        op: "patch",
        targets: [ve],
        values: { tagId: Z.tagId, tagName: Z.tagName || "Tag segment", tagSortName: null },
        meta: { kind: "held-tag", tagName: Z.tagName }
      }
    });
    const be = F.find((Ae) => Ae.op === "insert" && Ae.segment.id === H.id);
    return C({
      kind: "held-tag",
      whenBusy: "enqueue",
      targets: [ve],
      dependsOn: (be == null ? void 0 : be.taskId) ?? null,
      meta: { pendingChangeId: fe },
      ready: (Ae, Xe) => {
        const we = cs(Ae.segments, Xe.targets[0]);
        return !we || vd(Ae, we.id);
      },
      run: (Ae) => bt(Ae, fe, Z)
    }) ? !0 : (x({ type: "discard", key: fe }), te("Wait for the history restore to finish."), !1);
  }
  async function bt(H, Z, fe) {
    const [ve] = H.resolveTargets();
    if (!ve) {
      x({ type: "discard", key: Z }), te(`The new segment was not retagged${fe.tagName ? ` to ${fe.tagName}` : ""}. Choose its tag again.`);
      return;
    }
    if (ve.tagId === fe.tagId) {
      x({ type: "discard", key: Z });
      return;
    }
    await L(ve, {
      startSec: ve.startSec,
      endSec: ve.endSec,
      tagId: fe.tagId
    }, {
      pendingChangeId: Z,
      restoreSelectionOnFailure: !1,
      onReload: H.onReload,
      onConflict: H.onConflict
    }) || te(`The new segment was not retagged${fe.tagName ? ` to ${fe.tagName}` : ""}. Choose its tag again.`);
  }
  async function Ze() {
    var be, Me, Ae, Xe;
    if (!l || !ae || ce != null) return;
    const H = [...pe].sort((we, qe) => Number(we.nativeSegmentId ?? we.id) - Number(qe.nativeSegmentId ?? qe.id)), Z = new Set(H.map((we) => we.id)), fe = H.map((we) => `${we.nativeSegmentId ?? we.id}:${we.updatedAt}`).join("|"), ve = n("bin", ae.id);
    if (ve) {
      te(`Moving ${H.length} segment${H.length === 1 ? "" : "s"} to recycling bin…`);
      try {
        const we = `bulk-move:${Q.id}:${fe}`, qe = Ye(we), Ve = c ? null : Vt(), Je = (_e = !1) => re(`/videos/${Q.id}/segments/move-to-bin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: qe,
            segments: H.map((Ce) => ({
              segmentId: Ce.nativeSegmentId ?? Ce.id,
              expectedUpdatedAt: Ce.updatedAt
            })),
            discardMissingImage: _e,
            ...c ? { reviewState: "rejected" } : {},
            historyReceiptId: Ve
          })
        });
        let De;
        try {
          De = await Je(
            Ho(we)
          );
        } catch (_e) {
          if (((be = _e.payload) == null ? void 0 : be.code) !== "missing-image" || !window.confirm(`${_e.message}

Continue and discard the missing image reference?`)) throw _e;
          qo(we), De = await Je(!0);
        }
        Qe(we), fr();
        const et = new Map((De.items || []).map((_e) => [
          Number(_e.segmentId),
          _e
        ]));
        await X(
          "segments.moveToBin",
          `Moved ${H.length} segment${H.length === 1 ? "" : "s"} to recycling bin`,
          jt(H, !1),
          jt(H.map((_e) => {
            const Ce = et.get(
              Number(_e.nativeSegmentId ?? _e.id)
            );
            return {
              ..._e,
              recycleBinItemId: (Ce == null ? void 0 : Ce.itemId) ?? null,
              nativeSegmentId: null,
              published: !1,
              revision: (Ce == null ? void 0 : Ce.revision) ?? null
            };
          }), !1),
          Ve
        );
        const Ue = Ur(
          se,
          Kr(o, ae.id),
          { removedIds: [...Z] }
        );
        _((_e) => ({
          ..._e,
          segments: (_e.segments || []).filter((Ce) => !Z.has(Ce.id))
        }), Q.id), ne(Ue ? [Ue.id] : []), D((Ue == null ? void 0 : Ue.id) ?? jn), Se.current = (Ue == null ? void 0 : Ue.id) ?? null, xe.current = [], Ue && (v(Kt(o, Ue.id)), ke(Ue.id)), requestAnimationFrame(() => {
          var _e;
          return (_e = g.current) == null ? void 0 : _e.focus({ preventScroll: !0 });
        }), te(`Moved ${H.length} segment${H.length === 1 ? "" : "s"} to recycling bin.`);
      } catch (we) {
        const qe = ((Me = we.payload) == null ? void 0 : Me.code) || ((Xe = (Ae = we.payload) == null ? void 0 : Ae.result) == null ? void 0 : Xe.code);
        we.status === 409 && qe === "CANONICAL_SEGMENT_CHANGED" ? await A() : te(we.message || "Unable to move the selected segments to the recycling bin.");
      } finally {
        ve();
      }
    }
  }
  async function it() {
    if (!(c || s.current || ce != null)) {
      s.current = !0, te("Checking the recycling bin…");
      try {
        const H = await re("/bin"), Z = await Za(H, () => te("Emptying the recycling bin…"));
        if (Z.status === "empty") {
          te("The recycling bin is empty.");
          return;
        }
        if (Z.status === "canceled") {
          te("The recycling bin was not emptied.");
          return;
        }
        te(`${Z.segmentCount} segment${Z.segmentCount === 1 ? "" : "s"} from ${Z.sceneCount} scene${Z.sceneCount === 1 ? "" : "s"} permanently deleted.`);
      } catch (H) {
        te(H.message || "Unable to empty the recycling bin.");
      } finally {
        s.current = !1;
      }
    }
  }
  return { toggleIncorrectExample: Le, removeIncorrectExample: Re, captureTrainingExport: Oe, deleteRejectedSegments: ze, autoAssignPerformers: mt, previewDerivedSegments: gt, closeMaterializeDialog: ot, materializeDerivedSegments: Pe, saveTag: xt, moveToBin: Ze, emptyRecyclingBin: it };
}
function cm(e) {
  const { acceptHistory: t, acquireSaveLock: n, enqueueSave: o, getSaveQueueSnapshot: i, commonActionsRef: a, compatibilityMode: s, currentTime: l, detail: d, editorLayout: c, focusRowRef: u, history: m, historyRef: f, historySaving: h, horizontalLayoutSize: g, mediaStackHeight: b, mediaStackRef: x, onDetailChange: C, onReload: p, railToggleRef: j, recordHistoryAction: Y, savingSegmentId: V, setCollapsedSegmentGroups: U, setEditorLayout: $, setHistorySaving: E, setIncorrectExamples: k, setSaveMessage: y, shotBoundaries: M, timelineDuration: L, video: F, workspaceRef: A } = e;
  async function _(G, T, I) {
    var w, N, ue, Ie;
    const S = G.type === "segment" ? [G] : G.segments || [], K = (T == null ? void 0 : T.type) === "segment" ? [T] : (T == null ? void 0 : T.segments) || [];
    let O = I;
    for (const [te, v] of S.entries()) {
      const D = K[te], ne = ((w = v.identity) == null ? void 0 : w.nativeSegmentId) != null || ((N = v.identity) == null ? void 0 : N.published) === !0, se = ((ue = D == null ? void 0 : D.identity) == null ? void 0 : ue.recycleBinItemId) ?? ((Ie = D == null ? void 0 : D.identity) == null ? void 0 : Ie.itemId);
      let Q = ut(O.segments, D == null ? void 0 : D.identity) || ut(O.segments, v.identity);
      if (!Q && ne && se != null && D.identity.revision != null) {
        const Te = `history-restore:${F.id}:${se}:${D.identity.revision}`;
        await re(`/bin/${se}/restore`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(Te),
            expectedRevision: D.identity.revision
          })
        }), Qe(Te), O = await p(), Q = O.segments.find((Oe) => Oe.tagId === v.values.tagId && Oe.startSec === v.values.startSec && Oe.endSec === v.values.endSec);
      }
      if (!Q)
        throw new Error("A segment in this history state no longer exists.");
      if ((Q.nativeSegmentId != null || Q.published === !0) !== ne) {
        if (ne) {
          const Te = Q.recycleBinItemId ?? Q.itemId ?? se;
          if (Te == null)
            throw new Error("This recycled segment can no longer be restored.");
          const Oe = `history-restore:${F.id}:${Te}:${Q.revision}:${v.values.reviewState ?? "native"}`;
          await re(`/bin/${Te}/restore`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(Oe),
              expectedRevision: Q.revision
            })
          }), Qe(Oe);
        } else {
          const Te = `history-bin:${F.id}:${Q.nativeSegmentId}:${Q.updatedAt}:${v.values.reviewState}`;
          await re(`/videos/${F.id}/segments/${Q.nativeSegmentId}/move-to-bin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(Te),
              expectedUpdatedAt: Q.updatedAt,
              reviewState: v.values.reviewState
            })
          }), Qe(Te);
        }
        if (O = await p(), !ne)
          continue;
        if (Q = ut(O.segments, v.identity) || O.segments.find((Te) => Te.tagId === v.values.tagId && Te.startSec === v.values.startSec && Te.endSec === v.values.endSec), !Q)
          throw new Error("The restored segment could not be found.");
      }
      const Re = v.values;
      if (Q.nativeSegmentId == null && Q.itemId != null) {
        const Te = `history-draft-update:${F.id}:${Q.itemId}:${Q.revision}:${Re.tagId}:${Re.startSec}:${Re.endSec ?? "open"}:${Re.reviewState}`;
        await re(`/videos/${F.id}/drafts/${Q.itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(Te),
            expectedRevision: Q.revision,
            ...Re
          })
        }), Qe(Te);
      } else
        await re(`/videos/${F.id}/segments/${Q.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...Re, expectedUpdatedAt: Q.updatedAt })
        });
      O = await p();
    }
    return O;
  }
  async function J(G, T) {
    var I;
    for (const S of G.targets || []) {
      const K = ut(T.segments, S.identity);
      if (!K)
        throw new Error("A segment in this performer-assignment history no longer exists.");
      const O = (I = T.performerSlotRevisions) == null ? void 0 : I[K.id];
      await re(K.published ? `/videos/${F.id}/segments/${K.nativeSegmentId}/slots` : `/videos/${F.id}/drafts/${K.itemId}/slots`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: O,
          assignments: S.assignments
        })
      }), T = await p();
    }
    return T;
  }
  async function P(G, T, I) {
    if (!s)
      throw new Error("AI feedback history is only available in Full mode.");
    let S = T, K = await re(`/videos/${F.id}/incorrect-examples`);
    const O = (w) => K.find((N) => {
      var ue;
      return N.id === w.exampleId || ((ue = w.collectedIdentity) == null ? void 0 : ue.itemId) != null && N.itemId === w.collectedIdentity.itemId;
    });
    for (const [w, N] of (G.entries || []).entries()) {
      const ue = `history-feedback:${F.id}:${I.action.sequence}:${I.direction}:${w}`, Ie = O(N);
      if (G.collected && Ie) {
        Qe(ue);
        continue;
      }
      let te;
      if (G.collected) {
        const v = ut(
          S.segments,
          N.collectedIdentity
        ) || ut(
          S.segments,
          N.originalIdentity
        );
        if (!v)
          throw new Error("A segment in this AI feedback history no longer exists.");
        const D = v.nativeSegmentId != null;
        te = await re(`/videos/${F.id}/incorrect-examples/collect`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(ue),
            nativeSegmentId: D ? v.nativeSegmentId : null,
            itemId: D ? null : v.itemId,
            expectedUpdatedAt: D ? v.updatedAt : null,
            expectedRevision: D ? null : v.revision
          })
        });
      } else {
        if (!Ie) {
          Qe(ue);
          continue;
        }
        te = await re(
          `/videos/${F.id}/incorrect-examples/${Ie.id}/remove`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(ue),
              expectedExampleRevision: Ie.revision,
              expectedRepresentationRevision: Ie.representationRevision
            })
          }
        );
      }
      Qe(ue), S = mn(
        S,
        te.editorDelta
      ), K = await re(
        `/videos/${F.id}/incorrect-examples`
      );
    }
    return k(K), S;
  }
  async function X(G, T, I = []) {
    const S = G.state;
    if (!s && ((S == null ? void 0 : S.type) === "segment" || (S == null ? void 0 : S.type) === "segments")) {
      const O = `basic-history:${F.id}:${f.current.revision}:${G.action.sequence}:${G.direction}`, w = await re(`/videos/${F.id}/history/native-state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(O),
          expectedHistoryRevision: f.current.revision,
          actionSequence: G.action.sequence,
          direction: G.direction
        })
      });
      return t(w.history), I.push(O), p();
    }
    const K = G.direction === "backward" ? G.action.afterState : G.action.beforeState;
    if ((S == null ? void 0 : S.type) === "composite") {
      let O = T;
      const w = (K == null ? void 0 : K.type) === "composite" ? K.states || [] : [];
      for (const [N, ue] of (S.states || []).entries()) {
        const Ie = w[N];
        O = await X({
          ...G,
          state: ue,
          action: {
            ...G.action,
            beforeState: G.direction === "backward" ? ue : Ie,
            afterState: G.direction === "backward" ? Ie : ue
          }
        }, O, I);
      }
      return O;
    }
    if ((S == null ? void 0 : S.type) === "segment" || (S == null ? void 0 : S.type) === "segments")
      return _(
        S,
        K,
        T
      );
    if ((S == null ? void 0 : S.type) === "performerSlots")
      return J(S, T);
    if ((S == null ? void 0 : S.type) === "incorrectExamples")
      return P(S, T, G);
    if ((S == null ? void 0 : S.type) === "shots") {
      const O = So(T.shotBoundaries || []), w = await re(`/videos/${F.id}/shot-boundaries/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(`history-shots:${F.id}:${O}:${S.fingerprint}`),
          expectedFingerprint: O,
          boundaries: S.boundaries
        })
      });
      return { ...T, shotBoundaries: w };
    }
    throw new Error("This history action cannot be restored.");
  }
  async function le(G) {
    if (h || G === m.cursorSequence) return;
    if (V != null) {
      y("Finish the pending saves before restoring history.");
      return;
    }
    if (Qi(m, G).length === 0) return;
    const I = o({
      kind: "history",
      lockId: -1,
      exclusive: !0,
      run: (S) => ie(S.detail, G)
    });
    if (!I) {
      y("Finish the pending saves before restoring history.");
      return;
    }
    await I.done;
  }
  async function ie(G, T) {
    var S;
    const I = Qi(f.current, T);
    if (I.length !== 0) {
      E(!0), y(`Restoring ${I.length} history ${I.length === 1 ? "action" : "actions"}…`);
      try {
        let K = G;
        const O = [];
        for (const N of I)
          K = await X(
            N,
            K,
            O
          );
        const w = s ? await re(`/videos/${F.id}/history/cursor`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Vt(),
            expectedRevision: f.current.revision,
            targetSequence: T
          })
        }) : f.current;
        O.forEach(Qe), t(w), await p(), y("History restored.");
      } catch (K) {
        K.status === 409 && ((S = K.payload) != null && S.current) && t(K.payload.current), await p(), y(K.message || "Unable to restore editor history.");
      } finally {
        E(!1);
      }
    }
  }
  function ke(G) {
    $((T) => ({ ...T, timelineRatio: Uo(G, b) }));
  }
  function ce(G) {
    var S, K;
    const T = (S = x.current) == null ? void 0 : S.getBoundingClientRect();
    if (!T) return;
    const I = ((K = a.current) == null ? void 0 : K.offsetHeight) || 0;
    ke(Bl(
      G.clientY,
      T.top + I,
      Math.max(0, T.height - I)
    ));
  }
  function je(G) {
    G.currentTarget.setPointerCapture(G.pointerId), ce(G);
  }
  function ye(G) {
    G.currentTarget.hasPointerCapture(G.pointerId) && ce(G);
  }
  function ae(G) {
    const T = G.shiftKey ? 0.1 : 0.05;
    let I = null;
    G.key === "ArrowUp" && (I = c.timelineRatio + T), G.key === "ArrowDown" && (I = c.timelineRatio - T);
    const S = Ko(b);
    G.key === "Home" && (I = S.minimum), G.key === "End" && (I = S.maximum), I != null && (G.preventDefault(), G.stopPropagation(), ke(I));
  }
  function ee(G) {
    const T = G === "detailWidth" ? g.focusRow : g.workspace, I = g.workspace > 0 ? Io(g.workspace, 600) : 560, S = Sn(c.markerRailWidth, I), K = G === "detailWidth" ? 344 + (c.markerRailOpen ? S + 24 : 0) : 600;
    return T > 0 ? Io(T, K) : 560;
  }
  function pe(G, T) {
    $((I) => ({ ...I, [G]: Sn(T, ee(G)) }));
  }
  function Se(G, T) {
    var S, K;
    const I = T === "detailWidth" ? (S = u.current) == null ? void 0 : S.getBoundingClientRect() : (K = A.current) == null ? void 0 : K.getBoundingClientRect();
    I && pe(T, T === "detailWidth" ? G.clientX - I.left : I.right - G.clientX);
  }
  function xe(G, T) {
    const I = ee(G), S = Sn(c[G], I);
    return {
      role: "separator",
      tabIndex: 0,
      "aria-label": T,
      "aria-orientation": "vertical",
      "aria-valuemin": 240,
      "aria-valuemax": Math.round(I),
      "aria-valuenow": Math.round(S),
      "aria-valuetext": `${Math.round(S)} pixels wide`,
      title: "Drag or use Left/Right to resize · Shift for larger steps · double-click to reset",
      onPointerDown: (K) => {
        K.currentTarget.setPointerCapture(K.pointerId), Se(K, G);
      },
      onPointerMove: (K) => {
        K.currentTarget.hasPointerCapture(K.pointerId) && Se(K, G);
      },
      onKeyDown: (K) => {
        const O = K.shiftKey ? 40 : 16;
        let w = null;
        K.key === "ArrowLeft" && (w = G === "detailWidth" ? -O : O), K.key === "ArrowRight" && (w = G === "detailWidth" ? O : -O);
        let N = w == null ? null : S + w;
        K.key === "Home" && (N = 240), K.key === "End" && (N = I), N != null && (K.preventDefault(), K.stopPropagation(), pe(G, N));
      },
      onDoubleClick: () => pe(G, Mt[G]),
      className: "hidden items-center justify-center rounded-sm hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent lg:flex",
      style: { touchAction: "none", cursor: "col-resize" }
    };
  }
  function z() {
    $((G) => ({ ...G, markerRailOpen: !G.markerRailOpen })), requestAnimationFrame(() => {
      var G;
      return (G = j.current) == null ? void 0 : G.focus({ preventScroll: !0 });
    });
  }
  function ge(G) {
    U((T) => T.includes(G) ? T.filter((I) => I !== G) : fn([...T, G]));
  }
  function de(G, T = !0, I = l) {
    const S = i().running != null, K = o({
      kind: "shots",
      lockId: -1,
      whenBusy: "enqueue",
      run: (O) => W(O.detail, G, T, I)
    });
    return K ? (S && y(G === "split" ? "Shot boundary queued…" : "Shot merge queued…"), K.done.then((O) => O.value ?? null)) : (y("Wait for the history restore to finish."), Promise.resolve(null));
  }
  async function W(G, T, I, S) {
    var ue;
    const K = (G == null ? void 0 : G.shotBoundaries) || [], O = Number((ue = F.videoFile) == null ? void 0 : ue.duration) || L, w = So(K), N = `shot-${T}:${F.id}:${S.toFixed(3)}:${O.toFixed(3)}:${w}`;
    y(T === "split" ? "Adding shot boundary…" : "Merging shots…");
    try {
      const Ie = await re(`/videos/${F.id}/shot-boundaries/${T}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: Ye(N), timeSec: S })
      });
      return Qe(N), C((te) => ({ ...te, shotBoundaries: Ie }), F.id), I && await Y(
        "shots.update",
        T === "split" ? "Added shot boundary" : "Merged shots",
        {
          type: "shots",
          boundaries: K,
          fingerprint: w
        },
        {
          type: "shots",
          boundaries: Ie,
          fingerprint: So(Ie)
        }
      ), y(T === "split" ? "Shot boundary added." : "Shots merged."), Ie;
    } catch (Ie) {
      return y(Ie.message || "Unable to edit shot boundaries."), null;
    }
  }
  return { applySegmentHistoryState: _, applyPerformerSlotHistoryState: J, applyHistoryState: X, restoreHistoryTarget: le, updateTimelineRatio: ke, updateTimelineRatioFromPointer: ce, handleSeparatorPointerDown: je, handleSeparatorPointerMove: ye, handleSeparatorKeyDown: ae, panelWidthMaximum: ee, updatePanelWidth: pe, handlePanelSeparatorPointer: Se, panelSeparatorProps: xe, toggleSegmentRail: z, toggleSegmentGroup: ge, mutateShotBoundary: de };
}
function um(e) {
  const { allSwimlanes: t, applyShortcutTiming: n, centerTimelineRef: o, compatibilityMode: i, createSegment: a, currentTime: s, deleteRejectedSegments: l, displayedSelectedSegment: d, duplicateSegment: c, editorLayout: u, editorRef: m, emptyRecyclingBin: f, lineage: h, mediaDuration: g, mergeSelectedSwimlane: b, moveToBin: x, mutateShotBoundary: C, openPublishApprovedDialog: p, playOnSelectRef: j, playbackControlsRef: Y, playbackShortcutConfig: V, saveSelectedReviewState: U, seekRef: $, segmentGroupKeys: E, selectSegment: k, selectedSegment: y, selectedSegmentGroupForSegment: M, selectedSegmentGroupKey: L, selectedSegments: F, setCollapsedSegmentGroups: A, setIncorrectExamplesOpen: _, setQuickSearchOpen: J, setSaveMessage: P, setSelectedSegmentGroupKey: X, setTagEditing: le, setTimelineZoom: ie, shotBoundaries: ke, slotButtonRef: ce, splitSegment: je, swimlanes: ye, timelineDuration: ae, toggleIncorrectExample: ee, toggleSegmentGroup: pe, updateTimelineRatio: Se, videoFrameRate: xe, visibleSegments: z } = e;
  function ge(T) {
    return T.id === (y == null ? void 0 : y.id) ? null : "keyboard";
  }
  function de(T) {
    var I, S;
    (I = Y.current) == null || I.pause(), (S = Y.current) == null || S.seekBy(kd(T, xe));
  }
  function W(T, I) {
    var O;
    if (F.length > 1 && sd(T.id))
      return;
    let S = null;
    T.id === "video.playPause" && (S = () => {
      var w;
      return (w = Y.current) == null ? void 0 : w.toggle();
    }), T.id === "video.seekSmallBackward" && (S = () => {
      var w;
      return (w = Y.current) == null ? void 0 : w.seekBy(-V.smallSeekTime);
    }), T.id === "video.seekSmallForward" && (S = () => {
      var w;
      return (w = Y.current) == null ? void 0 : w.seekBy(V.smallSeekTime);
    }), T.id === "video.seekMediumBackward" && (S = () => {
      var w;
      return (w = Y.current) == null ? void 0 : w.seekBy(-V.mediumSeekTime);
    }), T.id === "video.seekMediumForward" && (S = () => {
      var w;
      return (w = Y.current) == null ? void 0 : w.seekBy(V.mediumSeekTime);
    }), T.id === "video.seekLongBackward" && (S = () => {
      var w;
      return (w = Y.current) == null ? void 0 : w.seekBy(-V.longSeekTime);
    }), T.id === "video.seekLongForward" && (S = () => {
      var w;
      return (w = Y.current) == null ? void 0 : w.seekBy(V.longSeekTime);
    }), T.id === "video.playSelected" && y && (S = () => {
      var w;
      (w = $.current) == null || w.call($, y.startSec, !0), requestAnimationFrame(() => {
        var N;
        return (N = m.current) == null ? void 0 : N.focus({ preventScroll: !0 });
      });
    }), (T.id === "video.playPreviousSegment" || T.id === "video.playNextSegment") && (S = () => {
      var N;
      const w = Mo(
        ye,
        y == null ? void 0 : y.id,
        T.id === "video.playPreviousSegment" ? "left" : "right"
      );
      !w || w.id === (y == null ? void 0 : y.id) || (k(w, { focusEditor: !0, seekToSegment: !1 }), (N = $.current) == null || N.call($, w.startSec, !0));
    }), T.id.startsWith("video.seekPercent") && (S = () => {
      var N;
      const w = Number(T.id.slice(17)) / 10;
      (N = $.current) == null || N.call($, rd(g ?? ae, w), !1);
    }), T.id === "video.jumpToSegmentStart" && y && (S = () => {
      var w;
      return (w = $.current) == null ? void 0 : w.call($, y.startSec, !1);
    }), T.id === "video.jumpToSegmentEnd" && y && (S = () => {
      var w;
      return (w = $.current) == null ? void 0 : w.call($, y.endSec ?? y.startSec, !1);
    }), T.id === "video.jumpToVideoStart" && (S = () => {
      var w;
      return (w = $.current) == null ? void 0 : w.call($, 0, !1);
    }), T.id === "video.jumpToVideoEnd" && (S = () => {
      var w;
      return (w = $.current) == null ? void 0 : w.call($, ae, !1);
    }), T.id.startsWith("video.frame") && (S = () => {
      const w = T.id.includes("Small") ? "small" : T.id.includes("Medium") ? "medium" : "long", N = V[`${w}FrameStep`] * (T.id.endsWith("Backward") ? -1 : 1);
      de(N);
    }), T.id.startsWith("navigation.swimlane") && (S = () => {
      const w = T.id.slice(19).toLowerCase(), N = Mo(ye, y == null ? void 0 : y.id, w, s);
      N && k(N, { focusEditor: !0, seekToSegment: !1, playTrigger: ge(N) });
    }), (T.id === "navigation.extendSwimlaneLeft" || T.id === "navigation.extendSwimlaneRight") && (S = () => {
      const w = _c(
        t,
        y == null ? void 0 : y.id,
        T.id.endsWith("Left") ? "left" : "right"
      );
      w && k(w.segment, {
        focusEditor: !0,
        seekToSegment: !1,
        rangeSegmentIds: w.segmentIds
      });
    }), (T.id === "navigation.segmentGroupUp" || T.id === "navigation.segmentGroupDown") && (S = () => {
      const w = Kc(
        E,
        L ?? M,
        T.id.endsWith("Up") ? -1 : 1
      );
      w && X(w);
    }), (T.id === "navigation.previousAtPlayhead" || T.id === "navigation.nextAtPlayhead") && (S = () => {
      const w = _l(z, s, T.id === "navigation.previousAtPlayhead" ? -1 : 1, y == null ? void 0 : y.id);
      w && k(w, { focusEditor: !0, seekToSegment: !1 });
    }), T.id === "navigation.nearestInCurrentSwimlane" && (S = () => {
      const w = El(
        ye,
        y == null ? void 0 : y.id,
        s
      );
      w && k(w, { focusEditor: !0, seekToSegment: !1 });
    }), T.id.includes("Unreviewed") && (S = () => {
      const w = qr(
        ye,
        y == null ? void 0 : y.id,
        T.id.startsWith("navigation.previous") ? -1 : 1,
        T.id.endsWith("Global")
      );
      w && k(w, { focusEditor: !I.preserveFocus, seekToSegment: !1, playTrigger: ge(w) });
    }), (T.id === "navigation.nextTouchingPlayhead" || T.id === "navigation.previousTouchingPlayhead") && (S = () => {
      const w = Rl(ye, s, T.id === "navigation.previousTouchingPlayhead" ? -1 : 1, y == null ? void 0 : y.id);
      w && k(w, { focusEditor: !0, seekToSegment: !1 });
    }), T.id === "navigation.quickSearch" && (S = () => J(!0)), (T.id === "navigation.previousShot" || T.id === "navigation.nextShot") && (S = () => {
      var N;
      const w = xd(ke, s, T.id === "navigation.previousShot" ? -1 : 1);
      w && ((N = $.current) == null || N.call($, w.startSec, !1));
    }), T.id === "shot.split" && (S = () => C("split")), T.id === "shot.merge" && (S = () => C("merge")), T.id === "marker.create" && (S = () => a()), T.id === "marker.duplicate" && (S = () => c(!1)), T.id === "marker.duplicateAtPlayhead" && (S = () => c(!0)), T.id === "marker.split" && (S = () => je()), T.id === "marker.editTag" && (S = () => {
      if (F.length > 1 && F.some((w) => w.isDerived)) {
        P("Derived segments cannot be retagged because their tags are set by derivation rules.");
        return;
      }
      if (h.data ? h.data.tagReadOnly : y != null && y.isDerived) {
        P("This tag is read-only because it is set by a derivation rule.");
        return;
      }
      le(!0);
    });
    const K = (d == null ? void 0 : d.id) === (y == null ? void 0 : y.id) ? d : y;
    T.id === "marker.setStart" && y && (S = () => n(s, K.endSec)), T.id === "marker.setEnd" && y && (S = () => n(K.startSec, s)), T.id === "marker.copyTiming" && y && (S = () => {
      P(Nu(y) ? "Segment timing copied." : "Unable to copy segment timing.");
    }), T.id === "marker.pasteTiming" && y && (S = () => {
      const w = wu();
      if (!w) {
        P("No copied segment timing is available.");
        return;
      }
      n(w.startSec, w.endSec);
    }), T.id === "marker.mergeSelection" && (S = () => b()), T.id === "marker.moveToBin" && (S = () => x()), T.id === "marker.toggleIncorrectExample" && y && (S = () => ee()), T.id === "marker.openIncorrectExamples" && (S = () => _(!0)), T.id === "markerGroup.toggleCollapse" && L && (S = () => pe(L)), T.id === "markerGroup.toggleAll" && (S = () => A((w) => Bc(w, E))), T.id === "marker.assignSlots" && (S = () => {
      var w;
      return (w = ce.current) == null ? void 0 : w.click();
    }), T.id === "navigation.zoomIn" && (S = () => ie((w) => Wr(w + 0.5))), T.id === "navigation.zoomOut" && (S = () => ie((w) => Wr(w - 0.5))), T.id === "navigation.resetZoom" && (S = () => ie(1)), T.id === "navigation.centerPlayhead" && (S = () => {
      var w;
      return (w = o.current) == null ? void 0 : w.call(o);
    }), T.id === "layout.growSwimlanes" && (S = () => Se(u.timelineRatio + 0.05)), T.id === "layout.shrinkSwimlanes" && (S = () => Se(u.timelineRatio - 0.05)), T.id === "marker.confirm" && y && (S = () => U("approved")), T.id === "system.publishApproved" && (S = () => p(I.target)), T.id === "marker.reject" && y && (S = () => U("rejected")), T.id === "system.emptyBin" && (S = () => f()), T.id === "system.deleteRejected" && (S = () => l()), S && (T.id.startsWith("video.") && ((O = j == null ? void 0 : j.current) == null || O.cancel()), S());
  }
  function G(T, I) {
    const S = Sr.find((K) => K.id === T);
    S && _n(S, i) && W(S, I);
  }
  return {
    executeShortcutById: G,
    stepVideoFrame: (T) => de(T < 0 ? -1 : 1)
  };
}
const mm = 3e4;
function gm(e) {
  return e === !0;
}
function fm() {
  const e = new AbortController();
  let t = !0;
  return {
    signal: e.signal,
    isActive: () => t && !e.signal.aborted,
    dispose: () => {
      t = !1, e.abort();
    }
  };
}
function pm({
  fetchRuns: e,
  onCompletedRun: t,
  windowTarget: n,
  documentTarget: o,
  intervalMs: i = mm
}) {
  const a = fm();
  let s = null, l = !1, d = null;
  const c = () => o.visibilityState !== "hidden";
  async function u() {
    if (!(l || !a.isActive())) {
      l = !0;
      try {
        const g = await e(a.signal);
        if (!a.isActive()) return;
        const b = (Array.isArray(g) ? g : []).filter((C) => (C == null ? void 0 : C.status) === "completed" && C.id != null).map((C) => String(C.id));
        if (s === null) {
          s = new Set(b);
          return;
        }
        const x = b.filter((C) => !s.has(C));
        if (x.length === 0) return;
        x.forEach((C) => s.add(C)), await t();
      } catch {
      } finally {
        l = !1;
      }
    }
  }
  function m() {
    clearTimeout(d), d = null, !(!a.isActive() || !c()) && (d = setTimeout(async () => {
      d = null, await u(), m();
    }, i));
  }
  function f() {
    u();
  }
  function h() {
    c() ? (u(), m()) : (clearTimeout(d), d = null);
  }
  return u(), m(), n.addEventListener("focus", f), o.addEventListener("visibilitychange", h), function() {
    a.dispose(), clearTimeout(d), d = null, n.removeEventListener("focus", f), o.removeEventListener("visibilitychange", h);
  };
}
function ym(e, t, n, o = !1, i = () => () => {
}) {
  const [a, s] = B({
    busy: !1,
    reviewState: null,
    error: ""
  }), l = me(n);
  he(() => {
    l.current = n;
  }, [n]);
  async function d(c) {
    const u = i("import", -1);
    if (!u) {
      s({ busy: !1, reviewState: null, error: "Wait for the current save to finish before importing Cove segments." });
      return;
    }
    s({ busy: !0, reviewState: c, error: "" });
    try {
      await re(`/videos/${e}/native-segments/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: Ao(), reviewState: c })
      }), await t(), s({ busy: !1, reviewState: null, error: "" });
    } catch (m) {
      s({
        busy: !1,
        reviewState: null,
        error: m.message || "Unable to import Cove segments."
      });
    } finally {
      u();
    }
  }
  return he(() => {
    if (gm(o))
      return pm({
        fetchRuns: (c) => re(`/videos/${e}/analysis-runs`, { signal: c }),
        onCompletedRun: () => l.current(),
        windowTarget: window,
        documentTarget: document
      });
  }, [e, o]), {
    importNativeSegments: d,
    nativeImportState: a
  };
}
const cr = Object.freeze([]);
function bm(e, t) {
  var o;
  const n = e != null && e.isConnected && e.disabled !== !0 && e.tagName !== "BODY" && typeof e.focus == "function" ? e : t;
  (o = n == null ? void 0 : n.focus) == null || o.call(n, { preventScroll: !0 });
}
function hm({ detail: e, onDetailChange: t, onConflict: n, onReload: o, onAnalysisCompleted: i, onSlotsChanged: a, splitLayout: s, initialSegmentId: l, compatibilityMode: d = !1, profile: c, onNavigate: u }) {
  var wi, Ni, Ii, Ci, $i;
  const m = me(null), f = me(/* @__PURE__ */ new Map()), [h, g] = B(0), b = me(null);
  b.current = { onReloadProjection: o, onConflictProjection: n };
  const [{ onReload: x, onConflict: C }] = B(() => {
    const R = () => {
      f.current.clear(), g((oe) => oe + 1);
    };
    return {
      onReload: (...oe) => (R(), b.current.onReloadProjection(...oe)),
      onConflict: (...oe) => (R(), b.current.onConflictProjection(...oe))
    };
  }), [p, j] = B(null), [Y, V] = B([]), U = me(null), $ = me(null), E = me([]), k = me(null), [y, M] = B(() => Ft({})), [L, F] = B(!1), [A, _] = B(od), [J, P] = B(0), X = me(null), [le] = B(() => lu({
    getContext: () => X.current,
    drainAfterSettle: !1
  })), ie = nc(le.subscribe, le.getSnapshot), ke = us(ie), ce = (R, oe) => le.acquire({ kind: R, lockId: oe }), je = (R) => le.enqueue(R), ye = (R) => le.stableIdentity(R), ae = me(!1);
  he(() => (ae.current = !0, () => {
    ae.current = !1, queueMicrotask(() => {
      ae.current || le.dispose();
    });
  }), []);
  const ee = (R) => le.cancel(R), pe = (R, oe) => le.retarget(R, oe), Se = le.getSnapshot, [xe, z] = tc(pu, []), [ge, de] = B(""), [W, G] = B(""), [T, I] = B(""), [S, K] = B(1), [O, w] = B(vu), [N, ue] = B(0), [Ie, te] = B({ workspace: 0, focusRow: 0, focusRowHeight: 0 }), [v, D] = B(tn), ne = me(tn), [se, Q] = B(!1), [Le, Re] = B(!1), [Te, Oe] = B(!1), ze = me(!1);
  ze.current = Te;
  const [mt, Be] = B(null), [gt, ot] = B(!1), [Pe, nt] = B(null), [xt, lt] = B(null), bt = me(null), [Ze, it] = B(!1), [H, Z] = B(""), fe = me(null), ve = me(null), be = me(!1), [Me, Ae] = B(Su), [Xe, we] = B(null), [qe, Ve] = B(!1), [Je, De] = B(!1), [et, Ue] = B(!1), [_e, Ce] = B(!1), [Gt, He] = B(!1), [ht, Et] = B(""), {
    importNativeSegments: tt,
    nativeImportState: Ee
  } = ym(
    e.video.id,
    x,
    i,
    d,
    (R, oe) => le.acquire({ kind: R, lockId: oe })
  ), [$e, dt] = B(!1), [kt, yt] = B(null), [Ht, vt] = B(d), [It, rn] = B(0), [pn, on] = B(!1), [zn, Hn] = B(""), [wr, Nr] = B(null), qn = me(null), Ir = me(null), Wn = me(!1), [yn, In] = B([]), [Cn, Cr] = B(!1), [Vn, io] = B(null), Jn = bu(), an = me(null), $n = me(null), [ao, $r] = B(tu), Yt = me(null);
  Yt.current == null && (Yt.current = eu({
    seek: (R, oe) => {
      var Fe;
      return (Fe = an.current) == null ? void 0 : Fe.call(an, R, oe);
    },
    pause: () => {
      var R;
      return (R = $n.current) == null ? void 0 : R.pause();
    }
  }));
  function so(R) {
    var oe;
    P(R), (oe = Yt.current) == null || oe.timeUpdate(R);
  }
  const Tn = me(null), lo = me(l), qt = me(null), Yn = me(null), sn = me(null), Qn = me(null), Xn = me(null), Ct = me(null), Zn = me(null), er = me(null), tr = me(null), Tr = me(null), nr = me(null), at = me(null), Rr = me(-1e12), co = me(null), rr = me(null), [Rn, Qt] = B({ scrollTop: 0, height: 512 });
  he(() => {
    if (!$e || pn || !zn) return;
    const R = requestAnimationFrame(() => {
      var oe;
      return (oe = Ir.current) == null ? void 0 : oe.focus({ preventScroll: !0 });
    });
    return () => cancelAnimationFrame(R);
  }, [$e, pn, zn]), he(() => {
    if (!Wn.current || $e || Ht) return;
    const R = requestAnimationFrame(() => {
      var oe;
      (oe = qn.current) == null || oe.focus({ preventScroll: !0 }), Wn.current = !1;
    });
    return () => cancelAnimationFrame(R);
  }, [$e, Ht]);
  const st = e.video, St = e.segments || cr, Er = We(() => JSON.stringify({
    segments: St.map((R) => [
      R.id,
      R.itemId,
      R.nativeSegmentId,
      R.tagId,
      R.startSec,
      R.endSec,
      R.reviewState,
      R.published,
      R.sourceKey,
      R.sourceRunId,
      R.confidence,
      R.revision,
      R.updatedAt
    ]),
    performerSlots: (e.performerSlots || cr).map((R) => [
      R.segmentId,
      R.slotDefinitionId,
      R.performerId,
      R.sortOrder
    ])
  }), [St, e.performerSlots]);
  he(() => {
    if (!d) {
      yt(null), vt(!1);
      return;
    }
    if (ke != null) {
      vt(!0);
      return;
    }
    let R = !0;
    vt(!0);
    const oe = setTimeout(() => {
      re(`/videos/${st.id}/derived-segments/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxDepth: 3 })
      }).then((Fe) => {
        R && (yt(Fe), Hn(""));
      }).catch((Fe) => {
        R && (yt(null), Hn(Fe.message || "Unable to preview derived segments."));
      }).finally(() => {
        R && vt(!1);
      });
    }, 150);
    return () => {
      R = !1, clearTimeout(oe);
    };
  }, [d, st.id, Er, It, ke]);
  const or = () => rn((R) => R + 1), Bt = e.segmentGroups || cr, At = e.performerSlots || cr, ir = d && e.performerSlotsAvailable !== !1, Xt = We(
    () => (e.performerCandidates || []).filter((R) => R.isVideoPerformer),
    [e.performerCandidates]
  ), bn = e.shotBoundaries || cr, ar = We(
    () => rs(At),
    [At]
  ), Ar = We(
    () => St.map((R) => {
      const oe = ar.get(R.id) || [];
      return {
        ...R,
        slots: oe,
        assignment: oe.every((Fe) => Fe.performerId == null) ? Vd(oe, Xt) : null
      };
    }).filter((R) => R.slots.length > 0 && R.assignment != null),
    [St, ar, Xt]
  ), uo = Number((wi = st.videoFile) == null ? void 0 : wi.frameRate) > 0 ? Number(st.videoFile.frameRate) : 30;
  function Mr() {
    const R = ze.current;
    Oe(!1), R && requestAnimationFrame(() => {
      var oe;
      return (oe = Ct.current) == null ? void 0 : oe.focus({ preventScroll: !0 });
    });
  }
  function En() {
    ke == null && (at.current = null, ot(!1), de(""), requestAnimationFrame(() => {
      var R;
      return (R = Ct.current) == null ? void 0 : R.focus({ preventScroll: !0 });
    }));
  }
  function An() {
    F(!1), requestAnimationFrame(() => {
      var R, oe;
      (R = er.current) != null && R.isConnected ? er.current.focus({ preventScroll: !0 }) : (oe = Ct.current) == null || oe.focus({ preventScroll: !0 });
    });
  }
  he(() => {
    nr.current === p ? (nr.current = null, Oe(!0)) : Oe(!1);
  }, [p]), he(() => {
    var oe;
    if (!Te) return;
    const R = (oe = Tr.current) == null ? void 0 : oe.querySelector("input");
    document.activeElement !== R && (R == null || R.focus({ preventScroll: !0 }), R == null || R.select());
  }, [Te, p]), he(() => {
    var oe;
    if (Te) return;
    const R = (oe = Ct.current) == null ? void 0 : oe.ownerDocument;
    R && R.activeElement === R.body && Ct.current.focus({ preventScroll: !0 });
  }, [Te]), he(() => {
    var Fe, ct, wt;
    const R = kn(
      ho(
        e.segments,
        e.performerSlots || [],
        Ft({}),
        d && A,
        e.segmentGroups || []
      ),
      e.segmentGroups || [],
      e.performerSlots || []
    ), oe = ((Fe = e.segments.find((Pn) => Pn.id === l)) == null ? void 0 : Fe.id) ?? ((ct = Ca(R)) == null ? void 0 : ct.id) ?? null;
    j(oe), V(oe == null ? [] : [oe]), $.current = oe, E.current = [], we(Kt(R, oe)), M(Ft({})), F(!1), at.current = null, ot(!1), K(1), de(""), D(tn), ne.current = tn, Q(!1), (wt = Ct.current) == null || wt.focus({ preventScroll: !0 });
  }, [st.id, l]), he(() => {
    const R = new AbortController();
    return ds(R.signal).then($r).catch(() => {
    }), () => R.abort();
  }, []), he(() => () => {
    var R;
    return (R = Yt.current) == null ? void 0 : R.cancel();
  }, [st.id]), he(() => {
    var R;
    p == null && ((R = Yt.current) == null || R.cancel());
  }, [p]), he(() => {
    const R = new AbortController();
    return re(`/videos/${st.id}/incorrect-examples`, { signal: R.signal }).then(In).catch((oe) => {
      oe.name !== "AbortError" && In([]);
    }), () => R.abort();
  }, [st.id, c == null ? void 0 : c.effectiveMode]), he(() => {
    const R = new AbortController();
    return re(`/videos/${st.id}/history`, { signal: R.signal }).then((oe) => {
      const Fe = oe || tn;
      ne.current = Fe, D(Fe);
    }).catch((oe) => {
      oe.name !== "AbortError" && de(oe.message || "Unable to load editor history.");
    }), () => R.abort();
  }, [st.id]), he(() => {
    ku(O);
  }, [O.timelineRatio, O.markerRailOpen, O.detailWidth, O.markerRailWidth, O.swimlaneTitleWidth]), he(() => {
    xu(Me);
  }, [Me]), he(() => {
    id(A);
  }, [A]), he(() => {
    const R = Yn.current;
    if (!s || !R || typeof ResizeObserver > "u") return;
    const oe = () => {
      var wt;
      const ct = Math.max(0, R.clientHeight - (((wt = sn.current) == null ? void 0 : wt.offsetHeight) || 0));
      ue(ct), w((Pn) => {
        const Ti = Uo(Pn.timelineRatio, ct);
        return Ti === Pn.timelineRatio ? Pn : { ...Pn, timelineRatio: Ti };
      });
    }, Fe = new ResizeObserver(oe);
    return Fe.observe(R), sn.current && Fe.observe(sn.current), oe(), () => Fe.disconnect();
  }, [s]), he(() => {
    if (!Jn || typeof ResizeObserver > "u") return;
    const R = Xn.current, oe = Qn.current;
    if (!R || !oe) return;
    const Fe = () => te({
      workspace: R.clientWidth,
      focusRow: oe.clientWidth,
      focusRowHeight: oe.clientHeight
    }), ct = new ResizeObserver(Fe);
    return ct.observe(R), ct.observe(oe), Fe(), () => ct.disconnect();
  }, [Jn, O.markerRailOpen]);
  const q = We(
    () => Zo(St, xe),
    [St, xe]
  );
  Ji(() => {
    ys(xe, e) !== xe && z({ type: "prune", detail: e });
  }, [e, xe]);
  const Ke = We(
    () => ta(
      ho(
        q,
        At,
        y,
        d && A,
        Bt
      ),
      yn,
      !0
    ),
    [
      q,
      At,
      y,
      A,
      Bt,
      d,
      yn
    ]
  ), Pt = Object.fromEntries(Rt.map((R) => [R, Ke.filter((oe) => oe.reviewState === R).length])), Lt = ta(
    ho(
      q,
      At,
      { ...y, reviewStates: Rt },
      d && A,
      Bt
    ),
    yn,
    !0
  ), ln = Object.fromEntries(Rt.map((R) => [R, Lt.filter((oe) => oe.reviewState === R).length])), Zt = [...new Set(q.map((R) => R.sourceKey).filter(Boolean))].sort((R, oe) => zt(R).localeCompare(zt(oe))), mo = ql(
    y,
    d && A
  ), $t = We(
    () => kn(Ke, Bt, At),
    [Ke, Bt, At]
  ), hn = We(
    () => Gc($t, Me),
    [$t, Me]
  ), Mn = ((Ni = m.current) == null ? void 0 : Ni.videoId) === st.id ? m.current : null, rt = Jl(
    $t,
    p,
    l,
    {
      visibleLanes: hn,
      reference: (Mn == null ? void 0 : Mn.reference) ?? null,
      referenceLanes: (Mn == null ? void 0 : Mn.lanes) ?? null
    }
  );
  he(() => {
    const R = Kr($t, rt == null ? void 0 : rt.id);
    R && (m.current = { videoId: st.id, reference: R, lanes: hn });
  }, [st.id, rt == null ? void 0 : rt.id, $t, hn]);
  const ni = We(() => {
    const R = mu(xe);
    return R.length === 0 ? St : [...St, ...R];
  }, [St, xe]), Ne = rt == null ? null : ni.find((R) => R.id === rt.id) || rt, dn = Fi(ni, Fi(Ke, Y).map((R) => R.id)), Is = su(ie, dn), Cs = Fn(ie), $s = Oo(ie), ri = !d && dn.length > 0 && dn.every((R) => R.nativeSegmentId != null), oi = Ke.map((R) => R.id), Ts = oi.join("|");
  U.current = (Ne == null ? void 0 : Ne.id) ?? null;
  const ii = me(null);
  ii.current = p;
  const ai = ar.get(Ne == null ? void 0 : Ne.id) || [], Rs = Yo(ai), si = We(
    () => jc($t, Y),
    [$t, Y]
  ), Dr = We(() => Qo($t), [$t]), sr = We(
    () => Pc(Dr, Me),
    [Dr, Me]
  ), Es = We(
    () => is(
      sr.rows,
      Rn.scrollTop,
      Rn.height
    ),
    [sr, Rn]
  ), As = qr(hn, Ne == null ? void 0 : Ne.id, -1, !0) != null, Ms = qr(hn, Ne == null ? void 0 : Ne.id, 1, !0) != null, Dn = Ne ? Kt($t, Ne.id) : null, go = os(Dr) ? Dr.map((R) => R.key) : [], Ds = go.join("|"), Or = Math.max(
    0,
    Number((Ii = st.videoFile) == null ? void 0 : Ii.duration) || 0,
    ...q.map((R) => Number(R.endSec ?? R.startSec) || 0)
  ), li = Number((Ci = st.videoFile) == null ? void 0 : Ci.duration) > 0 ? Number(st.videoFile.duration) : null;
  v.actions;
  const Os = Pa();
  he(() => {
    const R = p === jn ? p : (Ne == null ? void 0 : Ne.id) ?? null;
    R !== p && j(R);
  }, [Ne, p]), he(() => {
    V((R) => {
      const oe = ed(
        R,
        oi,
        (Ne == null ? void 0 : Ne.id) ?? null
      );
      return oe.length === R.length && oe.every((Fe, ct) => Fe === R[ct]) ? R : oe;
    });
  }, [Ts, Ne == null ? void 0 : Ne.id]);
  const lr = e.itemMetadataAvailable ? (Ne == null ? void 0 : Ne.itemId) ?? null : null, di = lr == null ? null : (($i = e.itemMetadata) == null ? void 0 : $i[lr]) || null, en = lr == null || di ? null : `${h}:${lr}:${Ne.revision}:${Ne.updatedAt}`, [fo, po] = B({ key: null, value: null, error: null });
  he(() => {
    if (en == null) return;
    const R = f.current.get(en);
    if (R) {
      po({ key: en, value: R, error: null });
      return;
    }
    const oe = new AbortController(), Fe = setTimeout(() => {
      re(`/videos/${st.id}/items/${lr}/metadata`, { signal: oe.signal }).then((ct) => {
        const wt = f.current;
        wt.size >= 500 && wt.delete(wt.keys().next().value), wt.set(en, ct), po({ key: en, value: ct, error: null });
      }).catch((ct) => {
        oe.signal.aborted || po({ key: en, value: null, error: ct.message || "Unable to load provenance." });
      });
    }, 100);
    return () => {
      clearTimeout(Fe), oe.abort();
    };
  }, [en, st.id]);
  const dr = en == null ? { loading: !1, error: null, value: di } : fo.key === en ? { loading: !1, error: fo.error, value: fo.value } : { loading: !0, error: null, value: null }, On = dr.value, Ps = {
    key: (Ne == null ? void 0 : Ne.itemId) != null ? `item:${Ne.itemId}` : (Ne == null ? void 0 : Ne.nativeSegmentId) != null ? `native:${Ne.nativeSegmentId}` : null,
    loading: dr.loading,
    error: e.itemMetadataAvailable === !1 ? "Provenance is unavailable." : dr.error,
    items: e.itemMetadataAvailable ? (On == null ? void 0 : On.provenance) || (Ne == null ? void 0 : Ne.fieldProvenance) || [] : []
  }, yo = (Ne == null ? void 0 : Ne.itemId) != null ? {
    loading: dr.loading,
    error: e.lineageMetadataAvailable === !1 ? "Lineage is unavailable." : dr.error,
    data: e.lineageMetadataAvailable && (On == null ? void 0 : On.lineage) || null
  } : {
    loading: !1,
    error: "Lineage is available in Full mode.",
    data: null
  };
  he(() => {
    G(rt == null ? "" : String(rt.startSec)), I((rt == null ? void 0 : rt.endSec) == null ? "" : String(rt.endSec));
  }, [rt == null ? void 0 : rt.id, rt == null ? void 0 : rt.startSec, rt == null ? void 0 : rt.endSec]), he(() => {
    Dn && Ae((R) => ls(R, Dn));
  }, [st.id, l, Dn]), he(() => {
    we((R) => Uc(go, R, Dn));
  }, [st.id, Ds, Dn]), he(() => {
    if (!O.markerRailOpen || (Ne == null ? void 0 : Ne.id) == null) return;
    const R = rr.current, oe = sr.rows.find((wt) => wt.kind === "segment" && wt.segment.id === Ne.id);
    if (!R || !oe) return;
    const Fe = oe.top + oe.height;
    let ct = R.scrollTop;
    oe.top < R.scrollTop ? ct = oe.top : Fe > R.scrollTop + R.clientHeight && (ct = Math.max(0, Fe - R.clientHeight)), ct !== R.scrollTop && (R.scrollTop = ct), Qt({ scrollTop: ct, height: R.clientHeight });
  }, [Ne == null ? void 0 : Ne.id, sr, O.markerRailOpen]), he(() => {
    const R = rr.current;
    if (!O.markerRailOpen || !R) return;
    const oe = () => Qt({
      scrollTop: R.scrollTop,
      height: R.clientHeight
    });
    if (typeof ResizeObserver > "u") {
      oe();
      return;
    }
    const Fe = new ResizeObserver(oe);
    return Fe.observe(R), oe(), () => Fe.disconnect();
  }, [O.markerRailOpen]);
  const { revealSegmentGroupForSelection: ci, replaceSegmentSelection: Ls, selectSegment: ui, selectSegmentCollection: js, selectAllVideoSegments: Fs } = sm({
    allSwimlanes: $t,
    editorRef: Ct,
    performerSlots: At,
    playOnSelectEnabled: ao.playOnSelect,
    playOnSelectRef: Yt,
    seekRef: an,
    segmentGroups: Bt,
    segments: St,
    selectedSegmentId: p,
    selectedSegmentIds: Y,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setCollapsedSegmentGroups: Ae,
    setEditorFilters: M,
    setHideDerivedSegments: _,
    setSaveMessage: de,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: j,
    setSelectedSegmentIds: V
  }), { acceptHistory: bo, recordHistoryAction: Pr, mutateSegment: Gs, runSegmentMutation: Bs, completeReview: _s, createSegment: mi, splitSegment: gi, duplicateSegment: fi, saveTiming: Ks, applyShortcutTiming: Us } = yu({
    compatibilityMode: d,
    getRequestedSelectionId: () => ii.current,
    displayedSelectedSegment: rt,
    getSaveQueueSnapshot: Se,
    currentTime: J,
    detail: e,
    editorFilters: y,
    endInput: T,
    hideDerivedSegments: A,
    historyRef: ne,
    mediaDuration: li,
    onConflict: C,
    onDetailChange: t,
    onReload: x,
    optimisticSegmentIdRef: Rr,
    pendingDuplicateRef: co,
    pendingFirstSegmentStartSecRef: at,
    pendingTagEditSegmentIdRef: nr,
    performerSlots: At,
    enqueueSave: je,
    pendingChanges: xe,
    retargetSaveTasks: pe,
    replaceSegmentSelection: Ls,
    savingSegmentId: ke,
    segments: St,
    selectedSegment: Ne,
    selectedSegmentIdRef: U,
    selectedSegments: dn,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setCreatingSegmentId: Be,
    setEditorFilters: M,
    setFirstSegmentTagOpen: ot,
    setHideDerivedSegments: _,
    setHistory: D,
    setHistoryOpen: Q,
    setPublishApprovedError: Z,
    setSaveMessage: de,
    acquireSaveLock: ce,
    dispatchPendingChanges: z,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: j,
    setSelectedSegmentIds: V,
    setTagEditing: Oe,
    startInput: W,
    tagEditingRef: ze,
    timelineDuration: Or,
    video: st
  });
  function pi(R = null) {
    var ct;
    if (!d || ke != null || !St.some((wt) => Zr(wt))) return;
    const oe = ((ct = Ct.current) == null ? void 0 : ct.ownerDocument) ?? document, Fe = oe.activeElement === oe.body ? null : oe.activeElement;
    ve.current = R != null && R.isConnected && R !== oe.body ? R : Fe, Z(""), it(!0);
  }
  function yi() {
    ke == null && (it(!1), Z(""), requestAnimationFrame(() => {
      bm(
        ve.current,
        Ct.current
      ), ve.current = null;
    }));
  }
  async function zs() {
    await _s() && yi();
  }
  const { closeMergeConfirmation: Hs, mergeSelectedSwimlane: bi, saveSelectedReviewState: qs } = lm({
    acceptHistory: bo,
    pendingChanges: xe,
    compatibilityMode: d,
    detail: e,
    detailPanelRef: k,
    getSaveQueueSnapshot: Se,
    historyRef: ne,
    onConflict: C,
    onDetailChange: t,
    onReload: x,
    recordHistoryAction: Pr,
    revealSegmentGroupForSelection: ci,
    savingSegmentId: ke,
    selectedGroups: si,
    selectedSegment: Ne,
    selectedSegmentIdRef: U,
    selectedSegments: dn,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setMergeConfirmation: nt,
    setSaveMessage: de,
    acquireSaveLock: ce,
    dispatchPendingChanges: z,
    enqueueSave: je,
    stableSaveIdentity: ye,
    setSelectedSegmentId: j,
    setSelectedSegmentIds: V,
    video: st
  }), Ws = (R) => {
    const oe = (R || []).map(ft);
    le.cancel((Fe) => Fe.kind === "review" && ro(Fe.targets, oe));
  }, Vs = le.settledCount();
  Ji(() => {
    le.markCommitted(Vs), X.current = {
      detail: e,
      segments: St,
      onConflict: C,
      onDetailChange: t,
      onReload: x,
      tagEditing: Te,
      selectedSegmentIds: Y,
      activeSegmentId: (Ne == null ? void 0 : Ne.id) ?? null
    };
  }), he(() => {
    le.poke();
  });
  const { toggleIncorrectExample: Js, removeIncorrectExample: Ys, captureTrainingExport: Qs, deleteRejectedSegments: hi, autoAssignPerformers: Xs, previewDerivedSegments: Zs, closeMaterializeDialog: el, materializeDerivedSegments: tl, saveTag: nl, moveToBin: rl, emptyRecyclingBin: ol } = dm({
    acceptHistory: bo,
    displayedSelectedSegment: rt,
    allSwimlanes: $t,
    autoAssignCandidates: Ar,
    autoAssigning: Gt,
    binEmptyingRef: be,
    canMoveSelectionToBin: ri,
    closeTagEditing: Mr,
    compatibilityMode: d,
    creatingSegmentId: mt,
    detail: e,
    editorFilters: y,
    editorRef: Ct,
    exportingExamples: Cn,
    hideDerivedSegments: A,
    incorrectExamples: yn,
    lineage: yo,
    materializeButtonRef: qn,
    materializePreview: kt,
    materializeRestoreFocusRef: Wn,
    materializing: pn,
    mutateSegment: Gs,
    onConflict: C,
    onDetailChange: t,
    onReload: x,
    performerSlots: At,
    cancelSaveTasks: ee,
    dispatchPendingChanges: z,
    enqueueSave: je,
    stableSaveIdentity: ye,
    pendingChanges: xe,
    runSegmentMutation: Bs,
    recordHistoryAction: Pr,
    refreshMaterializationPreview: or,
    removingExampleId: Vn,
    revealSegmentGroupForSelection: ci,
    savingSegmentId: ke,
    segmentGroups: Bt,
    segments: St,
    selectedSegment: Ne,
    selectedSegmentIdRef: U,
    selectedSegments: dn,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setAutoAssignError: Et,
    setAutoAssignOpen: Ce,
    setAutoAssigning: He,
    setEditorFilters: M,
    setExportingExamples: Cr,
    setHideDerivedSegments: _,
    setIncorrectExamples: In,
    setMaterializeError: Hn,
    setMaterializeLoading: vt,
    setMaterializeOpen: dt,
    setMaterializePreview: yt,
    setMaterializing: on,
    setRemovingExampleId: io,
    setRejectedDeletionPreview: lt,
    setSaveMessage: de,
    acquireSaveLock: ce,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: j,
    setSelectedSegmentIds: V,
    swimlanes: hn,
    video: st
  }), { restoreHistoryTarget: il, updateTimelineRatio: vi, handleSeparatorPointerDown: al, handleSeparatorPointerMove: sl, handleSeparatorKeyDown: ll, panelWidthMaximum: Si, panelSeparatorProps: dl, toggleSegmentRail: cl, toggleSegmentGroup: xi, mutateShotBoundary: ul } = cm({
    acceptHistory: bo,
    compatibilityMode: d,
    currentTime: J,
    detail: e,
    editorLayout: O,
    focusRowRef: Qn,
    history: v,
    historyRef: ne,
    historySaving: Le,
    horizontalLayoutSize: Ie,
    mediaStackHeight: N,
    mediaStackRef: Yn,
    commonActionsRef: sn,
    onDetailChange: t,
    onReload: x,
    railToggleRef: Zn,
    recordHistoryAction: Pr,
    savingSegmentId: ke,
    setCollapsedSegmentGroups: Ae,
    setEditorLayout: w,
    setHistorySaving: Re,
    setIncorrectExamples: In,
    setSaveMessage: de,
    acquireSaveLock: ce,
    enqueueSave: je,
    getSaveQueueSnapshot: Se,
    shotBoundaries: bn,
    timelineDuration: Or,
    video: st,
    workspaceRef: Xn
  }), { executeShortcutById: ki, stepVideoFrame: ml } = um({
    allSwimlanes: $t,
    playOnSelectRef: Yt,
    displayedSelectedSegment: rt,
    applyShortcutTiming: Us,
    centerTimelineRef: qt,
    compatibilityMode: d,
    createSegment: mi,
    currentTime: J,
    deleteRejectedSegments: hi,
    duplicateSegment: fi,
    editorLayout: O,
    editorRef: Ct,
    emptyRecyclingBin: ol,
    lineage: yo,
    mediaDuration: li,
    mergeSelectedSwimlane: bi,
    moveToBin: rl,
    mutateShotBoundary: ul,
    openPublishApprovedDialog: pi,
    playbackControlsRef: $n,
    playbackShortcutConfig: Os,
    saveSelectedReviewState: qs,
    seekRef: an,
    segmentGroupKeys: go,
    selectSegment: ui,
    selectedSegment: Ne,
    selectedSegmentGroupForSegment: Dn,
    selectedSegmentGroupKey: Xe,
    selectedSegments: dn,
    setCollapsedSegmentGroups: Ae,
    setIncorrectExamplesOpen: Ue,
    setQuickSearchOpen: De,
    setSaveMessage: de,
    setSelectedSegmentGroupKey: we,
    setTagEditing: Oe,
    setTimelineZoom: K,
    shotBoundaries: bn,
    slotButtonRef: tr,
    splitSegment: gi,
    swimlanes: hn,
    timelineDuration: Or,
    toggleIncorrectExample: Js,
    toggleSegmentGroup: xi,
    updateTimelineRatio: vi,
    videoFrameRate: uo,
    visibleSegments: Ke
  });
  Tn.current = ki;
  const gl = We(() => Sr.map((R) => ({
    id: R.id,
    enabled: _n(R, d),
    surface: "local",
    action: (oe) => {
      var Fe;
      return (Fe = Tn.current) == null ? void 0 : Fe.call(Tn, R.id, oe);
    }
  })), [d]);
  pa(Bo, gl);
  const fl = Ko(N), pl = Sn(O.markerRailWidth, Si("markerRailWidth")), yl = Sn(O.detailWidth, Si("detailWidth"));
  return r(am, {
    activeFilterCount: mo,
    allSwimlanes: $t,
    approvalFacetCounts: ln,
    autoAssignCandidates: Ar,
    autoAssignError: ht,
    autoAssignOpen: _e,
    autoAssignPerformers: Xs,
    autoAssigning: Gt,
    canMoveSelectionToBin: ri,
    captureTrainingExport: Qs,
    cancelQueuedReviewsForSegments: Ws,
    removeIncorrectExample: Ys,
    rejectedDeletionPreview: xt,
    centerTimelineRef: qt,
    closeEditorFilters: An,
    closeFirstSegmentTagDialog: En,
    closeMaterializeDialog: el,
    closeMergeConfirmation: Hs,
    closePublishApprovedDialog: yi,
    closeTagEditing: Mr,
    collapsedSegmentGroups: Me,
    commonActionsRef: sn,
    compatibilityMode: d,
    configuringTag: wr,
    createSegment: mi,
    currentTime: J,
    deleteRejectedSegments: hi,
    detail: e,
    detailPanelRef: k,
    detailWidth: yl,
    duplicateSegment: fi,
    editorFilters: y,
    editorLayout: O,
    editorRef: Ct,
    exportingExamples: Cn,
    filtersButtonRef: er,
    filtersOpen: L,
    firstSegmentTagOpen: gt,
    focusRowRef: Qn,
    handleSeparatorKeyDown: ll,
    handleSeparatorPointerDown: al,
    handleSeparatorPointerMove: sl,
    hideDerivedSegments: A,
    history: v,
    historyOpen: se,
    historySaving: Le,
    hasNextUnreviewed: Ms,
    hasPreviousUnreviewed: As,
    horizontalLayoutSize: Ie,
    importNativeSegments: tt,
    incorrectExamples: yn,
    incorrectExamplesOpen: et,
    removingExampleId: Vn,
    lineage: yo,
    markerRailWidth: pl,
    materializeButtonRef: qn,
    materializeCancelButtonRef: Ir,
    materializeDerivedSegments: tl,
    materializeError: zn,
    materializeLoading: Ht,
    materializeOpen: $e,
    materializePreview: kt,
    materializing: pn,
    mediaStackRef: Yn,
    mergeCancelButtonRef: bt,
    mergeConfirmation: Pe,
    mergeSaving: iu(ie, "merge"),
    mergeSelectedSwimlane: bi,
    nativeImportState: Ee,
    onNavigate: u,
    onDetailChange: t,
    openPublishApprovedDialog: pi,
    onReload: x,
    onSlotsChanged: a,
    panelSeparatorProps: dl,
    pendingInitialSeekRef: lo,
    performerSlots: At,
    performerSlotsAvailable: ir,
    playbackControlsRef: $n,
    previewDerivedSegments: Zs,
    provenance: Ps,
    provenanceSources: Zt,
    publishApprovedCancelButtonRef: fe,
    publishApprovedDrafts: zs,
    publishApprovedError: H,
    publishApprovedOpen: Ze,
    quickSearchOpen: Je,
    railScrollRef: rr,
    railToggleRef: Zn,
    recordHistoryAction: Pr,
    restoreHistoryTarget: il,
    runEditorAction: ki,
    stepVideoFrame: ml,
    saveMessage: ge,
    setSaveMessage: de,
    saveTag: nl,
    saveTiming: Ks,
    savingSegmentId: ke,
    selectionBusy: Is,
    editorHeldByOtherWork: Cs,
    segmentCreationPending: $s,
    acquireSaveLock: ce,
    seekRef: an,
    segmentGroups: Bt,
    segmentRailLayout: sr,
    segments: q,
    selectAllVideoSegments: Fs,
    selectSegment: ui,
    selectSegmentCollection: js,
    selectedGroups: si,
    selectedPerformerSlots: ai,
    selectedSegment: rt,
    selectedSegmentGroupKey: Xe,
    selectedSegmentIds: Y,
    selectedSegments: dn,
    selectedSlotStatus: Rs,
    setAutoAssignError: Et,
    setAutoAssignOpen: Ce,
    setConfiguringTag: Nr,
    setCurrentTime: so,
    setEditorFilters: M,
    setEditorLayout: w,
    setFiltersOpen: F,
    setHideDerivedSegments: _,
    setHistoryOpen: Q,
    setIncorrectExamplesOpen: Ue,
    setQuickSearchOpen: De,
    setRejectedDeletionPreview: lt,
    setRailViewport: Qt,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: j,
    setShortcutsOpen: Ve,
    setTimelineZoom: K,
    shotBoundaries: bn,
    shortcutsOpen: qe,
    slotButtonRef: tr,
    splitLayout: s,
    splitSegment: gi,
    tagEditing: Te,
    creatingSegmentId: mt,
    tagSearchRef: Tr,
    timelineDuration: Or,
    timelineRatioBounds: fl,
    timelineZoom: S,
    toggleSegmentGroup: xi,
    toggleSegmentRail: cl,
    updateTimelineRatio: vi,
    video: st,
    videoPerformers: Xt,
    visibleCounts: Pt,
    visibleSegmentRailRows: Es,
    visibleSegments: Ke,
    wideLayout: Jn,
    workspaceRef: Xn
  });
}
function vm(e = [], t = []) {
  const n = new Map((t || []).map((s) => [
    Number(s.tagId),
    {
      ...s,
      tagId: Number(s.tagId),
      definitions: [...s.definitions || []].sort((l, d) => (l.sortOrder ?? 0) - (d.sortOrder ?? 0) || String(l.id).localeCompare(String(d.id)))
    }
  ])), o = /* @__PURE__ */ new Set(), i = [...e || []].sort((s, l) => (s.sortOrder ?? 0) - (l.sortOrder ?? 0) || Number(s.id) - Number(l.id)).map((s) => ({
    ...s,
    overviewKey: `group:${s.id}`,
    tags: [...s.tags || []].sort((l, d) => (l.sortOrder ?? 0) - (d.sortOrder ?? 0) || Number(l.tagId) - Number(d.tagId)).map((l) => {
      const d = Number(l.tagId);
      o.add(d);
      const c = n.get(d);
      return {
        ...l,
        tagId: d,
        tagName: l.tagName || (c == null ? void 0 : c.tagName) || `Tag ${d}`,
        allowSamePerformerInMultipleSlots: !!(c != null && c.allowSamePerformerInMultipleSlots),
        definitions: (c == null ? void 0 : c.definitions) || []
      };
    })
  })), a = [...n.values()].filter((s) => !o.has(s.tagId) && s.definitions.length > 0).map((s) => ({
    tagId: s.tagId,
    tagName: s.tagName || `Tag ${s.tagId}`,
    sortOrder: 0,
    allowSamePerformerInMultipleSlots: !!s.allowSamePerformerInMultipleSlots,
    definitions: s.definitions
  })).sort((s, l) => String(s.tagName).localeCompare(String(l.tagName), void 0, {
    numeric: !0,
    sensitivity: "base"
  }) || s.tagId - l.tagId);
  return a.length > 0 && i.push({
    id: "ungrouped",
    overviewKey: "ungrouped",
    name: "Ungrouped",
    sortOrder: i.length,
    synthetic: !0,
    tags: a
  }), i;
}
function Sm(e = [], t = "", n = "all") {
  const o = String(t || "").trim().toLocaleLowerCase();
  return e.map((i) => ({
    ...i,
    tags: (i.tags || []).filter((a) => {
      const s = (a.definitions || []).length > 0;
      return n === "with" && !s || n === "without" && s ? !1 : o ? [
        a.tagName,
        ...(a.definitions || []).map((l) => l.label)
      ].some((l) => String(l || "").toLocaleLowerCase().includes(o)) : !0;
    })
  })).filter((i) => i.tags.length > 0);
}
function Nt(e, t) {
  return String(e || "").localeCompare(String(t || ""), void 0, {
    numeric: !0,
    sensitivity: "base"
  });
}
function xm(e = [], t = []) {
  var h;
  const n = /* @__PURE__ */ new Map();
  [...t].sort((g, b) => (g.sortOrder ?? 0) - (b.sortOrder ?? 0) || Number(g.id) - Number(b.id)).forEach((g, b) => {
    [...g.tags || []].sort((x, C) => (x.sortOrder ?? 0) - (C.sortOrder ?? 0) || Number(x.tagId) - Number(C.tagId)).forEach((x, C) => n.set(Number(x.tagId), {
      key: `group:${g.id}`,
      id: g.id,
      name: g.name,
      sortOrder: g.sortOrder ?? b,
      tagSortOrder: x.sortOrder ?? C
    }));
  });
  const o = /* @__PURE__ */ new Map();
  function i(g, b) {
    const x = Number(g);
    if (!o.has(x)) {
      const C = n.get(x);
      o.set(x, {
        tagId: x,
        name: b || `Tag ${x}`,
        incomingRuleCount: 0,
        outgoingRuleCount: 0,
        segmentGroupKey: (C == null ? void 0 : C.key) || "ungrouped",
        segmentGroupId: (C == null ? void 0 : C.id) ?? null,
        segmentGroupName: (C == null ? void 0 : C.name) || "Ungrouped",
        segmentGroupSortOrder: (C == null ? void 0 : C.sortOrder) ?? Number.MAX_SAFE_INTEGER,
        segmentGroupTagSortOrder: (C == null ? void 0 : C.tagSortOrder) ?? Number.MAX_SAFE_INTEGER
      });
    }
    return o.get(x);
  }
  const a = /* @__PURE__ */ new Map();
  e.forEach((g) => {
    const b = i(g.sourceTagId, g.sourceTagName), x = i(g.derivedTagId, g.derivedTagName);
    b.outgoingRuleCount++, x.incomingRuleCount++;
    const C = `${b.tagId}:${x.tagId}`;
    a.has(C) || a.set(C, {
      id: C,
      sourceTagId: b.tagId,
      derivedTagId: x.tagId,
      rules: [],
      edgeCount: 0
    });
    const p = a.get(C);
    p.rules.push(g), p.edgeCount += Number(g.edgeCount) || 0;
  });
  const s = [...o.values()], l = [...a.values()], d = new Map(s.map((g) => [g.tagId, /* @__PURE__ */ new Set()]));
  l.forEach((g) => {
    var b, x;
    (b = d.get(g.sourceTagId)) == null || b.add(g.derivedTagId), (x = d.get(g.derivedTagId)) == null || x.add(g.sourceTagId);
  });
  const c = /* @__PURE__ */ new Set(), u = [];
  for (const g of s) {
    if (c.has(g.tagId)) continue;
    const b = [g.tagId], x = [];
    for (c.add(g.tagId); b.length > 0; ) {
      const $ = b.shift();
      x.push($);
      for (const E of d.get($) || [])
        c.has(E) || (c.add(E), b.push(E));
    }
    const C = new Set(x), p = x.map(($) => o.get($)), j = l.filter(($) => C.has($.sourceTagId) && C.has($.derivedTagId)), Y = j.flatMap(($) => $.rules), V = p.filter(($) => $.outgoingRuleCount === 0).sort(($, E) => Nt($.name, E.name)), U = V.length > 0 ? V : [...p].sort(($, E) => Nt($.name, E.name));
    u.push({
      id: [...x].sort(($, E) => $ - E).join(":"),
      label: U.length > 1 ? `${U[0].name} + ${U.length - 1}` : ((h = U[0]) == null ? void 0 : h.name) || "Derivation component",
      nodes: p,
      connections: j,
      rules: Y,
      segmentGroupKeys: [...new Set(p.map(($) => $.segmentGroupKey))],
      materializedEdgeCount: Y.reduce(
        ($, E) => $ + (Number(E.edgeCount) || 0),
        0
      )
    });
  }
  u.sort((g, b) => b.rules.length - g.rules.length || Nt(g.label, b.label));
  const m = /* @__PURE__ */ new Map();
  s.forEach((g) => {
    m.has(g.segmentGroupKey) || m.set(g.segmentGroupKey, {
      key: g.segmentGroupKey,
      id: g.segmentGroupId,
      name: g.segmentGroupName,
      sortOrder: g.segmentGroupSortOrder,
      nodes: [],
      ruleIds: /* @__PURE__ */ new Set(),
      componentIds: /* @__PURE__ */ new Set()
    }), m.get(g.segmentGroupKey).nodes.push(g);
  }), u.forEach((g) => {
    g.nodes.forEach((b) => {
      var x;
      return (x = m.get(b.segmentGroupKey)) == null ? void 0 : x.componentIds.add(g.id);
    }), g.rules.forEach((b) => {
      var x, C;
      (x = m.get(o.get(Number(b.sourceTagId)).segmentGroupKey)) == null || x.ruleIds.add(b.id), (C = m.get(o.get(Number(b.derivedTagId)).segmentGroupKey)) == null || C.ruleIds.add(b.id);
    });
  });
  const f = [...m.values()].sort((g, b) => g.sortOrder - b.sortOrder || Nt(g.name, b.name)).map((g) => ({
    ...g,
    ruleCount: g.ruleIds.size,
    componentCount: g.componentIds.size
  }));
  return {
    nodes: s,
    connections: l,
    components: u,
    segmentGroups: f
  };
}
function km(e, {
  minimumWidth: t = 720,
  minimumHeight: n = 420
} = {}) {
  if (!e || e.nodes.length === 0)
    return { width: 720, height: 420, nodes: [], connections: [], groups: [] };
  const u = new Map(e.nodes.map((k) => [k.tagId, /* @__PURE__ */ new Set()])), m = new Map(e.nodes.map((k) => [k.tagId, /* @__PURE__ */ new Set()]));
  e.connections.forEach((k) => {
    var y, M;
    (y = u.get(k.sourceTagId)) == null || y.add(k.derivedTagId), (M = m.get(k.derivedTagId)) == null || M.add(k.sourceTagId);
  });
  const f = new Map(e.nodes.map((k) => {
    var y;
    return [
      k.tagId,
      ((y = m.get(k.tagId)) == null ? void 0 : y.size) || 0
    ];
  })), h = new Map(e.nodes.map((k) => [k.tagId, 0])), g = e.nodes.filter((k) => f.get(k.tagId) === 0).sort((k, y) => Nt(k.name, y.name)).map((k) => k.tagId), b = /* @__PURE__ */ new Set();
  for (; g.length > 0; ) {
    const k = g.shift();
    if (!b.has(k)) {
      b.add(k);
      for (const y of u.get(k) || [])
        h.set(y, Math.max(h.get(y) || 0, (h.get(k) || 0) + 1)), f.set(y, f.get(y) - 1), f.get(y) === 0 && g.push(y);
    }
  }
  b.size !== e.nodes.length && e.nodes.filter((k) => !b.has(k.tagId)).sort((k, y) => Nt(k.name, y.name)).forEach((k) => h.set(k.tagId, 0));
  const x = Math.max(0, ...h.values()), C = Math.max(
    t,
    240 + x * 296
  ), p = /* @__PURE__ */ new Map();
  e.nodes.forEach((k) => {
    p.has(k.segmentGroupKey) || p.set(k.segmentGroupKey, {
      key: k.segmentGroupKey,
      id: k.segmentGroupId,
      name: k.segmentGroupName,
      sortOrder: k.segmentGroupSortOrder,
      nodes: []
    }), p.get(k.segmentGroupKey).nodes.push(k);
  });
  const j = [...p.values()].sort((k, y) => k.sortOrder - y.sortOrder || Nt(k.name, y.name));
  let Y = 28;
  const V = [], U = j.map((k) => {
    const y = /* @__PURE__ */ new Map();
    k.nodes.forEach((_) => {
      const J = h.get(_.tagId) || 0;
      y.has(J) || y.set(J, []), y.get(J).push(_);
    });
    for (const _ of y.values())
      _.sort((J, P) => J.segmentGroupTagSortOrder - P.segmentGroupTagSortOrder || Nt(J.name, P.name));
    const M = Math.max(1, ...[...y.values()].map((_) => _.length)), L = M * 58 + (M - 1) * 18, F = 70 + L, A = {
      ...k,
      x: 12,
      y: Y,
      width: C - 24,
      height: F
    };
    for (const [_, J] of y.entries()) {
      const P = J.length * 58 + Math.max(0, J.length - 1) * 18, X = (L - P) / 2;
      J.forEach((le, ie) => V.push({
        ...le,
        rank: _,
        x: 28 + _ * 296,
        y: Y + 34 + 18 + X + ie * 76,
        width: 184,
        height: 58
      }));
    }
    return Y += F + 16, A;
  }), $ = new Map(V.map((k) => [k.tagId, k])), E = e.connections.map((k) => {
    const y = $.get(k.sourceTagId), M = $.get(k.derivedTagId), L = y.x + y.width, F = y.y + y.height / 2, A = M.x, _ = M.y + M.height / 2, J = Math.max(48, (A - L) * 0.48);
    return {
      ...k,
      path: `M ${L} ${F} C ${L + J} ${F}, ${A - J} ${_}, ${A} ${_}`
    };
  });
  return {
    width: C,
    height: Math.max(n, Y - 16 + 28),
    nodes: V,
    connections: E,
    groups: U
  };
}
function wm(e) {
  if (!e || e.length === 0)
    return { width: 720, height: 420, nodes: [], connections: [], groups: [] };
  let o = 20, i = 0;
  const a = [], s = [], l = [];
  return e.forEach((d) => {
    const c = km(d, {
      minimumWidth: 0,
      minimumHeight: 0
    }), u = 20, m = o, f = c.nodes.map((g) => ({
      ...g,
      x: g.x + u,
      y: g.y + m
    })), h = new Map(f.map((g) => [g.tagId, g]));
    a.push(...f), l.push(...c.groups.map((g) => ({
      ...g,
      componentId: d.id,
      x: g.x + u,
      y: g.y + m
    }))), s.push(...c.connections.map((g) => {
      const b = h.get(g.sourceTagId), x = h.get(g.derivedTagId), C = b.x + b.width, p = b.y + b.height / 2, j = x.x, Y = x.y + x.height / 2, V = Math.max(48, (j - C) * 0.48);
      return {
        ...g,
        componentId: d.id,
        path: `M ${C} ${p} C ${C + V} ${p}, ${j - V} ${Y}, ${j} ${Y}`
      };
    })), i = Math.max(i, c.width), o += c.height + 32;
  }), {
    width: Math.max(720, i + 40),
    height: Math.max(420, o - 32 + 20),
    nodes: a,
    connections: s,
    groups: l
  };
}
function ca(e, t = []) {
  if (!(e != null && e.sourceTagId) || !(e != null && e.derivedTagId)) return null;
  const n = Number(e.sourceTagId), o = Number(e.derivedTagId);
  if (n === o)
    return {
      code: "LINEAGE_CYCLE",
      message: "A tag cannot derive itself because that would create a cycle."
    };
  const i = t.filter((d) => d.id !== e.ruleId);
  if (i.some((d) => Number(d.sourceTagId) === n && Number(d.derivedTagId) === o))
    return {
      code: "LINEAGE_RULE_DUPLICATE",
      message: "A rule already maps this source tag to this derived tag."
    };
  const a = /* @__PURE__ */ new Map();
  i.forEach((d) => {
    const c = Number(d.sourceTagId);
    a.has(c) || a.set(c, /* @__PURE__ */ new Set()), a.get(c).add(Number(d.derivedTagId));
  });
  const s = [o], l = /* @__PURE__ */ new Set();
  for (; s.length > 0; ) {
    const d = s.shift();
    if (!l.has(d)) {
      if (l.add(d), d === n)
        return {
          code: "LINEAGE_CYCLE",
          message: "This relationship would create a derivation cycle."
        };
      for (const c of a.get(d) || []) s.push(c);
    }
  }
  return null;
}
function Nm(e, t, n) {
  return (e == null ? void 0 : e.type) === "rule" ? t.find((o) => o.id === e.id) || null : e == null && !n && t[0] || null;
}
function Ns(e) {
  const t = e == null ? void 0 : e.saved;
  return t != null && Number(e.sourceTagId) === Number(t.sourceTagId) && Number(e.derivedTagId) === Number(t.derivedTagId);
}
function Im(e, t, n, o = "") {
  const i = {
    ...e,
    [`${t}TagId`]: n == null ? null : Number(n),
    [`${t}TagName`]: o || "",
    slotMappings: []
  };
  return Ns(i) ? { ...i, slotMappings: i.saved.slotMappings } : i;
}
function Xr(e) {
  return !!(e != null && e.sourceSlotMissing || e != null && e.derivedSlotMissing);
}
function Cm(e = []) {
  return e.filter((t) => (t.slotMappings || []).some(Xr)).sort((t, n) => Nt(
    `${t.sourceTagName} ${t.derivedTagName}`,
    `${n.sourceTagName} ${n.derivedTagName}`
  ));
}
function $m(e) {
  const { arrowMarkerId: t, busy: n, buttonClass: o, configuringTag: i, deleteRule: a, derivedSlots: s, derivedSlotsLoading: l, draft: d, draftIssue: c, editRule: u, editorRef: m, emptyDraft: f, graph: h, layout: g, listSort: b, materializationOffer: x, materializeOutgoingRules: C, materializeRule: p, message: j, normalizedQuery: Y, query: V, refreshConfiguredTag: U, removeMissingSlotMappings: $, revealEditor: E, rules: k, rulesWithMissingSlots: y, save: M, segmentGroupKey: L, selectedNode: F, selectedRule: A, selection: _, setConfiguringTag: J, setDraft: P, setListSort: X, setMaterializationOffer: le, setQuery: ie, setSegmentGroupKey: ke, setSelection: ce, setView: je, sortedVisibleRules: ye, sourceSlots: ae, sourceSlotsLoading: ee, updateMapping: pe, updateTag: Se, view: xe, visibleComponents: z, visibleRules: ge } = e;
  function de(O) {
    const w = h.nodes.find((ue) => ue.tagId === Number(O.sourceTagId)), N = h.nodes.find((ue) => ue.tagId === Number(O.derivedTagId));
    return (w == null ? void 0 : w.segmentGroupKey) === (N == null ? void 0 : N.segmentGroupKey) ? w.segmentGroupKey : "cross-group";
  }
  function W() {
    return r("div", { key: "editor", ref: m, className: "space-y-4 p-4" }, [
      r("div", { key: "heading", className: "flex items-center justify-between gap-2" }, [
        r("div", { key: "copy" }, [
          r(
            "h3",
            { key: "title", className: "font-semibold text-foreground" },
            d.ruleId == null ? "Add derivation rule" : "Edit derivation rule"
          ),
          r(
            "p",
            { key: "description", className: "mt-1 text-xs text-secondary" },
            "Connect a specific tag to a more general tag."
          )
        ]),
        r("button", {
          key: "close",
          type: "button",
          disabled: n,
          onClick: () => P(null),
          className: "rounded-md px-2 py-1 text-secondary hover:bg-muted/40 hover:text-foreground",
          "aria-label": "Close rule editor"
        }, "×")
      ]),
      r("div", { key: "tags", className: "space-y-3" }, [
        r("div", { key: "source", className: "space-y-2" }, [
          r("label", { key: "field", className: "space-y-1 text-xs text-secondary" }, [
            r("span", { key: "label" }, "Source tag (specific)"),
            r(yr, {
              key: "selector",
              entityType: "tag",
              value: d.sourceTagId,
              selectedDisplay: "input",
              selectedLabel: d.sourceTagName || void 0,
              onChange: (O, w) => Se("source", O, w == null ? void 0 : w.label),
              disabled: n,
              placeholder: "Find a source tag…",
              inputClassName: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground",
              creatable: !1,
              allowCreate: !1
            })
          ]),
          d.sourceTagId && !ee && ae.length === 0 ? r("div", {
            key: "missing-slots",
            className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2"
          }, [
            r("span", { key: "message", className: "text-xs text-secondary" }, "No performer slots configured."),
            r("button", {
              key: "configure",
              type: "button",
              disabled: n,
              onClick: (O) => J({
                tagId: d.sourceTagId,
                tagName: d.sourceTagName || "Source tag",
                draftKind: "source",
                trigger: O.currentTarget
              }),
              className: "rounded-md border border-amber-500/50 bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
            }, "Configure source tag")
          ]) : null
        ]),
        r("div", { key: "derived", className: "space-y-2" }, [
          r("label", { key: "field", className: "space-y-1 text-xs text-secondary" }, [
            r("span", { key: "label" }, "Derived tag (general)"),
            r(yr, {
              key: "selector",
              entityType: "tag",
              value: d.derivedTagId,
              selectedDisplay: "input",
              selectedLabel: d.derivedTagName || void 0,
              onChange: (O, w) => Se("derived", O, w == null ? void 0 : w.label),
              disabled: n,
              placeholder: "Find a derived tag…",
              inputClassName: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground",
              creatable: !1,
              allowCreate: !1
            })
          ]),
          d.derivedTagId && !l && s.length === 0 ? r("div", {
            key: "missing-slots",
            className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-2"
          }, [
            r("span", { key: "message", className: "text-xs text-secondary" }, "No performer slots configured."),
            r("button", {
              key: "configure",
              type: "button",
              disabled: n,
              onClick: (O) => J({
                tagId: d.derivedTagId,
                tagName: d.derivedTagName || "Derived tag",
                draftKind: "derived",
                trigger: O.currentTarget
              }),
              className: "rounded-md border border-amber-500/50 bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
            }, "Configure derived tag")
          ]) : null
        ])
      ]),
      c ? r("p", {
        key: "integrity",
        role: "alert",
        className: "rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-200"
      }, c.message) : null,
      r("div", { key: "mappings", className: "space-y-2" }, [
        r("div", { key: "heading", className: "flex items-center justify-between gap-2" }, [
          r("h3", { key: "title", className: "text-sm font-medium text-foreground" }, "Performer slot mappings"),
          r("button", {
            key: "add",
            type: "button",
            disabled: n || d.slotMappings.some((O) => !O.sourceSlotDefinitionId || !O.derivedSlotDefinitionId) || Gr(ae, d.slotMappings, -1, "sourceSlotDefinitionId").length === 0 || Gr(s, d.slotMappings, -1, "derivedSlotDefinitionId").length === 0,
            onClick: () => P((O) => ({
              ...O,
              slotMappings: [...O.slotMappings, { sourceSlotDefinitionId: "", derivedSlotDefinitionId: "" }]
            })),
            className: o
          }, "Add mapping")
        ]),
        d.missingSlotMappingCount > 0 ? r(
          "p",
          { key: "missing", className: "text-xs text-amber-300" },
          `${d.missingSlotMappingCount} mapping${d.missingSlotMappingCount === 1 ? "" : "s"} to deleted performer slots ${d.missingSlotMappingCount === 1 ? "was" : "were"} left out. Saving removes them along with this rule's materializations; to keep those, cancel and use Remove missing mappings above.`
        ) : null,
        d.slotMappings.length === 0 ? r("p", { key: "empty", className: "text-xs text-secondary" }, "No performer slots will be copied.") : r("div", { key: "configured", className: "space-y-2" }, [
          ...d.slotMappings.map((O, w) => r("div", { key: w, className: "flex items-center gap-2" }, [
            r("select", {
              key: "source",
              value: O.sourceSlotDefinitionId,
              disabled: n,
              onChange: (N) => pe(w, "sourceSlotDefinitionId", N.target.value),
              className: "min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-sm",
              "aria-label": `Source slot mapping ${w + 1}`
            }, [r("option", { key: "none", value: "" }, "Source slot…"), ...Gr(ae, d.slotMappings, w, "sourceSlotDefinitionId").map((N) => r("option", { key: N.id, value: N.id }, Ot(N)))]),
            r("span", { key: "arrow", className: "self-center text-secondary" }, "→"),
            r("select", {
              key: "derived",
              value: O.derivedSlotDefinitionId,
              disabled: n,
              onChange: (N) => pe(w, "derivedSlotDefinitionId", N.target.value),
              className: "min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-sm",
              "aria-label": `Derived slot mapping ${w + 1}`
            }, [r("option", { key: "none", value: "" }, "Derived slot…"), ...Gr(s, d.slotMappings, w, "derivedSlotDefinitionId").map((N) => r("option", { key: N.id, value: N.id }, Ot(N)))]),
            r("button", {
              key: "remove",
              type: "button",
              disabled: n,
              onClick: () => P((N) => ({
                ...N,
                slotMappings: N.slotMappings.filter((ue, Ie) => Ie !== w)
              })),
              className: `${o} shrink-0 text-red-300`,
              "aria-label": `Remove performer slot mapping ${w + 1}`,
              title: "Remove mapping"
            }, "🗑")
          ]))
        ])
      ]),
      r("div", { key: "actions", className: "flex flex-wrap gap-2" }, [
        r("button", {
          key: "save",
          type: "button",
          disabled: n || !d.sourceTagId || !d.derivedTagId || c != null || d.slotMappings.some((O) => !O.sourceSlotDefinitionId || !O.derivedSlotDefinitionId),
          onClick: M,
          className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        }, "Save rule"),
        r("button", { key: "cancel", type: "button", disabled: n, onClick: () => P(null), className: o }, "Cancel")
      ])
    ]);
  }
  function G(O, w, N) {
    const ue = N ? "Deleted slot" : w || "Unnamed slot";
    return r("span", { key: O, className: `truncate ${N ? "italic text-amber-300" : "text-foreground"}`, title: ue }, ue);
  }
  function T() {
    if (y.length === 0) return null;
    const O = y.length;
    return r("div", { key: "missing-slots", role: "region", "aria-label": "Deleted performer slot mappings", className: "space-y-2 border-b border-amber-500/40 bg-amber-500/10 px-4 py-3" }, [
      r("div", { key: "summary", className: "flex flex-wrap items-start justify-between gap-3" }, [
        r("div", { key: "copy", className: "max-w-3xl" }, [
          r(
            "p",
            { key: "title", className: "text-sm font-medium text-foreground" },
            `${O} derivation rule${O === 1 ? " maps" : "s map"} performer slots that no longer exist`
          ),
          r(
            "p",
            { key: "details", className: "mt-1 text-xs text-secondary" },
            "Those mappings copy no performers, and a rule whose derived slot is gone cannot materialize. Removing them keeps each rule's other mappings and its existing materializations."
          )
        ]),
        r("button", {
          key: "remove",
          type: "button",
          disabled: n || d != null,
          onClick: $,
          className: o
        }, "Remove missing mappings")
      ]),
      r(
        "ul",
        { key: "rules", className: "flex flex-wrap gap-2", "aria-label": "Rules with deleted performer slots" },
        y.map((w) => r("li", { key: w.id }, r("button", {
          type: "button",
          disabled: d != null,
          onClick: () => {
            ie(""), ke("all"), je("list"), ce({ type: "rule", id: w.id });
          },
          className: "rounded-full border border-amber-500/40 px-2.5 py-0.5 text-xs text-foreground hover:bg-amber-500/15 disabled:opacity-50"
        }, [
          `${w.sourceTagName} → ${w.derivedTagName}`,
          r(
            "span",
            { key: "count", className: "ml-1.5 text-secondary" },
            `· ${w.slotMappings.filter(Xr).length} missing`
          )
        ])))
      )
    ]);
  }
  function I() {
    if (F) {
      const N = ge.filter((te) => Number(te.derivedTagId) === F.tagId), ue = ge.filter((te) => Number(te.sourceTagId) === F.tagId), Ie = (te, v, D) => r("div", {
        key: te.id,
        className: "space-y-2 rounded-md border border-border bg-card p-2"
      }, [
        r("div", {
          key: "relationship",
          className: "text-xs"
        }, [
          r("span", { key: "direction", className: "block text-secondary" }, v),
          r(
            "span",
            { key: "relationship", className: "mt-0.5 block font-medium text-foreground" },
            `${te.sourceTagName} → ${te.derivedTagName}`
          )
        ]),
        r("div", { key: "actions", className: "flex flex-wrap gap-2" }, [
          D ? r("button", {
            key: "materialize",
            type: "button",
            disabled: n || d != null,
            onClick: () => p(te),
            className: o
          }, "Materialize") : null,
          r("button", {
            key: "edit",
            type: "button",
            disabled: n || d != null,
            onClick: () => u(te, !0),
            className: o
          }, "Edit rule"),
          r("button", {
            key: "delete",
            type: "button",
            disabled: n || d != null,
            onClick: () => a(te),
            className: `${o} text-red-300`
          }, "Delete")
        ])
      ]);
      return r("div", { key: "node-details", className: "space-y-4 p-4" }, [
        r("div", { key: "identity" }, [
          r("div", { key: "group", className: "text-xs font-medium text-accent" }, F.segmentGroupName),
          r("h3", { key: "name", className: "mt-1 text-lg font-semibold text-foreground" }, F.name),
          r(
            "p",
            { key: "counts", className: "mt-1 text-xs text-secondary" },
            `${F.incomingRuleCount} incoming · ${F.outgoingRuleCount} outgoing`
          )
        ]),
        r("button", {
          key: "configure-tag",
          type: "button",
          disabled: n || d != null,
          onClick: (te) => J({
            tagId: F.tagId,
            tagName: F.name,
            trigger: te.currentTarget
          }),
          className: "w-full rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:border-accent/60 hover:bg-muted/40 disabled:opacity-50"
        }, "Configure tag"),
        ue.length ? r("button", {
          key: "materialize-outgoing",
          type: "button",
          disabled: n || d != null,
          onClick: () => C(F, ue),
          className: "w-full rounded-md border border-accent bg-accent/15 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
        }, `Materialize outgoing (${ue.length})`) : null,
        ue.length ? r("div", { key: "outgoing", className: "space-y-2" }, [
          r("h4", { key: "title", className: "text-xs font-semibold uppercase tracking-wide text-secondary" }, "Outgoing rules"),
          ...ue.map((te) => Ie(te, "Derives", !0))
        ]) : null,
        N.length ? r("details", {
          key: "incoming",
          className: "group rounded-md border border-border bg-card/40"
        }, [
          r("summary", {
            key: "summary",
            className: "flex cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-secondary hover:text-foreground"
          }, [
            r("span", { key: "title" }, "Incoming rules"),
            r(
              "span",
              { key: "count", className: "rounded-full border border-border px-2 py-0.5 font-medium normal-case tracking-normal" },
              N.length
            )
          ]),
          r(
            "div",
            { key: "rules", className: "space-y-2 border-t border-border p-2" },
            N.map((te) => Ie(te, "Derived by", !1))
          )
        ]) : null
      ]);
    }
    if (!A)
      return r(
        "div",
        { key: "empty-details", className: "p-5 text-sm text-secondary" },
        "Select a tag or relationship to inspect it."
      );
    const O = h.nodes.find((N) => N.tagId === Number(A.sourceTagId)), w = h.nodes.find((N) => N.tagId === Number(A.derivedTagId));
    return r("div", { key: "rule-details", className: "space-y-4 p-4" }, [
      r("div", { key: "identity" }, [
        r("div", { key: "groups", className: "flex flex-wrap items-center gap-1 text-xs text-accent" }, [
          r("span", { key: "source" }, (O == null ? void 0 : O.segmentGroupName) || "Ungrouped"),
          (O == null ? void 0 : O.segmentGroupKey) !== (w == null ? void 0 : w.segmentGroupKey) ? r("span", { key: "derived" }, `→ ${(w == null ? void 0 : w.segmentGroupName) || "Ungrouped"}`) : null
        ]),
        r(
          "h3",
          { key: "name", className: "mt-1 text-lg font-semibold leading-snug text-foreground" },
          `${A.sourceTagName} → ${A.derivedTagName}`
        ),
        r(
          "p",
          { key: "edges", className: "mt-2 text-sm text-secondary" },
          `${A.edgeCount} materialized lineage edge${A.edgeCount === 1 ? "" : "s"}`
        )
      ]),
      (x == null ? void 0 : x.ruleId) === A.id ? r("div", { key: "offer", className: "space-y-2 rounded-md border border-accent/40 bg-accent/10 p-3" }, [
        r(
          "p",
          { key: "summary", className: "text-sm font-medium text-foreground" },
          `${x.createCount + x.linkCount} pending derivation${x.createCount + x.linkCount === 1 ? "" : "s"}`
        ),
        r(
          "p",
          { key: "details", className: "text-xs text-secondary" },
          `${x.createCount} new segments · ${x.linkCount} existing segments to link`
        ),
        r("div", { key: "actions", className: "flex gap-2" }, [
          r("button", {
            key: "materialize",
            type: "button",
            disabled: n,
            onClick: () => p(A, x),
            className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium text-foreground disabled:opacity-50"
          }, "Materialize now"),
          r("button", {
            key: "later",
            type: "button",
            disabled: n,
            onClick: () => le(null),
            className: o
          }, "Later")
        ])
      ]) : null,
      r("div", { key: "mappings", className: "space-y-2" }, [
        r("h4", { key: "title", className: "text-sm font-medium text-foreground" }, "Performer slot mappings"),
        A.slotMappings.length === 0 ? r("p", { key: "empty", className: "text-xs text-secondary" }, "No performer slots are copied.") : A.slotMappings.map((N, ue) => r("div", {
          key: `${N.sourceSlotDefinitionId}:${N.derivedSlotDefinitionId}`,
          className: "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-md border border-border bg-card p-2 text-xs"
        }, [
          G("source", N.sourceSlotLabel, N.sourceSlotMissing),
          r("span", { key: "arrow", className: "text-secondary" }, "→"),
          G("derived", N.derivedSlotLabel, N.derivedSlotMissing)
        ]))
      ]),
      r("dl", { key: "metadata", className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-border pt-3 text-xs" }, [
        r("dt", { key: "created-label", className: "text-secondary" }, "Created"),
        r(
          "dd",
          { key: "created", className: "text-right text-foreground" },
          A.createdAt ? new Date(A.createdAt).toLocaleDateString() : "Unknown"
        ),
        r("dt", { key: "updated-label", className: "text-secondary" }, "Updated"),
        r(
          "dd",
          { key: "updated", className: "text-right text-foreground" },
          A.updatedAt ? new Date(A.updatedAt).toLocaleDateString() : "Unknown"
        )
      ]),
      r("div", { key: "actions", className: "flex flex-wrap gap-2" }, [
        r("button", {
          key: "materialize",
          type: "button",
          disabled: n || d != null,
          onClick: () => p(A),
          className: o
        }, "Materialize pending"),
        r("button", {
          key: "edit",
          type: "button",
          disabled: n || d != null,
          onClick: () => u(A),
          className: "rounded-md border border-accent bg-accent/15 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
        }, "Edit rule"),
        r("button", {
          key: "delete",
          type: "button",
          disabled: n,
          onClick: () => a(A),
          className: `${o} text-red-300`
        }, "Delete")
      ])
    ]);
  }
  function S() {
    if (z.length === 0)
      return r("p", {
        className: "grid min-h-[26rem] place-items-center p-8 text-center text-sm text-secondary",
        role: "status"
      }, Y ? "No derivation relationships match your search." : "No derivation rules.");
    const O = F == null ? void 0 : F.tagId, w = /* @__PURE__ */ new Set();
    return F && (w.add(F.tagId), g.connections.forEach((N) => {
      (N.sourceTagId === F.tagId || N.derivedTagId === F.tagId) && (w.add(N.sourceTagId), w.add(N.derivedTagId));
    })), r("div", {
      className: "min-h-[26rem] overflow-auto",
      style: {
        backgroundImage: "radial-gradient(circle at center, var(--color-border) 1px, transparent 1px)",
        backgroundSize: "22px 22px",
        maxHeight: "42rem"
      }
    }, [
      r("div", { key: "direction", className: "sticky left-0 top-0 z-30 flex min-w-[42rem] items-center gap-3 border-b border-border bg-surface/95 px-4 py-2 text-xs font-medium text-secondary backdrop-blur" }, [
        r("span", { key: "specific" }, "Specific"),
        r("span", { key: "line", className: "h-px flex-1 bg-border" }),
        r("span", { key: "arrow", "aria-hidden": "true" }, "→"),
        r("span", { key: "general" }, "General")
      ]),
      r("div", {
        key: "canvas",
        className: "relative",
        style: { width: `${g.width}px`, height: `${g.height}px` },
        "aria-label": "Derivation rule graph"
      }, [
        ...g.groups.map((N) => r("div", {
          key: `group:${N.componentId}:${N.key}`,
          className: `absolute rounded-xl border ${L === N.key ? "border-accent/60 bg-accent/5" : "border-border bg-surface/75"}`,
          style: {
            left: `${N.x}px`,
            top: `${N.y}px`,
            width: `${N.width}px`,
            height: `${N.height}px`
          }
        }, r("div", {
          className: "absolute left-3 top-2 max-w-[16rem] truncate text-[11px] font-semibold uppercase tracking-wide text-secondary",
          title: N.name
        }, N.name))),
        r("svg", {
          key: "edges",
          className: "pointer-events-none absolute inset-0 overflow-visible",
          width: g.width,
          height: g.height,
          "aria-hidden": "true"
        }, [
          r("defs", { key: "defs" }, r("marker", {
            id: t,
            viewBox: "0 0 10 10",
            refX: "9",
            refY: "5",
            markerWidth: "7",
            markerHeight: "7",
            orient: "auto-start-reverse"
          }, r("path", { d: "M 0 0 L 10 5 L 0 10 z", fill: "context-stroke" }))),
          ...g.connections.map((N) => {
            const ue = O === N.sourceTagId || O === N.derivedTagId, Ie = F != null, te = ue ? "var(--color-accent)" : "var(--color-secondary)";
            return r("path", {
              key: `${N.id}:visible`,
              d: N.path,
              fill: "none",
              stroke: te,
              strokeWidth: ue ? 2.5 : 1.5,
              opacity: Ie && !ue ? 0.2 : 0.7,
              markerEnd: `url(#${t})`
            });
          })
        ]),
        ...g.nodes.map((N) => {
          const ue = !Y || N.name.toLocaleLowerCase().includes(Y), Ie = F != null, te = w.has(N.tagId), v = (F == null ? void 0 : F.tagId) === N.tagId;
          return r("button", {
            key: `node:${N.tagId}`,
            type: "button",
            onClick: () => ce({ type: "node", id: N.tagId }),
            className: `absolute z-20 overflow-hidden rounded-lg border px-3 py-2 text-left shadow-sm transition ${v ? "border-accent bg-accent/15 ring-2 ring-accent/25" : te ? "border-accent/70 bg-card" : "border-border bg-card hover:border-accent/60 hover:bg-muted/30"}`,
            style: {
              left: `${N.x}px`,
              top: `${N.y}px`,
              width: `${N.width}px`,
              height: `${N.height}px`,
              opacity: !ue || Ie && !te ? 0.62 : 1
            },
            title: `${N.name} — ${N.segmentGroupName}`,
            "aria-label": `${N.name}, ${N.incomingRuleCount} incoming and ${N.outgoingRuleCount} outgoing derivation rules`
          }, [
            r("span", { key: "name", className: "block truncate text-sm font-medium text-foreground" }, N.name),
            r("span", { key: "counts", className: "mt-1 flex items-center gap-2 text-[11px] text-secondary" }, [
              r("span", { key: "in" }, `${N.incomingRuleCount} in`),
              r("span", { key: "arrow", "aria-hidden": "true" }, "→"),
              r("span", { key: "out" }, `${N.outgoingRuleCount} out`)
            ])
          ]);
        }),
        ...g.connections.filter((N) => N.rules.length > 1).map((N) => {
          const ue = g.nodes.find((te) => te.tagId === N.sourceTagId), Ie = g.nodes.find((te) => te.tagId === N.derivedTagId);
          return r("div", {
            key: `bundle:${N.id}`,
            className: "pointer-events-none absolute z-20 rounded-full border border-amber-500/40 bg-surface px-2 py-0.5 text-[10px] font-medium text-amber-200 shadow",
            style: {
              left: `${(ue.x + ue.width + Ie.x) / 2 - 24}px`,
              top: `${(ue.y + ue.height / 2 + Ie.y + Ie.height / 2) / 2 - 10}px`
            },
            "aria-label": `${N.rules.length} rules connect ${N.rules[0].sourceTagName} to ${N.rules[0].derivedTagName}`
          }, `${N.rules.length} rules`);
        })
      ])
    ]);
  }
  function K() {
    if (z.length === 0)
      return r(
        "p",
        { className: "p-8 text-center text-sm text-secondary", role: "status" },
        Y ? "No derivation relationships match your search." : "No derivation rules."
      );
    const O = /* @__PURE__ */ new Map();
    ye.forEach((N) => {
      const ue = de(N);
      O.has(ue) || O.set(ue, []), O.get(ue).push(N);
    });
    const w = [
      ...h.segmentGroups.map((N) => N.key),
      "cross-group"
    ].filter((N) => O.has(N));
    return r("div", { className: "overflow-auto", style: { maxHeight: "42rem" } }, w.map((N) => {
      const ue = h.segmentGroups.find((v) => v.key === N), Ie = N === "cross-group" ? "Cross-group relationships" : (ue == null ? void 0 : ue.name) || "Ungrouped", te = O.get(N);
      return r("section", { key: N, "aria-label": Ie }, [
        r("div", { key: "heading", className: "sticky top-0 z-10 flex items-center justify-between border-y border-border bg-surface/95 px-3 py-2 backdrop-blur" }, [
          r("h4", { key: "title", className: "text-xs font-semibold uppercase tracking-wide text-secondary" }, Ie),
          r(
            "span",
            { key: "count", className: "text-xs text-secondary" },
            `${te.length} rule${te.length === 1 ? "" : "s"}`
          )
        ]),
        r("div", { key: "table", role: "table", "aria-label": `${Ie} derivation rules` }, [
          r("div", {
            key: "header",
            role: "row",
            className: "grid gap-3 border-b border-border px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-secondary",
            style: { gridTemplateColumns: "minmax(15rem, 1fr) 7rem 7rem" }
          }, [
            r("span", { key: "relationship", role: "columnheader" }, "Relationship"),
            r("span", { key: "mappings", role: "columnheader" }, "Slot mappings"),
            r("span", { key: "materialized", role: "columnheader", className: "text-right" }, "Materialized")
          ]),
          ...te.map((v) => r("button", {
            key: v.id,
            type: "button",
            role: "row",
            onClick: () => ce({ type: "rule", id: v.id }),
            className: `grid w-full gap-3 border-b border-border px-3 py-3 text-left text-sm hover:bg-muted/30 ${(A == null ? void 0 : A.id) === v.id ? "bg-accent/10" : ""}`,
            style: { gridTemplateColumns: "minmax(15rem, 1fr) 7rem 7rem" }
          }, [
            r(
              "span",
              { key: "relationship", role: "cell", className: "min-w-0 truncate font-medium text-foreground", title: `${v.sourceTagName} → ${v.derivedTagName}` },
              `${v.sourceTagName} → ${v.derivedTagName}`
            ),
            r("span", { key: "mappings", role: "cell", className: "text-secondary" }, [
              String(v.slotMappings.length),
              v.slotMappings.some(Xr) ? r("span", { key: "missing", className: "ml-1.5 text-amber-300", title: "Maps a deleted performer slot" }, "⚠") : null
            ]),
            r("span", { key: "materialized", role: "cell", className: "text-right text-secondary" }, String(v.edgeCount))
          ]))
        ])
      ]);
    }));
  }
  return r("section", {
    className: "overflow-hidden rounded-xl border border-border bg-surface",
    "aria-label": "Derived segment rules"
  }, [
    r("div", { key: "heading", className: "flex flex-wrap items-start justify-between gap-3 border-b border-border p-4" }, [
      r("div", { key: "copy" }, [
        r("h2", { key: "title", className: "text-xl font-semibold text-foreground" }, "Derivation rules"),
        r(
          "p",
          { key: "description", className: "mt-1 max-w-3xl text-sm text-secondary" },
          "Map how more specific segments are materialized as more general, derived segments."
        ),
        r(
          "p",
          { key: "summary", className: "mt-2 text-xs text-secondary" },
          `${k.length} rules · ${h.nodes.length} tags`
        )
      ]),
      r("button", {
        key: "add",
        type: "button",
        disabled: n || d != null,
        onClick: () => {
          P(f()), ce(null), E();
        },
        className: "rounded-md border border-accent bg-accent/15 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
      }, "Add rule")
    ]),
    T(),
    r("div", { key: "toolbar", className: "flex flex-wrap items-end gap-3 border-b border-border bg-card/40 p-3" }, [
      r("label", { key: "search", className: "min-w-[13rem] flex-1 space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Search"),
        r("input", {
          key: "input",
          type: "search",
          value: V,
          onChange: (O) => {
            ie(O.target.value), ce(null);
          },
          placeholder: "Find a tag or relationship…",
          "aria-label": "Search derivation rules",
          className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
        })
      ]),
      r("label", { key: "group", className: "min-w-[12rem] space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Segment group"),
        r("select", {
          key: "select",
          value: L,
          disabled: d != null,
          onChange: (O) => {
            ke(O.target.value), ce(null), P(null);
          },
          "aria-label": "Segment group",
          className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground disabled:opacity-50"
        }, [
          r("option", { key: "all", value: "all" }, "All Segment groups"),
          ...h.segmentGroups.map((O) => r("option", { key: O.key, value: O.key }, O.name))
        ])
      ]),
      xe === "list" ? r("label", { key: "sort", className: "min-w-[10rem] space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Sort"),
        r("select", {
          key: "select",
          value: b,
          onChange: (O) => X(O.target.value),
          className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
        }, [
          r("option", { key: "relationship", value: "relationship" }, "Relationship"),
          r("option", { key: "source", value: "source" }, "Source tag"),
          r("option", { key: "target", value: "target" }, "Derived tag"),
          r("option", { key: "materialized", value: "materialized" }, "Most materialized")
        ])
      ]) : null,
      r(
        "div",
        { key: "view", className: "ml-auto inline-flex rounded-md border border-border bg-surface p-0.5", "aria-label": "Derivation rule view" },
        [
          ["graph", "Graph"],
          ["list", "List"]
        ].map(([O, w]) => r("button", {
          key: O,
          type: "button",
          onClick: () => {
            je(O), O === "graph" && (_ == null ? void 0 : _.type) === "rule" && ce(null);
          },
          "aria-pressed": xe === O,
          className: `rounded px-3 py-1.5 text-sm font-medium ${xe === O ? "bg-accent/20 text-foreground" : "text-secondary hover:text-foreground"}`
        }, w))
      )
    ]),
    r("div", {
      key: "workspace-scroll",
      className: "overflow-x-auto"
    }, r("div", {
      key: "workspace",
      className: "grid",
      style: {
        gridTemplateColumns: "minmax(38rem, 1fr) 22rem",
        minWidth: "60rem"
      }
    }, [
      r(
        "div",
        { key: "visualization", className: "min-w-0 border-r border-border" },
        xe === "graph" ? S() : K()
      ),
      r("aside", {
        key: "details",
        className: "min-w-0 overflow-auto bg-surface",
        style: { maxHeight: "42rem" },
        "aria-label": "Rule details"
      }, [
        r("div", { key: "heading", className: "border-b border-border px-4 py-3 text-sm font-semibold text-foreground" }, "Rule details"),
        d ? W() : I()
      ])
    ])),
    r("div", { key: "footer", className: "flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3" }, [
      j ? r("p", { key: "message", role: "status", className: "text-sm text-secondary" }, j) : null
    ]),
    i ? r(ti, {
      key: `derivation-configure-tag:${i.tagId}`,
      tagId: i.tagId,
      tagName: i.tagName,
      onSaved: () => U(i),
      onClose: () => {
        const O = i.trigger;
        J(null), requestAnimationFrame(() => {
          O != null && O.isConnected && O.focus();
        });
      }
    }) : null
  ]);
}
function Tm({ segmentGroups: e = [], onSegmentGroupsChanged: t }) {
  const n = () => ({
    ruleId: null,
    sourceTagId: null,
    sourceTagName: "",
    derivedTagId: null,
    derivedTagName: "",
    slotMappings: []
  }), [o, i] = B([]), [a, s] = B(null), [l, d] = B([]), [c, u] = B([]), [m, f] = B(!1), [h, g] = B(!1), [b, x] = B(!1), [C, p] = B(""), [j, Y] = B(""), [V, U] = B("graph"), [$, E] = B("all"), [k, y] = B(null), [M, L] = B("relationship"), [F, A] = B(null), [_, J] = B(null), P = me(null), X = me(null), le = Ja().replace(/:/g, "");
  function ie() {
    requestAnimationFrame(() => {
      var v;
      return (v = P.current) == null ? void 0 : v.scrollIntoView({ block: "nearest" });
    });
  }
  async function ke(v) {
    const D = await re("/derivation-rules", v ? { signal: v } : void 0);
    i(D || []);
  }
  he(() => {
    const v = new AbortController();
    return ke(v.signal).catch((D) => {
      D.name !== "AbortError" && p(D.message || "Unable to load derived segment rules.");
    }), () => v.abort();
  }, []), he(() => {
    const v = new AbortController();
    return a != null && a.sourceTagId ? (f(!0), re(`/slot-definitions/${a.sourceTagId}`, { signal: v.signal }).then((D) => d(D.definitions || [])).catch((D) => {
      D.name !== "AbortError" && d([]);
    }).finally(() => {
      v.signal.aborted || f(!1);
    })) : (d([]), f(!1)), a != null && a.derivedTagId ? (g(!0), re(`/slot-definitions/${a.derivedTagId}`, { signal: v.signal }).then((D) => u(D.definitions || [])).catch((D) => {
      D.name !== "AbortError" && u([]);
    }).finally(() => {
      v.signal.aborted || g(!1);
    })) : (u([]), g(!1)), () => v.abort();
  }, [a == null ? void 0 : a.sourceTagId, a == null ? void 0 : a.derivedTagId]), he(() => {
    if (!(a != null && a.sourceTagId) || !(a != null && a.derivedTagId) || Ns(a) || m || h)
      return;
    const v = `${a.sourceTagId}:${a.derivedTagId}`;
    X.current !== v && (X.current = v, s((D) => !D || Number(D.sourceTagId) !== Number(a.sourceTagId) || Number(D.derivedTagId) !== Number(a.derivedTagId) ? D : Ec(D, l, c)));
  }, [
    a == null ? void 0 : a.saved,
    a == null ? void 0 : a.sourceTagId,
    a == null ? void 0 : a.derivedTagId,
    l,
    c,
    m,
    h
  ]);
  function ce(v, D = !1) {
    D || y({ type: "rule", id: v.id }), X.current = null, d([]), u([]), f(!0), g(!0);
    const ne = v.slotMappings.filter((se) => !Xr(se)).map((se) => ({
      sourceSlotDefinitionId: se.sourceSlotDefinitionId,
      derivedSlotDefinitionId: se.derivedSlotDefinitionId
    }));
    s({
      ruleId: v.id,
      sourceTagId: v.sourceTagId,
      sourceTagName: v.sourceTagName,
      derivedTagId: v.derivedTagId,
      derivedTagName: v.derivedTagName,
      slotMappings: ne,
      missingSlotMappingCount: v.slotMappings.length - ne.length,
      saved: { sourceTagId: v.sourceTagId, derivedTagId: v.derivedTagId, slotMappings: ne }
    }), p(""), ie();
  }
  function je(v, D, ne = "") {
    X.current = null, v === "source" ? (d([]), f(D != null)) : (u([]), g(D != null)), s((se) => Im(se, v, D, ne));
  }
  async function ye(v) {
    X.current = null;
    const D = [ke(), t == null ? void 0 : t()];
    return v.draftKind === "source" ? (f(!0), D.push(re(`/slot-definitions/${v.tagId}`).then((ne) => d(ne.definitions || [])).finally(() => f(!1)))) : v.draftKind === "derived" && (g(!0), D.push(re(`/slot-definitions/${v.tagId}`).then((ne) => u(ne.definitions || [])).finally(() => g(!1)))), Promise.all(D);
  }
  function ae(v, D, ne) {
    s((se) => ({
      ...se,
      slotMappings: se.slotMappings.map((Q, Le) => Le === v ? { ...Q, [D]: ne } : Q)
    }));
  }
  async function ee() {
    if (!(a != null && a.sourceTagId) || !(a != null && a.derivedTagId)) return;
    const v = ca(a, o);
    if (v) {
      p(v.message);
      return;
    }
    if (a.slotMappings.some((D) => !D.sourceSlotDefinitionId || !D.derivedSlotDefinitionId)) {
      p("Complete or remove every performer slot mapping before saving.");
      return;
    }
    x(!0), p(a.ruleId == null ? "Saving derived segment rule…" : "Previewing materializations that must be removed…");
    try {
      let D = null;
      if (a.ruleId != null) {
        const se = await re(
          `/derivation-rules/${a.ruleId}/deletion/preview`,
          { method: "POST" }
        );
        if (!window.confirm(
          `Saving this rule removes its existing materializations.

Deleted segments: ${se.deletedSegmentCount}
Removed lineage edges: ${se.removedEdgeCount}
Shared derived segments retained: ${se.retainedSharedSegmentCount}

Continue saving?`
        )) return;
        D = se.fingerprint;
      }
      p("Saving derived segment rule…");
      const ne = await re("/derivation-rules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ruleId: a.ruleId,
          sourceTagId: a.sourceTagId,
          derivedTagId: a.derivedTagId,
          slotMappings: a.slotMappings,
          cleanupFingerprint: D
        })
      });
      if (await ke(), y(V === "graph" ? { type: "node", id: Number(ne.sourceTagId) } : { type: "rule", id: ne.id }), s(null), a.ruleId == null)
        try {
          const se = await re(
            `/derivation-rules/${ne.id}/materialization/preview`,
            { method: "POST" }
          );
          A(
            se.createCount + se.linkCount > 0 ? se : null
          ), p(se.createCount + se.linkCount > 0 ? "Rule saved. Its pending derivations can be materialized now or later." : "Derived segment rule saved; every applicable derivation is already materialized.");
        } catch {
          A(null), p("Rule saved. Pending derivations can be materialized from the rule later.");
        }
      else
        A(null), p("Derived segment rule saved. Previous materializations were removed.");
    } catch (D) {
      p(D.message || "Unable to save derived segment rule.");
    } finally {
      x(!1);
    }
  }
  async function pe() {
    x(!0), p("Removing mappings to deleted performer slots…");
    try {
      const v = await re("/derivation-rules/missing-slot-mappings/remove", { method: "POST" });
      await ke();
      const D = Number(v == null ? void 0 : v.repairedRuleCount) || 0;
      p(D === 0 ? "No derivation rule maps a deleted performer slot." : `Removed mappings to deleted performer slots from ${D} derivation rule${D === 1 ? "" : "s"}.`);
    } catch (v) {
      p(v.message || "Unable to remove mappings to deleted performer slots.");
    } finally {
      x(!1);
    }
  }
  async function Se(v) {
    x(!0), p("Previewing rule deletion…");
    try {
      const D = await re(
        `/derivation-rules/${v.id}/deletion/preview`,
        { method: "POST" }
      );
      if (!window.confirm(
        `Delete ${v.sourceTagName} → ${v.derivedTagName}?

Deleted segments: ${D.deletedSegmentCount}
Removed lineage edges: ${D.removedEdgeCount}
Shared derived segments retained: ${D.retainedSharedSegmentCount}

This cannot be undone.`
      )) return;
      const ne = `derivation-rule-delete:${v.id}:${D.fingerprint}`;
      await re(`/derivation-rules/${v.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(ne),
          fingerprint: D.fingerprint
        })
      }), Qe(ne), await ke(), (a == null ? void 0 : a.ruleId) === v.id && s(null), (k == null ? void 0 : k.type) === "rule" && k.id === v.id && y(null), (F == null ? void 0 : F.ruleId) === v.id && A(null), p(`Rule deleted with ${D.deletedSegmentCount} exclusively derived segment${D.deletedSegmentCount === 1 ? "" : "s"}.`);
    } catch (D) {
      p(D.message || "Unable to delete derived segment rule.");
    } finally {
      x(!1);
    }
  }
  async function xe(v, D = null) {
    const ne = D || await re(
      `/derivation-rules/${v.id}/materialization/preview`,
      { method: "POST" }
    );
    if (ne.createCount + ne.linkCount === 0)
      return { createdCount: 0, linkedCount: 0 };
    const se = `derivation-rule-materialize:${v.id}:${ne.fingerprint}`, Q = await re(`/derivation-rules/${v.id}/materialize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        operationId: Ye(se),
        fingerprint: ne.fingerprint
      })
    });
    return Qe(se), Q;
  }
  async function z(v, D = null) {
    x(!0), p("Finding pending derivations…");
    try {
      const ne = await xe(v, D);
      if (A(null), await ke(), ne.createdCount + ne.linkedCount === 0) {
        p("Every applicable derivation is already materialized.");
        return;
      }
      p(
        `${ne.createdCount} derived segment${ne.createdCount === 1 ? "" : "s"} created and ${ne.linkedCount} existing segment${ne.linkedCount === 1 ? "" : "s"} linked.`
      );
    } catch (ne) {
      p(ne.message || "Unable to materialize pending derivations.");
    } finally {
      x(!1);
    }
  }
  async function ge(v, D) {
    if (D.length === 0) return;
    x(!0), p(`Finding pending derivations from ${v.name}…`);
    let ne = 0, se = 0;
    try {
      for (const Q of D) {
        const Le = await xe(Q);
        ne += Le.createdCount, se += Le.linkedCount;
      }
      A(null), await ke(), p(ne + se === 0 ? `Every outgoing derivation from ${v.name} is already materialized.` : `${ne} derived segment${ne === 1 ? "" : "s"} created and ${se} existing segment${se === 1 ? "" : "s"} linked from ${v.name}.`);
    } catch (Q) {
      await ke().catch(() => {
      }), p(Q.message || `Unable to materialize derivations from ${v.name}.`);
    } finally {
      x(!1);
    }
  }
  const de = ca(a, o), W = We(() => Cm(o), [o]), G = We(
    () => xm(o, e),
    [o, e]
  ), T = j.trim().toLocaleLowerCase(), S = G.components.filter((v) => $ === "all" || v.segmentGroupKeys.includes($)).filter((v) => !T || v.nodes.some((D) => D.name.toLocaleLowerCase().includes(T))), K = S.flatMap((v) => v.rules), O = new Set(
    S.flatMap((v) => v.nodes.map((D) => D.tagId))
  ), w = We(
    () => wm(S),
    [S]
  ), N = V === "list" ? Nm(
    k,
    K,
    T.length > 0
  ) : null, ue = (k == null ? void 0 : k.type) === "node" && G.nodes.find((v) => v.tagId === k.id && O.has(v.tagId)) || null, Ie = [...K].sort((v, D) => M === "source" ? Nt(v.sourceTagName, D.sourceTagName) || Nt(v.derivedTagName, D.derivedTagName) : M === "target" ? Nt(v.derivedTagName, D.derivedTagName) || Nt(v.sourceTagName, D.sourceTagName) : M === "materialized" ? (Number(D.edgeCount) || 0) - (Number(v.edgeCount) || 0) || Nt(v.sourceTagName, D.sourceTagName) : Nt(
    `${v.sourceTagName} ${v.derivedTagName}`,
    `${D.sourceTagName} ${D.derivedTagName}`
  ));
  return r($m, {
    arrowMarkerId: le,
    busy: b,
    buttonClass: "rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted/40 disabled:opacity-50",
    configuringTag: _,
    deleteRule: Se,
    derivedSlots: c,
    derivedSlotsLoading: h,
    draft: a,
    draftIssue: de,
    editRule: ce,
    editorRef: P,
    emptyDraft: n,
    graph: G,
    layout: w,
    listSort: M,
    materializationOffer: F,
    materializeOutgoingRules: ge,
    materializeRule: z,
    message: C,
    normalizedQuery: T,
    query: j,
    refreshConfiguredTag: ye,
    removeMissingSlotMappings: pe,
    revealEditor: ie,
    rules: o,
    rulesWithMissingSlots: W,
    save: ee,
    segmentGroupKey: $,
    selectedNode: ue,
    selectedRule: N,
    selection: k,
    setConfiguringTag: J,
    setDraft: s,
    setListSort: L,
    setMaterializationOffer: A,
    setQuery: Y,
    setSegmentGroupKey: E,
    setSelection: y,
    setView: U,
    sortedVisibleRules: Ie,
    sourceSlots: l,
    sourceSlotsLoading: m,
    updateMapping: ae,
    updateTag: je,
    view: V,
    visibleComponents: S,
    visibleRules: K
  });
}
function Rm() {
  const [e, t] = B(Pa), n = [
    ["smallSeekTime", "Small seek (seconds)", 0.1, 60, 0.5],
    ["mediumSeekTime", "Medium seek (seconds)", 0.1, 120, 0.5],
    ["longSeekTime", "Long seek (seconds)", 1, 300, 1],
    ["smallFrameStep", "Small frame step (frames)", 1, 30, 1],
    ["mediumFrameStep", "Medium frame step (frames)", 1, 120, 1],
    ["longFrameStep", "Long frame step (frames)", 1, 300, 1]
  ];
  function o(a, s) {
    t((l) => zi({ ...l, [a]: s }));
  }
  function i() {
    t(zi(_o));
  }
  return r("section", { className: "space-y-3 rounded-lg border border-border bg-surface p-4", "aria-labelledby": "segment-studio-playback-shortcuts-title" }, [
    r("div", { key: "heading", className: "flex flex-wrap items-start justify-between gap-3" }, [
      r("div", { key: "copy" }, [
        r("h2", { key: "title", id: "segment-studio-playback-shortcuts-title", className: "font-semibold text-foreground" }, "Playback shortcuts"),
        r("p", { key: "description", className: "mt-1 text-xs text-secondary" }, "Configure seek intervals and frame-step sizes used by the keyboard-first editor. These settings are stored in this browser.")
      ]),
      r("button", { key: "reset", type: "button", onClick: i, className: "rounded-md border border-border bg-card px-3 py-2 text-xs font-medium hover:bg-muted/40" }, "Reset defaults")
    ]),
    r("div", { key: "fields", className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3" }, n.map(([a, s, l, d, c]) => r("label", { key: a, className: "space-y-1 text-xs text-secondary" }, [
      r("span", { key: "label" }, s),
      r("input", {
        key: "input",
        type: "number",
        min: l,
        max: d,
        step: c,
        value: e[a],
        onChange: (u) => o(a, u.target.value),
        className: "w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
      })
    ])))
  ]);
}
function Em({ active: e, segmentGroups: t, onSegmentGroupsChanged: n }) {
  const [o, i] = B([]), [a, s] = B(!1), [l, d] = B(!1), [c, u] = B(""), [m, f] = B(""), [h, g] = B("all"), [b, x] = B(() => /* @__PURE__ */ new Set()), [C, p] = B(null);
  he(() => {
    if (!e || a) return;
    const A = new AbortController();
    return d(!0), u(""), re("/slot-definitions", { signal: A.signal }).then((_) => {
      i(_ || []), s(!0);
    }).catch((_) => {
      _.name !== "AbortError" && u(_.message || "Unable to load performer slot definitions.");
    }).finally(() => {
      A.signal.aborted || d(!1);
    }), () => A.abort();
  }, [e, a]);
  async function j() {
    d(!0), u("");
    try {
      const A = await re("/slot-definitions");
      i(A || []), s(!0);
    } catch (A) {
      u(A.message || "Unable to load performer slot definitions.");
    } finally {
      d(!1);
    }
  }
  async function Y() {
    const [A] = await Promise.all([
      re("/slot-definitions"),
      n == null ? void 0 : n()
    ]);
    i(A || []), s(!0), u("");
  }
  function V() {
    const A = C == null ? void 0 : C.trigger;
    p(null), requestAnimationFrame(() => {
      A != null && A.isConnected && A.focus({ preventScroll: !0 });
    });
  }
  function U(A) {
    x((_) => {
      const J = new Set(_);
      return J.has(A) ? J.delete(A) : J.add(A), J;
    });
  }
  const $ = We(
    () => vm(t, o),
    [t, o]
  ), E = We(
    () => Sm($, m, h),
    [$, m, h]
  ), k = $.flatMap((A) => A.tags), y = k.filter((A) => A.definitions.length > 0).length, M = k.length - y, L = [
    ["all", "All"],
    ["with", "With slots"],
    ["without", "Without slots"]
  ], F = "rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-secondary hover:border-accent/60 hover:text-foreground";
  return r("section", {
    className: "space-y-4",
    "aria-label": "Performer slot overview"
  }, [
    r("div", { key: "heading", className: "rounded-lg border border-border bg-surface p-4" }, [
      r("h2", { key: "title", className: "text-lg font-semibold text-foreground" }, "Performer slots"),
      r(
        "p",
        { key: "description", className: "mt-1 max-w-3xl text-sm text-secondary" },
        "Review performer roles for every Segment tag without opening tags one at a time."
      ),
      a ? r(
        "p",
        { key: "summary", className: "mt-2 text-xs text-secondary" },
        `${k.length} tags · ${y} with slots · ${M} without slots`
      ) : null
    ]),
    r("div", { key: "toolbar", className: "flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-3" }, [
      r("label", { key: "search", className: "min-w-[16rem] flex-1 space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Search"),
        r("input", {
          key: "input",
          type: "search",
          value: m,
          onChange: (A) => f(A.target.value),
          "aria-label": "Search tags and performer slots",
          placeholder: "Search tags or slot labels…",
          className: "w-full rounded-md border border-border bg-card px-3 py-2 text-sm text-foreground"
        })
      ]),
      r("div", { key: "coverage", className: "space-y-1" }, [
        r("span", { key: "label", className: "block text-xs text-secondary" }, "Coverage"),
        r(
          "div",
          { key: "choices", role: "group", "aria-label": "Performer slot coverage", className: "inline-flex rounded-md border border-border bg-card p-0.5" },
          L.map(([A, _]) => r("button", {
            key: A,
            type: "button",
            onClick: () => g(A),
            "aria-pressed": h === A,
            className: `rounded px-3 py-1.5 text-xs font-medium ${h === A ? "bg-accent/20 text-foreground" : "text-secondary hover:text-foreground"}`
          }, _))
        )
      ]),
      r("div", { key: "group-actions", className: "ml-auto flex items-center gap-2" }, [
        r("button", {
          key: "expand",
          type: "button",
          onClick: () => x(/* @__PURE__ */ new Set()),
          className: F
        }, "Expand all"),
        r("button", {
          key: "collapse",
          type: "button",
          onClick: () => x(new Set($.map((A) => A.overviewKey))),
          className: F
        }, "Collapse all")
      ])
    ]),
    l && !a ? r(
      "p",
      { key: "loading", role: "status", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" },
      "Loading performer slots…"
    ) : null,
    c ? r("div", { key: "error", role: "alert", className: "flex flex-wrap items-center gap-3 rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive" }, [
      r("span", { key: "message", className: "min-w-0 flex-1" }, c),
      r("button", {
        key: "retry",
        type: "button",
        disabled: l,
        onClick: j,
        className: "rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
      }, "Retry")
    ]) : null,
    a && E.length === 0 ? r(
      "p",
      { key: "empty", role: "status", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" },
      "No tags match the current search and coverage filter."
    ) : null,
    a ? r("div", { key: "groups", className: "space-y-3" }, E.map((A) => {
      const _ = b.has(A.overviewKey), J = A.tags.filter((P) => P.definitions.length > 0).length;
      return r("article", {
        key: A.overviewKey,
        className: "overflow-hidden rounded-lg border border-border bg-surface"
      }, [
        r("button", {
          key: "header",
          type: "button",
          onClick: () => U(A.overviewKey),
          "aria-expanded": !_,
          className: "flex w-full items-center gap-3 border-b border-border bg-card/40 px-4 py-3 text-left hover:bg-muted/30"
        }, [
          r("span", { key: "indicator", "aria-hidden": "true", className: "w-4 shrink-0 text-secondary" }, _ ? "▸" : "▾"),
          r("span", { key: "name", className: "min-w-0 flex-1 font-semibold text-foreground" }, A.name),
          r(
            "span",
            { key: "count", className: "shrink-0 text-xs text-secondary" },
            `${A.tags.length} tag${A.tags.length === 1 ? "" : "s"} · ${J} with slots`
          )
        ]),
        _ ? null : r(
          "ul",
          { key: "tags", className: "divide-y divide-border" },
          A.tags.map((P) => r("li", {
            key: P.tagId,
            className: "flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-start"
          }, [
            r("div", {
              key: "tag",
              className: "min-w-0",
              style: { width: "14rem", flexShrink: 0 }
            }, [
              r("span", { key: "name", className: "block truncate text-sm font-medium text-foreground", title: P.tagName }, P.tagName),
              P.allowSamePerformerInMultipleSlots ? r(
                "span",
                { key: "duplicates", className: "mt-1 inline-flex rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] text-accent" },
                "Allow same performer"
              ) : null
            ]),
            P.definitions.length === 0 ? r("span", {
              key: "empty",
              className: "text-sm text-secondary",
              style: { width: "100%", maxWidth: "32rem", flexShrink: 1 }
            }, "No performer slots") : r("ul", {
              key: "slots",
              "aria-label": `Performer slots for ${P.tagName}`,
              className: "grid min-w-0 gap-2",
              style: { width: "100%", maxWidth: "32rem", flexShrink: 1 }
            }, P.definitions.map((X) => r("li", {
              key: X.id,
              className: "flex w-full flex-wrap items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
            }, [
              r("span", { key: "label", className: "font-medium text-foreground" }, Ot(X)),
              ...(X.genderHints || []).map((le) => r("span", {
                key: le,
                className: "rounded-full bg-muted/50 px-1.5 py-0.5 text-[10px] text-secondary"
              }, to(le)))
            ]))),
            r("button", {
              key: "edit",
              type: "button",
              onClick: (X) => p({
                tagId: P.tagId,
                tagName: P.tagName,
                trigger: X.currentTarget
              }),
              "aria-label": `Edit performer slots for ${P.tagName}`,
              className: `${F} self-start`,
              style: { marginLeft: "auto", flexShrink: 0 }
            }, "Edit")
          ]))
        )
      ]);
    })) : null,
    C ? r(ti, {
      key: `performer-slots-configure:${C.tagId}`,
      tagId: C.tagId,
      tagName: C.tagName,
      onSaved: Y,
      onClose: V
    }) : null
  ]);
}
function Am({ onNavigate: e, profile: t, onProfileChange: n }) {
  const [o, i] = B("general"), [a, s] = B([]), [l, d] = B(!1), [c, u] = B(""), [m, f] = B(Ta), [h, g] = B(null), [b, x] = B(!1), C = Id(t), p = C.map(([$]) => $);
  he(() => {
    p.includes(o) || i(p[0] || "general");
  }, [t.effectiveMode]);
  async function j($) {
    const E = await re("/segment-groups", $ ? { signal: $ } : void 0);
    s(E || []);
  }
  he(() => {
    const $ = new AbortController();
    return j($.signal).catch((E) => {
      E.name !== "AbortError" && u(E.message || "Unable to load tag groups.");
    }), () => $.abort();
  }, []), he(() => {
    const $ = new AbortController();
    return ds($.signal).then((E) => g(E.playOnSelect)).catch((E) => {
      E.name !== "AbortError" && u(E.message || "Unable to load playback settings.");
    }), () => $.abort();
  }, []);
  async function Y($) {
    const E = h;
    g($), x(!0), u("");
    try {
      g((await nu({ playOnSelect: $ })).playOnSelect);
    } catch (k) {
      g(E), u(k.message || "Unable to save playback settings.");
    } finally {
      x(!1);
    }
  }
  async function V($) {
    if ($ !== t.requestedMode) {
      d(!0), u("");
      try {
        const E = await re(
          `/preferences/transition?mode=${encodeURIComponent($)}`
        );
        let k = !1, y = null, M = null, L = null, F = !1;
        if (t.requestedMode === "basic" && $ === "full") {
          if (!window.confirm(Td(
            E.recyclingBinCount,
            E.protectedRecyclingBinCount
          )))
            return;
          F = !0, E.recyclingBinCount > 0 && (k = !0, L = E.recyclingBinFingerprint, y = `mode-switch-empty-bin:${L}`, M = Ye(y));
        }
        let A = !1;
        if (t.requestedMode === "full" && $ === "basic") {
          if (!window.confirm($d(
            E.extensionOwnedSegmentCount
          )))
            return;
          A = !0;
        }
        const _ = await re("/preferences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: $,
            confirmHiddenExtensionOwnedSegments: A,
            confirmBasicHistoryCleanup: F,
            emptyRecyclingBin: k,
            operationId: M,
            expectedRecyclingBinFingerprint: L
          })
        });
        y && Qe(y), n == null || n(La(_)), u("Workflow mode saved.");
      } catch (E) {
        u(E.message || "Unable to save workflow mode.");
      } finally {
        d(!1);
      }
    }
  }
  const U = { page: "segment-studio" };
  return r("div", {
    className: "mx-auto w-full max-w-none space-y-5 px-0 py-4 sm:py-6"
  }, [
    r("a", { key: "back", href: "/segment-studio", onClick: ($) => hs($, e, U), className: "inline-flex text-sm font-medium text-accent hover:underline" }, "← Go back"),
    r("header", { key: "header", className: "space-y-2" }, [
      r("h1", { key: "title", className: "text-2xl font-semibold text-foreground" }, "Segment Studio settings"),
      r(
        "p",
        { key: "description", className: "max-w-3xl text-sm text-secondary" },
        t.effectiveMode === "full" ? "Configure the Segment Studio workflow, shortcuts, performer roles, and derivation behavior." : "Configure the Segment Studio workflow and shortcuts."
      )
    ]),
    r(
      "nav",
      { key: "settings-tabs", "aria-label": "Settings sections", className: "flex gap-1 overflow-x-auto border-b border-border" },
      C.map(([$, E]) => r("button", {
        key: $,
        type: "button",
        onClick: () => i($),
        "aria-current": o === $ ? "page" : void 0,
        className: `shrink-0 border-b-2 px-4 py-2 text-sm font-semibold ${o === $ ? "border-accent text-foreground" : "border-transparent text-secondary hover:text-foreground"}`
      }, E))
    ),
    r(
      "div",
      { key: "playback-shortcuts-panel", hidden: o !== "shortcuts" },
      r(Rm)
    ),
    r("section", { key: "shortcut-bindings-panel", hidden: o !== "shortcuts", className: "space-y-2 rounded-lg border border-border bg-surface p-4" }, [
      r("h2", { key: "title", className: "font-semibold text-foreground" }, "Keyboard bindings"),
      r(
        "p",
        { key: "description", className: "text-sm text-secondary" },
        "Segment Studio bindings now use Cove's keyboard shortcut settings and conflict handling."
      ),
      r(
        "a",
        { key: "link", href: "/settings/my/keyboard-shortcuts", className: "inline-flex text-sm font-medium text-accent hover:underline" },
        "Configure Segment Studio shortcuts in Cove settings →"
      )
    ]),
    r("section", { key: "mode", hidden: o !== "general", className: "space-y-3 rounded-lg border border-border bg-surface p-4" }, [
      r("h2", { key: "title", className: "text-lg font-semibold text-foreground" }, "Workflow mode"),
      r(Ku, {
        key: "selector",
        mode: t.legacyCompatibilityRequired ? t.effectiveMode : t.requestedMode,
        onModeChange: V,
        disabled: l || t.legacyCompatibilityRequired
      }),
      r("div", { key: "mode-guide", className: "grid gap-3 md:grid-cols-2" }, [
        r("article", { key: "basic", className: "rounded-md border border-border bg-card p-3" }, [
          r("h3", { key: "title", className: "text-sm font-semibold text-foreground" }, "Basic"),
          r(
            "p",
            { key: "description", className: "mt-1 text-xs leading-5 text-secondary" },
            "Create and edit ordinary Cove segments directly. No Segment Studio registration or review decision is required. Undo and the recycling bin provide reversible cleanup. Eligible AI examples can be collected into a protected bin entry."
          )
        ]),
        r("article", { key: "full", className: "rounded-md border border-border bg-card p-3" }, [
          r("h3", { key: "title", className: "text-sm font-semibold text-foreground" }, "Full"),
          r(
            "p",
            { key: "description", className: "mt-1 text-xs leading-5 text-secondary" },
            "Adds Segment Studio-owned drafts, review, performer slots, derivation, and shot boundaries while keeping ordinary Cove segments and shared AI feedback available."
          )
        ])
      ]),
      r(
        "p",
        { key: "boundary", className: "text-xs leading-5 text-secondary" },
        "AI feedback is available in both modes for segments with registered AI provenance. Collection preserves provenance, and downloads contain an AI Feedback ZIP for manual submission. Live segments are preserved when modes change. Collected examples also remain protected and manageable; only unprotected Basic bin entries are removed when confirmed. Switching to Full clears Basic undo history. Switching to Basic hides extension-owned segments and expanded metadata. Materialized derivations remain Segment Studio-owned and appear only in Full."
      )
    ]),
    r("section", { key: "confirmations", hidden: o !== "general", className: "space-y-3 rounded-lg border border-border bg-surface p-4" }, [
      r("h2", { key: "title", className: "text-lg font-semibold text-foreground" }, "Confirmations"),
      r("label", { key: "merge", className: "flex items-start gap-3" }, [
        r("input", {
          key: "input",
          type: "checkbox",
          checked: m,
          onChange: ($) => {
            const E = $.target.checked;
            Ra(E), f(E);
          },
          className: "mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
        }),
        r("span", { key: "copy", className: "space-y-0.5" }, [
          r("span", { key: "label", className: "block text-sm font-medium text-foreground" }, "Confirm segment merges"),
          r(
            "span",
            { key: "description", className: "block text-xs text-secondary" },
            "Show the merge summary before permanently replacing selected segments."
          )
        ])
      ])
    ]),
    r("section", { key: "playback", hidden: o !== "general", className: "space-y-3 rounded-lg border border-border bg-surface p-4" }, [
      r("h2", { key: "title", className: "text-lg font-semibold text-foreground" }, "Playback"),
      r("label", { key: "play-on-select", className: "flex items-start gap-3" }, [
        r("input", {
          key: "input",
          type: "checkbox",
          checked: h === !0,
          disabled: h == null || b,
          onChange: ($) => Y($.target.checked),
          className: "mt-0.5 h-4 w-4 accent-[var(--color-accent)]"
        }),
        r("span", { key: "copy", className: "space-y-0.5" }, [
          r("span", { key: "label", className: "block text-sm font-medium text-foreground" }, "Play a segment when I select it"),
          r(
            "span",
            { key: "description", className: "block text-xs text-secondary" },
            "In the editor, clicking a segment, or moving to it with the selection keys (the arrow keys by default), plays it from its start and stops at its end. Selecting several segments, or a segment relative to the playhead, leaves playback alone. This setting follows your user account."
          )
        ])
      ])
    ]),
    p.includes("derivation") ? r(
      "div",
      { key: "derivation-rules-panel", hidden: o !== "derivation" },
      r(Tm, {
        segmentGroups: a,
        onSegmentGroupsChanged: () => j()
      })
    ) : null,
    p.includes("performer-slots") ? r(
      "div",
      { key: "performer-slots-panel", hidden: o !== "performer-slots" },
      r(Em, {
        active: o === "performer-slots",
        segmentGroups: a,
        onSegmentGroupsChanged: () => j()
      })
    ) : null,
    c ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, c) : null
  ]);
}
function Mm({ item: e, selected: t, busy: n, onSelect: o, onRestore: i, onPurge: a }) {
  var h;
  const s = [...e.slots || []].sort((g, b) => g.sortOrder - b.sortOrder || String(g.slotDefinitionId).localeCompare(String(b.slotDefinitionId))), l = [...new Map(s.map((g) => [
    g.performerId,
    { id: g.performerId, name: g.performerName }
  ])).values()], d = s.map((g) => ({
    slotDefinitionId: g.slotDefinitionId,
    label: Ot(g),
    performer: { id: g.performerId, name: g.performerName }
  })), c = ((h = e.activity) == null ? void 0 : h.name) || "Tag segment", u = e.endSec == null ? `${Ri(e.startSec)} → end` : Ri(e.startSec, e.endSec), m = `${Ge(e.startSec)} to ${e.endSec == null ? "end of video" : Ge(e.endSec)}`, f = e.reviewState === "rejected" && !e.published;
  return r("article", {
    "data-result-item": "true",
    className: `entity-card video-card group relative flex h-full flex-col overflow-hidden rounded border bg-card transition-all ${t ? "border-accent ring-2 ring-accent" : "border-border hover:border-accent/60"}`
  }, [
    r("button", {
      key: "select",
      type: "button",
      onClick: o,
      "data-segment-key": e.key,
      "aria-pressed": t,
      "aria-label": `Play ${c}, ${e.reviewState}, ${m}`,
      className: "absolute inset-0 z-[1] rounded focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent"
    }),
    r("div", { key: "media", className: "card-media relative aspect-video w-full overflow-hidden bg-surface/70" }, [
      r(Sl, {
        key: "preview",
        hostId: e.videoId,
        updatedAt: e.videoUpdatedAt || void 0,
        startSec: e.startSec,
        endSec: e.endSec ?? void 0,
        title: c,
        className: "h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
      }),
      r("div", { key: "time", className: "absolute bottom-2 right-2 rounded bg-black/70 px-1.5 py-0.5 text-xs font-medium text-white/85" }, u)
    ]),
    r("div", { key: "body", className: "card-body flex min-h-0 flex-1 flex-col gap-1.5 border-t border-border/50 px-2.5 pt-2 pb-2" }, [
      r("div", { key: "segment", className: "flex min-w-0 items-center gap-1.5" }, [
        r(Nn, { key: "state", state: e.reviewState, includeLabel: !1 }),
        r("span", { key: "activity", className: "line-clamp-1 min-w-0 flex-1 text-[13px] font-semibold leading-[18px] text-foreground", title: c }, c),
        r("a", {
          key: "edit",
          href: Ua(e),
          title: "Edit in Segment Studio",
          "aria-label": `Edit ${c}, ${m}, in Segment Studio`,
          className: "relative z-10 -my-1.5 -mr-1.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded text-secondary hover:bg-muted/40 hover:text-accent focus:outline-none focus:ring-2 focus:ring-accent"
        }, r(ur, { name: "pencil", className: "h-4 w-4" }))
      ]),
      r("a", {
        key: "video",
        href: zd(e),
        title: e.videoTitle,
        "aria-label": `Open video ${e.videoTitle} at ${Ge(e.startSec)}`,
        className: "relative z-10 block w-fit max-w-full truncate text-xs text-secondary hover:text-accent hover:underline"
      }, e.videoTitle),
      l.length ? r("div", { key: "performers", className: "flex min-w-0" }, r(no, {
        performers: l,
        performerAssignments: d,
        interactive: !1
      })) : null
    ]),
    // Only rejected drafts need actions of their own, and those name what they do.
    f ? r("div", { key: "footer", className: "relative z-10 flex items-center justify-end gap-3 border-t border-border px-2.5 py-1.5" }, [
      r("button", { key: "restore", type: "button", disabled: n, onClick: () => i(e), className: "text-xs font-semibold text-accent hover:underline disabled:opacity-50" }, "Restore"),
      r("button", { key: "purge", type: "button", disabled: n, onClick: () => a(e), className: "text-xs font-semibold text-red-400 hover:underline disabled:opacity-50" }, "Delete permanently")
    ]) : null
  ]);
}
function Dm({ item: e, index: t, count: n, onPrevious: o, onNext: i, onClose: a, onNavigate: s }) {
  if (!e) return null;
  const l = e.videoFile;
  return r("section", { "aria-label": "Selected segment player", className: "sticky top-2 z-20 mx-auto w-full max-w-2xl space-y-3 rounded-lg border border-border bg-surface p-3 shadow-lg" }, [
    l ? r("div", { key: "player", className: "aspect-video overflow-hidden rounded-md bg-black" }, r(fa, {
      streamUrl: `/api/stream/video/${e.videoId}`,
      posterUrl: `/api/stream/video/${e.videoId}/screenshot?seconds=${encodeURIComponent(e.startSec)}&v=${encodeURIComponent(e.videoUpdatedAt || "")}`,
      format: l.format,
      audioCodec: l.audioCodec,
      duration: l.duration,
      videoId: e.videoId,
      clip: { start: e.startSec, end: Hd(e), loop: !1 },
      autostart: !0,
      trackingEnabled: !1
    })) : r("p", { key: "missing", className: "p-6 text-center text-sm text-secondary" }, "This segment has no playable file."),
    r("div", { key: "controls", className: "flex flex-wrap items-center gap-2" }, [
      r("button", { key: "previous", type: "button", disabled: t <= 0, onClick: o, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Previous"),
      r("span", { key: "position", className: "text-xs text-secondary" }, `${t + 1} of ${n}`),
      r("button", { key: "next", type: "button", disabled: t < 0 || t >= n - 1, onClick: i, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Next"),
      r("button", { key: "close", type: "button", onClick: a, "aria-label": "Close segment preview", className: "ml-auto rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted/40" }, "Close preview"),
      r("a", { key: "edit", href: Ua(e), className: "text-sm font-semibold text-accent hover:underline" }, "Edit segment")
    ])
  ]);
}
function ua({ onNavigate: e, profile: t }) {
  const n = We(() => {
    const ee = ya("ext:com.midnightrider.segment-studio:segments");
    return ee ? {
      ...mr,
      defaultFilter: { ...mr.defaultFilter, ...ee.findFilter || {} },
      defaultObjectFilter: ee.objectFilter || {}
    } : mr;
  }, []), o = ba(n), { objectFilter: i, setFilter: a, setObjectFilter: s } = o, l = ja(o.filter), [d, c] = B(null), [u, m] = B(""), [f, h] = B(0), [g, b] = B({ items: [], totalCount: 0, performerSlotsAvailable: !0 }), [x, C] = B(null), [p, j] = B(null), [Y, V] = B(0), [U, $] = B(""), [E, k] = B(!0), [y, M] = B(""), L = me(0), F = me({ key: null, total: 0 }), A = Dd(i, d), _ = A.slots !== void 0, J = Fd(l, A), P = g.performerSlotsAvailable !== !1, X = We(
    () => P ? [...Hi, Ed(d, i, rc)] : Hi,
    [d, i, P]
  ), le = JSON.stringify(J);
  he(() => {
    const ee = new AbortController();
    return m(""), re("/browse/roles", { signal: ee.signal }).then(c).catch((pe) => {
      pe.name !== "AbortError" && (pe.status === 403 ? (c([]), b((Se) => ({ ...Se, performerSlotsAvailable: !1 }))) : m(pe.message || "Unable to load performer slot roles."));
    }), () => ee.abort();
  }, [f]), he(() => {
    A !== i && !_ && s(A);
  }, [A, i, _]), he(() => {
    if (_) return;
    const ee = ++L.current, pe = new AbortController();
    k(!0), M("");
    const Se = `${Y}:${Bd(J)}`, xe = _d(F.current, Se, J);
    return re("/browse/segments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(xe ? { ...J, skipCount: xe } : J), signal: pe.signal }).then((z) => {
      if (ee !== L.current) return;
      const ge = Kd(F.current, Se, z);
      if (F.current = ge.counted, ge.recount) {
        L.current++, V((de) => de + 1);
        return;
      }
      b({ ...z, totalCount: ge.total });
    }).catch((z) => {
      if (!(ee !== L.current || z.name === "AbortError")) {
        if (z.status === 400 && z.message.includes("unrestricted performer read access")) {
          b((ge) => ({ ...ge, performerSlotsAvailable: !1 })), s(Ud(A)), $("Performer slot filters were cleared because performer details are unavailable.");
          return;
        }
        M(z.message);
      }
    }).finally(() => {
      ee === L.current && k(!1);
    }), () => {
      L.current++, pe.abort();
    };
  }, [le, Y, _]);
  const ie = g.items.findIndex((ee) => ee.key === x), ke = g.items[ie] || null;
  function ce(ee) {
    s(ee), a({ ...l, page: 1 });
  }
  function je() {
    const ee = document.querySelector(`[data-segment-key="${x}"]`);
    C(null), requestAnimationFrame(() => ee == null ? void 0 : ee.focus());
  }
  async function ye(ee) {
    var xe;
    if (!window.confirm("Restore this rejected segment to Cove? It will receive a new native ID.")) return;
    j(ee.key), $("");
    const pe = `browse-restore:${ee.itemId}:${ee.revision}`, Se = Ye(pe);
    try {
      const z = (ge = !1) => re(`/bin/${ee.itemId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Se,
          expectedRevision: ee.revision,
          discardMissingImage: ge
        })
      });
      try {
        await z(Ho(pe));
      } catch (ge) {
        if (((xe = ge.payload) == null ? void 0 : xe.code) !== "missing-image" || !window.confirm(`${ge.message}

Continue and discard the missing image reference?`))
          throw ge;
        qo(pe), await z(!0);
      }
      Qe(pe), x === ee.key && C(null), $("Segment restored to Cove."), V((ge) => ge + 1);
    } catch (z) {
      $(z.message || "Unable to restore the segment."), z.status === 409 && V((ge) => ge + 1);
    } finally {
      j(null);
    }
  }
  async function ae(ee) {
    j(ee.key), $("");
    try {
      const pe = await re(`/items/${ee.itemId}/delete/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedRevision: ee.revision })
      });
      if (!Qa(pe, $) || !uc(pe))
        return;
      const Se = `browse-dependency-delete:${ee.itemId}:${pe.fingerprint}`;
      await re(`/items/${ee.itemId}/delete/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(Se),
          fingerprint: pe.fingerprint
        })
      }), Qe(Se), x === ee.key && C(null), $(`${pe.deletedSegmentCount} segment${pe.deletedSegmentCount === 1 ? "" : "s"} permanently deleted.`), V((xe) => xe + 1);
    } catch (pe) {
      $(pe.message || "Unable to permanently delete the segment."), pe.status === 409 && V((Se) => Se + 1);
    } finally {
      j(null);
    }
  }
  return r("div", { className: "w-full space-y-5" }, [
    r(ei, {
      key: "tabs",
      active: "segments",
      onNavigate: e,
      profile: t
    }),
    r(ha, {
      key: "list",
      title: "Segments",
      pageKey: "segment-studio-segments",
      savedFilterScope: "ext:com.midnightrider.segment-studio:segments",
      cardSizeEntityType: "video",
      maxPageSize: 100,
      filter: l,
      onFilterChange: a,
      totalCount: g.totalCount,
      isLoading: E,
      error: y ? new Error(y) : null,
      onRetry: () => V((ee) => ee + 1),
      sortOptions: Rd,
      displayMode: "grid",
      availableDisplayModes: ["grid"],
      criteriaDefinitions: X,
      objectFilter: A,
      supportsFilterExpressions: !0,
      onObjectFilterChange: ce,
      searchPlaceholder: "Search segments..."
    }, [
      r(Dm, { key: "player", item: ke, index: ie, count: g.items.length, onPrevious: () => {
        var ee;
        return C((ee = g.items[ie - 1]) == null ? void 0 : ee.key);
      }, onNext: () => {
        var ee;
        return C((ee = g.items[ie + 1]) == null ? void 0 : ee.key);
      }, onClose: je, onNavigate: e }),
      u ? r("div", { key: "roles-error", role: "alert", className: "flex flex-wrap items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, [
        r("span", { key: "text" }, `Performer slot roles could not be loaded: ${u}`),
        r("button", { key: "retry", type: "button", onClick: () => h((ee) => ee + 1), className: "font-semibold text-accent hover:underline" }, "Retry")
      ]) : null,
      U ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, U) : null,
      !E && g.items.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "No segments match these filters.") : null,
      E ? null : r("section", { key: "cards", "aria-label": "Browse results", className: "grid gap-3", style: { gridTemplateColumns: "repeat(auto-fill, minmax(var(--card-min-width, 275px), 1fr))" } }, g.items.map((ee) => r(Mm, {
        key: ee.key,
        item: ee,
        selected: ee.key === x,
        busy: p === ee.key,
        onSelect: () => C(ee.key),
        onRestore: ye,
        onPurge: ae
      })))
    ])
  ]);
}
function Om({ onNavigate: e, profile: t }) {
  const [n, o] = B([]), [i, a] = B(""), [s, l] = B(0), [d, c] = B(!0), [u, m] = B(null), [f, h] = B(""), g = me(null);
  async function b(p) {
    const j = await re("/bin", p ? { signal: p } : void 0);
    return o(j.items || []), a(j.fingerprint || ""), l(Number(j.totalCount) || 0), j;
  }
  he(() => {
    const p = new AbortController();
    return c(!0), b(p.signal).catch((j) => {
      j.name !== "AbortError" && h(j.message);
    }).finally(() => {
      p.signal.aborted || c(!1);
    }), () => p.abort();
  }, []), pa(Bo, [{
    id: "system.emptyBin",
    surface: "local",
    action: () => {
      var p;
      return (p = g.current) == null ? void 0 : p.call(g);
    }
  }]);
  async function x(p) {
    var V;
    if (!window.confirm("Restore this segment to Cove? It will receive a new native ID. Relationships owned outside Segment Studio that referenced the old native ID will not be restored.")) return;
    m(p.itemId), h("");
    const j = `restore:${p.itemId}:${p.revision}`, Y = Ye(j);
    try {
      const U = ($ = !1) => re(`/bin/${p.itemId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: Y, expectedRevision: p.revision, discardMissingImage: $ })
      });
      try {
        await U(Ho(j));
      } catch ($) {
        if (((V = $.payload) == null ? void 0 : V.code) !== "missing-image" || !window.confirm(`${$.message}

Continue and discard the missing image reference?`)) throw $;
        qo(j), await U(!0);
      }
      Qe(j), await b(), fr(), h("Segment restored with a new native ID.");
    } catch (U) {
      h(U.message || "Unable to restore the segment."), U.status === 409 && await b();
    } finally {
      m(null);
    }
  }
  async function C() {
    if (u == null)
      try {
        const p = await Za({
          items: n,
          fingerprint: i,
          totalCount: s
        }, () => {
          m(-1), h("");
        });
        if (p.status !== "emptied") return;
        await b(), fr(), h(`${p.segmentCount} segment${p.segmentCount === 1 ? "" : "s"} from ${p.sceneCount} scene${p.sceneCount === 1 ? "" : "s"} permanently deleted.`);
      } catch (p) {
        h(p.message || "Unable to empty the recycling bin."), p.status === 409 && await b();
      } finally {
        m(null);
      }
  }
  return g.current = C, r("div", { className: "mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6" }, [
    r(ei, {
      key: "tabs",
      active: "bin",
      onNavigate: e,
      showBin: !0,
      profile: t
    }),
    r("header", { key: "header", className: "flex flex-wrap items-start justify-between gap-3" }, [
      r("div", { key: "copy", className: "space-y-2" }, [
        r("h1", { key: "title", className: "text-2xl font-semibold" }, "Recycling bin"),
        r("p", { key: "description", className: "max-w-3xl text-sm text-secondary" }, "Segments moved here from Basic mode can be restored individually. Restoring recreates the native content with a new native ID; external relationships to the old ID are not restored.")
      ]),
      r("button", {
        key: "empty",
        type: "button",
        disabled: d || u != null || s === 0,
        onClick: C,
        className: "rounded-md border border-red-500/50 px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-500/10 disabled:opacity-50"
      }, u === -1 ? "Emptying…" : `Empty recycling bin${s ? ` (${s})` : ""}`)
    ]),
    f ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, f) : null,
    d ? r("p", { key: "loading", role: "status", className: "text-sm text-secondary" }, "Loading recycled segments…") : null,
    !d && n.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "The recycling bin is empty.") : null,
    ...n.map((p) => r("article", { key: p.itemId, className: "flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4" }, [
      r("div", { key: "copy", className: "min-w-0 flex-1" }, [
        r("h2", { key: "title", className: "truncate font-semibold" }, `${p.tagName || "Tag segment"} · ${p.videoTitle || `Video ${p.videoId}`}`),
        r("p", { key: "time", className: "font-mono text-xs text-secondary" }, p.endSec == null ? Ge(p.startSec) : `${Ge(p.startSec)} – ${Ge(p.endSec)}`),
        r("p", { key: "source", className: "mt-1 text-xs text-secondary" }, `Source ${p.sourceKey || "unknown"}`)
      ]),
      r("a", { key: "video", href: `/video/${p.videoId}`, className: "text-sm font-medium text-accent hover:underline" }, "Open video"),
      r("button", { key: "restore", type: "button", disabled: u != null, onClick: () => x(p), className: "rounded-md border border-accent bg-accent/20 px-3 py-2 text-sm font-medium disabled:opacity-50" }, "Restore")
    ]))
  ]);
}
const ma = "ext:com.midnightrider.segment-studio:videos";
async function Pm(e, t, n, o) {
  const i = await lc("/api/videos/find", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Pu(e, t, { fullMode: n })),
    signal: o
  }), a = Array.isArray(i == null ? void 0 : i.items) ? i.items : [], s = a.length > 0 ? await re("/videos/segment-counts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoIds: a.map((d) => d.id) }),
    signal: o
  }) : { items: [] }, l = new Map(((s == null ? void 0 : s.items) ?? []).map((d) => [d.videoId, d]));
  return { items: a.map((d) => ju(d, l.get(d.id))), totalCount: (i == null ? void 0 : i.totalCount) ?? 0 };
}
function wo({
  onNavigate: e,
  compatibilityMode: t = !1,
  mode: n = "editor",
  profile: o
}) {
  const i = t || n === "review", a = We(() => {
    var le;
    const P = ya(ma), X = (le = P == null ? void 0 : P.uiOptions) == null ? void 0 : le.displayMode;
    return P ? {
      ...Wt,
      defaultFilter: Lo({ ...Wt.defaultFilter, ...P.findFilter || {} }),
      defaultObjectFilter: Po(P.objectFilter || {}, { fullMode: i }),
      defaultDisplayMode: Wt.allowedDisplayModes.includes(X) ? X : Wt.defaultDisplayMode
    } : Wt;
  }, []), { filter: s, objectFilter: l, displayMode: d, setFilter: c, setObjectFilter: u, setDisplayMode: m } = ba(a), [f, h] = B({ items: [], totalCount: 0 }), [g, b] = B(!0), [x, C] = B(""), [p, j] = B(0), [Y, V] = B(/* @__PURE__ */ new Set()), U = me(0), $ = me(null), E = JSON.stringify(s), k = JSON.stringify(l);
  he(() => {
    const P = Po(l, { fullMode: i });
    P !== l && u(P);
    const X = Lo(s);
    X !== s && c(X);
  }, [E, k, i]), he(() => {
    $.current = null, V(/* @__PURE__ */ new Set());
  }, [E, k]), he(() => {
    const P = ++U.current, X = new AbortController();
    return b(!0), C(""), Pm(s, l, i, X.signal).then((le) => {
      P === U.current && h(le);
    }).catch((le) => {
      P === U.current && le.name !== "AbortError" && C(le.message || "Unable to discover videos.");
    }).finally(() => {
      P === U.current && b(!1);
    }), () => {
      U.current++, X.abort();
    };
  }, [E, k, i, p]);
  function y(P) {
    c({ ...P, page: P.page || 1 });
  }
  function M(P) {
    u(P), c({ ...s, page: 1 });
  }
  function L(P, X = !1) {
    V((le) => Fu(
      le,
      f.items.map((ie) => ie.videoId),
      P,
      $.current,
      X
    )), $.current = P;
  }
  function F() {
    $.current = null, V(new Set(f.items.map((P) => P.videoId)));
  }
  function A() {
    $.current = null, V(/* @__PURE__ */ new Set());
  }
  function _() {
    $.current = null, V((P) => new Set(f.items.map((X) => X.videoId).filter((X) => !P.has(X))));
  }
  const J = We(() => Lu(xl), []);
  return r("div", { className: "w-full space-y-5" }, [
    r(ei, {
      key: "tabs",
      active: "videos",
      onNavigate: e,
      showBin: !t && n === "editor",
      profile: o
    }),
    r(ha, {
      key: "list",
      title: "Videos",
      pageKey: "segment-studio-videos",
      filterMode: "videos",
      savedFilterScope: ma,
      cardSizeEntityType: "video",
      maxPageSize: 1e3,
      filter: s,
      onFilterChange: y,
      totalCount: f.totalCount,
      isLoading: g,
      error: x ? new Error(x) : null,
      onRetry: () => j((P) => P + 1),
      sortOptions: kl,
      displayMode: d,
      onDisplayModeChange: m,
      availableDisplayModes: ["grid", "list"],
      criteriaDefinitions: J,
      objectFilter: l,
      supportsFilterExpressions: !0,
      onObjectFilterChange: M,
      searchPlaceholder: "Search Segment Studio videos...",
      selectedIds: vn ? Y : void 0,
      onSelectAll: vn ? F : void 0,
      onSelectNone: vn ? A : void 0,
      onInvertSelection: vn ? _ : void 0,
      // The host renders whatever extensions contribute for a video selection, so
      // Run AI here is the same action, and the same dialog, as the native videos
      // page, in Basic and Full mode alike. Selection serves only this bar, so it
      // is offered only on hosts that render it. Only the contributed actions are
      // rendered: Segment Studio's own ownership and lineage rules govern
      // deletion, so the native bulk mutations that would bypass them stay out of
      // this bar.
      selectionActions: vn && Y.size > 0 ? r(Va, { entityType: "video", selectedIds: Y }) : null
    }, [
      !g && f.items.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "No videos match these filters.") : null,
      !g && d === "grid" ? r("section", { key: "grid", className: "grid gap-3", style: { gridTemplateColumns: "repeat(auto-fill, minmax(var(--card-min-width, 275px), 1fr))" } }, f.items.map((P) => r(Gu, { key: P.videoId, item: P, onNavigate: e, showReviewStates: i, selected: Y.has(P.videoId), selectionActive: Y.size > 0, onSelect: vn ? L : null }))) : null,
      !g && d === "list" ? r("section", { key: "rows", className: "space-y-3" }, f.items.map((P) => r(Bu, { key: P.videoId, item: P, onNavigate: e, showReviewStates: i, selected: Y.has(P.videoId), selectionActive: Y.size > 0, onSelect: vn ? L : null }))) : null
    ])
  ]);
}
function ga({
  videoId: e,
  onNavigate: t,
  compatibilityMode: n = !1,
  profile: o
}) {
  const [i, a] = B(null), [s, l] = B(!0), [d, c] = B(""), u = me(0), m = me(0), f = me(e), h = me(0), g = me([]), b = hu();
  f.current = e;
  const [x] = B(() => Kl({
    beginRequest: () => ({ requestId: ++m.current, videoId: f.current, updateSequence: h.current }),
    fetchDetail: (E) => re(C(E.videoId)),
    isCurrent: (E) => Lr(E.requestId, m.current, E.videoId, f.current),
    isSameVideo: (E) => E.videoId === f.current
  })), C = (E) => `/videos/${E}/editor`;
  async function p(E, k, y) {
    const M = await re(C(k), y ? { signal: y.signal } : void 0);
    return Lr(E, y ? u.current : m.current, k, f.current) ? (a(M), !0) : !1;
  }
  he(() => {
    const E = ++u.current, k = e, y = new AbortController();
    return a(null), l(!0), c(""), p(E, k, y).catch((M) => {
      Lr(E, u.current, k, f.current) && M.name !== "AbortError" && c(M.message || "Unable to load the editor.");
    }).finally(() => {
      Lr(E, u.current, k, f.current) && l(!1);
    }), () => {
      u.current++, m.current++, y.abort();
    };
  }, [e]);
  function j(E, k) {
    if (typeof E == "function") {
      const y = ++h.current;
      g.current = [...g.current.slice(-199), { sequence: y, videoId: k, update: E }];
    } else
      h.current += 1, g.current = [];
    a((y) => (y == null ? void 0 : y.video.id) !== k ? y : typeof E == "function" ? E(y) : E);
  }
  function Y(E, k) {
    return g.current.filter((y) => y.sequence > k.updateSequence && y.videoId === k.videoId).reduce((y, M) => M.update(y), E);
  }
  function V() {
    return x({
      prepare: Y,
      onLoaded: (E) => {
        a(E), c("A newer canonical segment was loaded. Your stale change was not applied.");
      },
      onError: (E) => c(E.message || "Unable to reload the latest segment.")
    });
  }
  function U() {
    return x({
      prepare: Y,
      onLoaded: (E) => {
        a(E), c("");
      },
      onError: (E) => c(E.message || "Unable to reload performer slots.")
    });
  }
  function $() {
    return x({
      prepare: Y,
      onLoaded: (E) => {
        a(E), c("");
      },
      onError: (E) => c(E.message || "Unable to load the new AI review results.")
    });
  }
  return r("div", {
    className: `mx-auto flex w-full flex-col gap-2 ${b ? "lg:overflow-hidden" : "p-3 sm:p-4"}`,
    style: b ? {
      height: "calc(100dvh - 3.25rem)",
      margin: "-1rem -1.5rem -1.25rem",
      width: "calc(100% + 3rem)"
    } : void 0
  }, [
    d ? r("div", { key: "error", className: "rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300" }, d) : null,
    s ? r("div", {
      key: "loading",
      role: "status",
      className: "flex min-h-[50vh] w-full items-center justify-center"
    }, [
      r(Il, { key: "indicator", "aria-hidden": !0, className: "h-6 w-6 animate-spin text-muted" }),
      r("span", { key: "label", className: "sr-only" }, "Loading editor…")
    ]) : null,
    i ? r(hm, {
      key: i.video.id,
      detail: i,
      onDetailChange: j,
      onConflict: V,
      onReload: U,
      onAnalysisCompleted: $,
      onSlotsChanged: U,
      splitLayout: b,
      profile: o,
      initialSegmentId: qi() ? -qi() : qd(),
      compatibilityMode: n,
      onNavigate: t
    }) : null
  ]);
}
function Lm(e, t, n) {
  return t === "settings" || e === "settings" || t == null && e == null && n.replace(/\/+$/, "") === "/segment-studio/settings";
}
function jm(e, t, n) {
  return t === "segments" || e === "segments" || t === "review" || e === "review" || t == null && e == null && ["/segment-studio/segments", "/segment-studio/review"].includes(n.replace(/\/+$/, ""));
}
function Fm(e, t, n) {
  return t === "bin" || e === "bin" || t == null && e == null && n.replace(/\/+$/, "") === "/segment-studio/bin";
}
function Gm({
  id: e,
  slug: t,
  onNavigate: n,
  profile: o,
  onProfileChange: i
}) {
  const a = o.legacyCompatibilityRequired, s = wd(o), l = Lm(e, t, window.location.pathname), d = jm(e, t, window.location.pathname), c = Fm(e, t, window.location.pathname), u = l ? "settings" : d ? "segments" : c ? "bin" : "videos";
  if (Cd(u, o) === "videos" && u !== "videos")
    return window.history.replaceState({}, "", "/segment-studio"), r(wo, {
      onNavigate: n,
      compatibilityMode: a,
      mode: s,
      profile: o
    });
  if (l) return r(Am, {
    onNavigate: n,
    profile: o,
    onProfileChange: i
  });
  if (a) {
    if (d) return r(ua, { onNavigate: n, profile: o });
    const h = Number(e);
    return Number.isInteger(h) && h > 0 ? r(ga, {
      videoId: h,
      onNavigate: n,
      compatibilityMode: !0,
      profile: o
    }) : r(wo, {
      onNavigate: n,
      compatibilityMode: !0,
      mode: s,
      profile: o
    });
  }
  if (c) return r(Om, { onNavigate: n, profile: o });
  const f = Number(e);
  return d ? r(ua, { onNavigate: n, profile: o }) : Number.isInteger(f) && f > 0 ? r(ga, {
    videoId: f,
    onNavigate: n,
    compatibilityMode: s === "review",
    profile: o
  }) : r(wo, {
    onNavigate: n,
    mode: s,
    profile: o
  });
}
function Bm({ id: e, slug: t, onNavigate: n }) {
  const [o, i] = B(null), [a, s] = B("");
  return he(() => {
    const l = new AbortController();
    return re("/preferences", { signal: l.signal }).then((d) => i(La(d))).catch((d) => {
      d.name !== "AbortError" && s(d.message);
    }), () => l.abort();
  }, []), a ? r("p", { className: "m-6 rounded-md border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300" }, a) : o == null ? r("p", { role: "status", className: "m-6 text-sm text-secondary" }, "Loading Segment Studio…") : r(Gm, {
    id: e,
    slug: t,
    onNavigate: n,
    profile: o,
    onProfileChange: i
  });
}
function _m(e) {
  const t = Array.isArray(e == null ? void 0 : e.selectedIds) ? e.selectedIds : e == null ? void 0 : e.entityIds;
  if (!Array.isArray(t) || t.length !== 1) return null;
  const n = Number(t[0]);
  return Number.isInteger(n) && n > 0 ? `/segment-studio/${n}` : null;
}
function Km(e, t) {
  const n = _m(t);
  return n ? (window.location.assign(n), { cancelled: !0 }) : (window.alert("Segment Studio can only open one video at a time."), { cancelled: !0 });
}
const fg = {
  components: { SegmentStudioPage: Bm },
  actionHandlers: { openSegmentStudio: Km }
};
export {
  mm as ANALYSIS_RUN_CHECK_INTERVAL_MS,
  jd as BROWSE_MAX_PER_PAGE,
  Rd as BROWSE_SORT_OPTIONS,
  jn as CLEARED_SEGMENT_SELECTION_ID,
  tu as DEFAULT_PLAYBACK_PREFERENCES,
  Qc as PLAY_ON_SELECT_ARRIVAL_UPDATES,
  Yc as PLAY_ON_SELECT_KEYBOARD_DELAY_MS,
  oa as PLAY_ON_SELECT_TIME_TOLERANCE_SEC,
  ia as PLAY_ON_SELECT_TRIGGERS,
  nn as SEGMENT_STUDIO_CAPABILITIES,
  Bo as SEGMENT_STUDIO_EXTENSION_ID,
  Sr as SEGMENT_STUDIO_SHORTCUTS,
  Gd as UNCOUNTED_BROWSE_TOTAL,
  ql as activeEditorFilterCount,
  vc as activeSwimlaneLabelStyle,
  uu as addPendingChange,
  Ec as applyDerivationRuleSlotSuggestions,
  mn as applyFeedbackEditorDelta,
  Zo as applyPendingChanges,
  Zi as applySegmentMergeDelta,
  su as areSegmentsBusy,
  Gr as availableDerivationRuleSlots,
  pc as basicSegmentTimelineStyle,
  Hd as browseClipEnd,
  Bd as browseCountKey,
  Ua as browseEditorHref,
  Kd as browsePageTotal,
  _d as browseSkipsCount,
  zd as browseVideoHref,
  Fd as buildBrowseRequest,
  xm as buildDerivationRuleGraph,
  Pu as buildDiscoveryFindRequest,
  Al as buildMinuteTimelineTicks,
  vm as buildPerformerSlotOverview,
  Qd as buildSegmentQuickSearchEntries,
  Pc as buildSegmentRailRows,
  Lc as buildTimelineRows,
  Vm as buildTimelineTicks,
  Pl as calculateCenteredTimelineScroll,
  Io as calculateEditorPanelMaximum,
  Ml as calculateMinuteLabelStride,
  Jm as calculateMinuteTimelineWidth,
  Fl as calculateSwimlaneTitleMaximum,
  Ll as calculateTimelinePlayheadPosition,
  Ko as calculateTimelineRatioBounds,
  Bl as calculateTimelineRatioFromPointer,
  Ym as calculateVerticalRevealOffset,
  Sn as clampEditorPanelWidth,
  _r as clampSwimlaneTitleWidth,
  $a as clampTimelineRatio,
  Uo as clampTimelineRatioForHeight,
  Wr as clampTimelineZoom,
  Tu as compactProvenanceSummary,
  fu as confirmPendingChange,
  Kl as createEditorReloader,
  eu as createPlayOnSelectController,
  md as createQueuedReviewRequest,
  lu as createSaveQueue,
  fm as createSegmentAnalysisRequestScope,
  fg as default,
  Cm as derivationRulesWithMissingSlots,
  fs as discardPendingChange,
  Lu as discoveryCriteria,
  cc as downloadFileNameFromContentDisposition,
  Wl as dualRangeValueFromPointer,
  Ki as duplicateIdentityFromResponse,
  pd as duplicateOperationKey,
  Ea as editorVisibilityIncludingSegment,
  Gc as expandedSwimlanes,
  $d as extensionOwnedSegmentsModeSwitchPrompt,
  zc as feedbackFrameTimestamps,
  qc as feedbackResultMatchesAction,
  Hc as feedbackSelectionPlan,
  Hl as filterDerivedSegments,
  ho as filterEditorSegments,
  Sm as filterPerformerSlotOverview,
  Yd as filterSegmentQuickSearch,
  tg as filterSegmentStudioShortcuts,
  Kc as findAdjacentSegmentGroupKey,
  xd as findAdjacentShot,
  cd as findEditorShortcut,
  Ca as findInitialSegmentSelection,
  El as findNearestSegmentInCurrentSwimlane,
  Ur as findNextUnprocessed,
  Sd as findPublishedSelectionIdentity,
  ut as findSegmentByStableIdentity,
  _l as findSegmentFromPlayhead,
  Rl as findSegmentNearPlayhead,
  _c as findSwimlaneRangeSelection,
  Mo as findSwimlaneSelection,
  Vd as findUniquePerformerSlotAssignment,
  qr as findUnreviewedSelection,
  Ic as focusDialogDefaultButton,
  to as formatGenderHint,
  kd as frameStepSeconds,
  za as generatePerformerSlotAssignmentRecommendations,
  Yu as groupApprovedDraftsForPublishing,
  Jd as groupAutoAssignCandidates,
  Wc as groupIncorrectExamplesByTag,
  tm as groupMaterializationOutputs,
  kn as groupSegmentsIntoSwimlanes,
  jc as groupSelectedSwimlanes,
  Qo as groupSwimlanesBySegmentGroup,
  Dt as handleModalKey,
  os as hasGroupedSwimlanes,
  Kn as hasSegmentStudioCapability,
  ms as heldTagChangeFor,
  vd as heldTagReady,
  ta as hideCollectedFeedbackSegments,
  Qi as historyActionsForTarget,
  Fr as incorrectExampleHistoryState,
  rs as indexPerformerSlotsBySegment,
  og as initialReviewFilter,
  ru as insertSegmentProjection,
  Lr as isCurrentEditorRequest,
  xc as isEditableTarget,
  Fn as isEditorHeldByOtherWork,
  ag as isEditorShortcutOwner,
  iu as isKindRunning,
  Xr as isMissingSlotMapping,
  Zr as isPublishableApprovedDraft,
  gg as isSaveQueueBusy,
  Ns as isSavedDerivationRulePair,
  Oo as isSegmentCreationPending,
  Fm as isSegmentStudioBinRoute,
  jm as isSegmentStudioSegmentsRoute,
  Lm as isSegmentStudioSettingsRoute,
  zr as isTemporarySegment,
  km as layoutDerivationRuleComponent,
  wm as layoutDerivationRuleComponents,
  ou as mergeSegmentsProjection,
  Dd as migrateLegacyBrowseFilter,
  ja as migrateLegacyBrowseSort,
  Po as migrateLegacyDiscoveryFilter,
  Lo as migrateLegacyDiscoverySort,
  Tc as multiSelectionActionHint,
  fn as normalizeCollapsedSegmentGroups,
  Qr as normalizeDiscoveryIds,
  Ft as normalizeEditorSegmentFilters,
  un as normalizeGender,
  Do as normalizePlaybackPreferences,
  Ui as normalizeReviewFilter,
  Wo as normalizeSegmentGroupColor,
  La as normalizeSegmentStudioFeatureProfile,
  ng as normalizeSegmentStudioMode,
  Ro as normalizeSegmentStudioPublicMode,
  Gl as parseEditorLayout,
  Ul as parseHideDerivedSegmentsPreference,
  zl as parseMergeConfirmationPreference,
  Oa as parsePlaybackShortcutConfig,
  ld as parseShortcutBindingOverrides,
  Bn as patchPerformerSlotProjection,
  dg as patchSegmentProjection,
  pu as pendingChangesReducer,
  mu as pendingInsertedSegments,
  rd as percentageSeekTime,
  Wd as performInitialSegmentSeek,
  pt as performerOptionId,
  Vr as performerSlotHistoryState,
  Ot as performerSlotLabel,
  Ac as performerSlotPresentation,
  lg as performerSlotStatus,
  Yo as performerSlotStatusFromSegmentSlots,
  ns as performerSlotsForSegment,
  Zc as playOnSelectProgress,
  Xc as playOnSelectStart,
  zt as provenanceSourceLabel,
  ys as prunePendingChanges,
  hd as queueCreatedSegmentTagChoice,
  Ha as rankPerformerOptions,
  Uc as reconcileSegmentGroupKey,
  ed as reconcileSelectedSegmentIds,
  _u as recyclingBinActionText,
  mc as recyclingBinDeletionPrompt,
  Xa as recyclingBinDeletionSummary,
  Td as recyclingBinModeSwitchPrompt,
  rg as removeQueuedReviewsForSegments,
  cg as removeSegmentsProjection,
  qi as requestedOwnedItemId,
  qd as requestedSegmentId,
  Jl as resolveEditorSegmentSelection,
  gd as resolveQueuedReviewRequest,
  yd as resolveSegmentCreationAction,
  Cd as resolveSegmentStudioRoute,
  dd as resolveSegmentStudioShortcuts,
  cs as resolveSegmentTarget,
  Nm as resolveSelectedDerivationRule,
  Fi as resolveSelectedSegments,
  im as restoreDisabledToolbarActionFocus,
  bm as restorePublishApprovedFocus,
  ug as restoreSegmentFieldsProjection,
  mg as restoreSegmentsProjection,
  Im as retagDerivationRuleDraft,
  gu as retargetPendingChanges,
  ls as revealCollapsedSegmentGroup,
  Un as sameSegmentIdentity,
  us as savingSegmentIdFrom,
  es as segmentBadgeStyle,
  hc as segmentGroupEdgeColor,
  eo as segmentGroupHeaderBackground,
  Kt as segmentGroupKeyForSegment,
  Jo as segmentHistoryIdentity,
  jr as segmentHistoryState,
  ft as segmentIdentity,
  gc as segmentRailItemStyle,
  ig as segmentStateStyle,
  _m as segmentStudioActionTarget,
  wd as segmentStudioLegacyMode,
  fc as segmentTimelineStyle,
  jt as segmentsHistoryState,
  td as selectAllVideoSegmentIds,
  Od as selectedBrowseStates,
  as as selectedSwimlaneMerge,
  Kr as selectionReferenceForSegment,
  hs as setBackLinkNavigation,
  ps as settlePendingChange,
  Cc as sharedPerformerSlotShape,
  $c as sharedTagPerformerSlotShape,
  _n as shortcutAvailableInMode,
  ud as shortcutBindingDisplayText,
  Qm as shortcutBindingFromEvent,
  Zm as shortcutBindingsOverlap,
  eg as shortcutModesOverlap,
  sd as shortcutRequiresSingleSegment,
  So as shotBoundaryFingerprint,
  Nc as shouldAcceptCurrentTagFromEnter,
  wc as shouldDismissPopover,
  Xm as shouldExitShortcutCapture,
  sg as shouldHandleEditorShortcut,
  gm as shouldLoadSegmentAnalysis,
  sa as shouldReloadAfterSegmentMutation,
  To as shouldRestoreTransitionSelection,
  Xd as shouldShowQuickSearchGroups,
  Ed as slottedPerformerCriterion,
  Gi as splitShortcutCategoriesIntoColumns,
  pm as startCompletedRunWatch,
  Rc as suggestDerivationRuleSlotMappings,
  hr as swimlaneDisplayLabel,
  Sc as swimlaneMarkerTop,
  bc as swimlaneStripeBackground,
  bd as tagEditorLockedBySave,
  ro as targetsOverlap,
  jl as timelineContentStyle,
  Oi as timelinePlayheadHorizontalStyle,
  yc as timelineSegmentWidth,
  Dl as timelineTickAlignment,
  Ol as timelineTickPosition,
  No as timelineTimePercent,
  ju as toDiscoveryItem,
  Bc as toggleAllCollapsedSegmentGroups,
  _i as toggledSelectionReviewState,
  Jt as trapModalFocus,
  ac as tryParseJsonResponseText,
  Zl as updateAnchoredSegmentSelection,
  Fu as updateDiscoverySelection,
  Vl as updateDualRangeValues,
  Ql as updateSegmentCollectionSelection,
  Xl as updateSegmentRangeSelection,
  Aa as updateSegmentSelection,
  ca as validateDerivationRuleDraft,
  Di as validateSegmentTiming,
  zo as videoPerformerOptions,
  xo as videoPerformerSlotAssignments,
  Id as visibleSegmentStudioSettingsTabs,
  Nd as visibleSegmentStudioTabs,
  is as visibleVirtualRows,
  Ud as withoutSlottedPerformers
};

import Do from "@cove/runtime/react";
import { createPortal as dl } from "@cove/runtime/react-dom";
import { extensionFetch as Oo } from "@cove/runtime/api";
import * as mr from "@cove/runtime/components";
import { formatDuration as cl, EntityReferenceSelector as gr, useExtensionKeyboardBindings as ul, VideoPlayer as aa, useRegisterExtensionKeyboardActions as sa, getDefaultFilter as la, useListUrlState as da, ListPage as ca, VIDEO_CRITERIA as ml, VIDEO_SORT_OPTIONS as gl } from "@cove/runtime/components";
import { StepBack as fl, StepForward as pl, Loader2 as yl } from "@cove/runtime/lucide-react";
const Po = "com.midnightrider.segment-studio", bl = "segment-studio-editor", ua = "segment-studio.layout.v1", xn = "segment-studio.operations.v1", ma = "segment-studio.collapsed-segment-groups.v1", ga = "segment-studio.playback-shortcuts.v1", fa = "segment-studio.timing-clipboard.v1", pa = "segment-studio.hide-derived-segments.v1", ya = "segment-studio.merge-confirmation.v1", At = ["unreviewed", "approved", "rejected"], hl = ["MALE", "FEMALE", "TRANSGENDER_MALE", "TRANSGENDER_FEMALE"], Ni = "(min-width: 1024px) and (min-height: 640px)", Ii = "(min-width: 1024px) and (min-height: 900px)", fr = 1e-3, Ci = 15, vl = 30, ba = 12, Ot = {
  timelineRatio: 0.45,
  markerRailOpen: !0,
  detailWidth: 352,
  markerRailWidth: 352,
  swimlaneTitleWidth: 256
}, Lo = {
  smallSeekTime: 5,
  mediumSeekTime: 10,
  longSeekTime: 30,
  smallFrameStep: 1,
  mediumFrameStep: 10,
  longFrameStep: 30
}, Zt = {
  revision: 0,
  cursorSequence: 0,
  baselineSequence: 0,
  actions: []
};
function $i(e, t, n) {
  if (!Number.isFinite(e) || t != null && !Number.isFinite(t))
    return { error: "Enter finite start and end times." };
  const o = Number.isFinite(n) && n > 0;
  return e < 0 || o && e > n || t != null && (t < 0 || o && t > n) ? { error: "Timing must stay within the video." } : t != null && t < e ? { error: "End time cannot be before start time." } : { startSec: e, endSec: t };
}
function ha(e, t = null) {
  const n = e.flatMap((o) => o.markers.map((i) => i.segment));
  return n.find((o) => o.id === t) ?? Hr(e, null, 1, !0) ?? n[0] ?? null;
}
function Hr(e, t, n, o = !1) {
  var u;
  const i = e.findIndex((m) => m.markers.some((p) => p.segment.id === t));
  if (i < 0) {
    if (!o) return null;
    const m = e.flatMap((p) => p.markers.map((h) => h.segment)).filter((p) => p.reviewState === "unreviewed");
    return n < 0 ? m.at(-1) ?? null : m[0] ?? null;
  }
  const a = e[i], s = a.markers.findIndex((m) => m.segment.id === t);
  if (!o)
    return ((u = (n < 0 ? a.markers.slice(0, s).reverse() : a.markers.slice(s + 1)).find((p) => p.segment.reviewState === "unreviewed")) == null ? void 0 : u.segment) ?? null;
  const l = e.flatMap((m) => m.markers.map((p) => p.segment)), d = l.findIndex((m) => m.id === t);
  return (n < 0 ? l.slice(0, d).reverse() : l.slice(d + 1)).find((m) => m.reviewState === "unreviewed") ?? null;
}
function Sl(e, t, n, o = null) {
  var d, c;
  const i = Number(t);
  if (!Number.isFinite(i)) return null;
  const a = e.flatMap((u, m) => u.markers.filter(({ segment: p }) => {
    const h = Number(p.startSec), g = p.endSec == null ? h + vl : Number(p.endSec);
    return Number.isFinite(h) && Number.isFinite(g) && g >= h && h <= i + Ci + fr && g >= i - Ci - fr;
  }).map(({ segment: p }) => ({ segment: p, laneIndex: m }))).sort((u, m) => u.laneIndex - m.laneIndex || Math.abs(u.segment.startSec - i) - Math.abs(m.segment.startSec - i) || u.segment.id - m.segment.id);
  if (a.length === 0) return null;
  const s = e.findIndex((u) => u.markers.some((m) => m.segment.id === o));
  if (s < 0) return n < 0 ? a.at(-1).segment : a[0].segment;
  const l = a.filter((u) => u.laneIndex !== s);
  return l.length === 0 ? n < 0 ? a.at(-1).segment : a[0].segment : n < 0 ? ((d = l.findLast((u) => u.laneIndex < s)) == null ? void 0 : d.segment) ?? l.at(-1).segment : ((c = l.find((u) => u.laneIndex > s)) == null ? void 0 : c.segment) ?? l[0].segment;
}
function xl(e, t, n) {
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
function qr(e) {
  return Math.min(8, Math.max(1, Math.round(Number(e) * 4) / 4));
}
function Em(e, t = 6) {
  if (!Number.isFinite(e) || e <= 0) return [0];
  const n = Math.max(2, Math.floor(t));
  return Array.from({ length: n }, (o, i) => e * i / (n - 1));
}
function kl(e) {
  return !Number.isFinite(e) || e <= 0 ? [0] : Array.from({ length: Math.floor(e / 60) + 1 }, (t, n) => n * 60);
}
function Mm(e, t = 1, n = 48) {
  return !Number.isFinite(e) || e <= 0 ? Math.max(1, n) : Math.ceil(e / 60) * Math.max(1, n) * Math.max(1, t);
}
function wl(e, t, n = 1, o = 48) {
  const i = Math.max(1, Math.ceil((Number(e) || 0) / 60)), a = Math.max(1, Number(t) || 0) * Math.max(1, Number(n) || 1);
  return Math.max(1, Math.ceil(i * Math.max(1, o) / a));
}
function Nl(e, t, n = null) {
  return e <= 0 || e >= t - 1 && (n == null || n >= 100) ? "translate-x-0" : "-translate-x-1/2";
}
function Il(e, t, n) {
  return t <= 1 ? { left: "0%" } : e >= t - 1 && n >= 100 ? { right: "0" } : { left: `${n}%` };
}
function Cl(e, t, n, o, i = 160, a = 0) {
  if (!(t > 0) || !(n > o)) return 0;
  const s = Math.max(0, n - i - Math.max(0, Number(a) || 0)), l = i + Math.min(1, Math.max(0, e / t)) * s;
  return Math.min(n - o, Math.max(0, l - o / 2));
}
function So(e, t) {
  const n = Number(e);
  return t > 0 && Number.isFinite(n) ? Math.min(1, Math.max(0, n / t)) * 100 : 0;
}
function $l(e, t, n = 10) {
  const o = So(e, t), i = o / 100;
  return {
    percent: o,
    labelOffsetRem: Math.max(0, Number(n) || 0) * (1 - i)
  };
}
function Ti(e, t = !1) {
  return {
    left: t ? `calc(${e.labelOffsetRem}rem + ${e.percent}%)` : `${e.percent}%`,
    transform: "translateX(-50%)"
  };
}
function Tl(e, t = ba) {
  return {
    width: `${e * 100}%`,
    minWidth: "100%",
    boxSizing: "border-box",
    paddingRight: `${Math.max(0, Number(t) || 0)}px`
  };
}
function va(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(0.7, Math.max(0.25, t)) : Ot.timelineRatio;
}
function xo(e, t) {
  const n = Number(e) - Number(t);
  return Math.min(560, Math.max(240, Number.isFinite(n) ? n : 560));
}
function hn(e, t = 560) {
  return typeof e != "number" || !Number.isFinite(e) ? Ot.detailWidth : Math.min(xo(t, 0), Math.max(240, e));
}
function Br(e, t = 400) {
  return typeof e != "number" || !Number.isFinite(e) ? Ot.swimlaneTitleWidth : Math.min(Math.max(160, t), Math.max(160, e));
}
function Rl(e) {
  return e > 0 ? Math.min(400, Math.max(160, e - 320)) : 400;
}
function jo(e) {
  const t = Math.max(1, Number(e) - 12);
  if (t < 480) return { minimum: Ot.timelineRatio, maximum: Ot.timelineRatio };
  const n = Math.max(0.25, 224 / t), o = Math.min(0.7, 1 - 256 / t);
  return { minimum: n, maximum: Math.max(n, o) };
}
function Fo(e, t) {
  const n = va(e);
  if (!(t > 0)) return n;
  const o = jo(t);
  return Math.min(o.maximum, Math.max(o.minimum, n));
}
function El(e) {
  if (!e) return { ...Ot };
  try {
    const t = JSON.parse(e), n = t == null ? void 0 : t.timelineRatio;
    return {
      timelineRatio: typeof n == "number" && Number.isFinite(n) ? va(n) : Ot.timelineRatio,
      markerRailOpen: typeof (t == null ? void 0 : t.markerRailOpen) == "boolean" ? t.markerRailOpen : !0,
      detailWidth: hn(t == null ? void 0 : t.detailWidth),
      markerRailWidth: hn(t == null ? void 0 : t.markerRailWidth),
      swimlaneTitleWidth: Br(t == null ? void 0 : t.swimlaneTitleWidth)
    };
  } catch {
    return { ...Ot };
  }
}
function Ml(e, t, n) {
  return n > 0 ? Fo((t + n - e) / n, n) : Ot.timelineRatio;
}
function Am(e, t, n, o, i = 2) {
  const a = Math.max(0, Number(i) || 0);
  return e < n + a ? e - n - a : t > o - a ? t - o + a : 0;
}
function Al(e, t, n, o = null) {
  var d;
  const i = [...e].sort((c, u) => c.startSec - u.startSec || c.id - u.id), a = i.findIndex((c) => c.id === o), s = Number((d = i[a]) == null ? void 0 : d.startSec), l = Number(t);
  return a >= 0 && Number.isFinite(s) && Number.isFinite(l) && Math.abs(s - l) <= fr ? i[a + (n < 0 ? -1 : 1)] ?? null : n < 0 ? i.findLast((c) => c.startSec < l) ?? null : i.find((c) => c.startSec > l) ?? null;
}
function Or(e, t, n, o) {
  return e === t && n === o;
}
function Dl({ beginRequest: e, fetchDetail: t, isCurrent: n, isSameVideo: o }) {
  let i = null, a = null;
  return function({ onLoaded: l, onError: d, prepare: c = null }) {
    const u = e(), m = (async () => {
      try {
        const p = await t(u);
        if (n(u)) {
          const h = c ? c(p, u) : p;
          return l(h), h;
        }
      } catch (p) {
        if (n(u))
          return d(p), null;
      }
      return o(u) && i !== m && a.videoId === u.videoId ? i : null;
    })();
    return i = m, a = u, m;
  };
}
const jn = "__segment-studio-cleared-selection__";
function Ol(e) {
  return e === "true";
}
function Pl(e) {
  return e !== "false";
}
function Sa() {
  try {
    return Pl(window.localStorage.getItem(ya));
  } catch {
    return !0;
  }
}
function xa(e) {
  try {
    window.localStorage.setItem(ya, String(!!e));
  } catch {
  }
}
function Xr(e) {
  return !e.published && e.reviewState === "approved" && !e.isDerived;
}
function Ll(e, t) {
  return t ? e.filter((n) => !n.isDerived) : e;
}
function Gt(e = {}) {
  const t = At.filter((u) => Array.isArray(e.reviewStates) ? e.reviewStates.includes(u) : !0), n = Number(e.performerId), o = Number(e.tagId), i = Number(e.segmentGroupId), a = e.segmentGroupId === "ungrouped" ? "ungrouped" : i > 0 ? i : null, s = String(e.sourceKey || "").trim() || null, l = (u, m) => {
    const p = Number(u);
    return Number.isFinite(p) ? Math.min(1, Math.max(0, p)) : m;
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
function fo(e, t, n, o = !1, i = []) {
  var c, u;
  const a = Gt(n), s = a.performerId == null ? null : new Set((t || []).filter((m) => Number(m.performerId) === a.performerId).map((m) => m.segmentId)), l = new Set((i || []).flatMap((m) => m.tags || []).map((m) => Number(m.tagId))), d = a.segmentGroupId == null || a.segmentGroupId === "ungrouped" ? null : new Set(((u = (c = (i || []).find((m) => Number(m.id) === a.segmentGroupId)) == null ? void 0 : c.tags) == null ? void 0 : u.map((m) => Number(m.tagId))) || []);
  return Ll(e || [], o).filter((m) => {
    if (m.reviewState != null && !a.reviewStates.includes(m.reviewState) || s && !s.has(m.id) || a.tagId != null && Number(m.tagId) !== a.tagId || d && !d.has(Number(m.tagId)) || a.segmentGroupId === "ungrouped" && l.has(Number(m.tagId)) || a.sourceKey != null && m.sourceKey !== a.sourceKey) return !1;
    const p = Number(m.confidence);
    return m.confidence == null || !Number.isFinite(p) ? a.includeUnscored : p >= a.confidenceMin && p <= a.confidenceMax;
  });
}
function ka(e, t, n, o = !1, i = []) {
  var l;
  const a = Gt(n);
  if (!e) return { filters: a, hideDerivedSegments: o };
  if (a.reviewStates.includes(e.reviewState) || (a.reviewStates = Gt({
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
    filters: Gt(a),
    hideDerivedSegments: o && !e.isDerived
  };
}
function jl(e, t = !1) {
  const n = Gt(e);
  return +(n.reviewStates.length !== At.length) + +(n.performerId != null) + +(n.tagId != null) + +(n.segmentGroupId != null) + +(n.sourceKey != null) + +(n.confidenceMin > 0 || n.confidenceMax < 1) + +!n.includeUnscored + Number(t);
}
function Fl(e, t, n) {
  const o = Number(e), i = Number(t), a = Number(n);
  return !Number.isFinite(o) || !Number.isFinite(i) || !(a > 0) ? 0 : Math.round(Math.min(1, Math.max(0, (o - i) / a)) * 100) / 100;
}
function Gl(e, t, n, o) {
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
function Bl(e, t, n = null, o = {}) {
  if (t === jn) return null;
  const i = t ?? n, a = (e || []).flatMap((s) => (s.markers || []).map((l) => l.segment)).find((s) => s.id === i);
  if (a) return a;
  if (o.reference) {
    const s = o.visibleLanes ?? e, l = s.flatMap((u) => (u.markers || []).map((m) => m.segment)), d = l.find((u) => u.id === o.reference.id);
    if (d) return d;
    const c = Kl(
      e,
      s,
      l,
      o.reference,
      o.referenceLanes
    );
    return _r(c.lanes, o.reference, { removedIds: c.removedIds });
  }
  return ha(e);
}
function Kl(e, t, n, o, i) {
  const a = { lanes: t, removedIds: [] };
  if (!i || (e || []).some((m) => m.key === o.laneKey)) return a;
  const s = new Map(i.map((m, p) => [m.key, p])), l = s.get(o.laneKey);
  if (l == null) return a;
  const d = new Set(n.map((m) => m.id)), c = (i[l].markers || []).filter(({ segment: m }) => m && !d.has(m.id)), u = t.reduce((m, p, h) => (s.get(p.key) ?? 1 / 0) < l ? h + 1 : m, 0);
  return {
    lanes: [
      ...t.slice(0, u),
      { key: o.laneKey, markers: c },
      ...t.slice(u)
    ],
    removedIds: c.map(({ segment: m }) => m.id)
  };
}
function wa(e, t, n, o = !1) {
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
function _l(e, t, n) {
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
function Ul(e, t, n, o, i = !1) {
  const a = [...new Set((o || []).filter((c) => c != null))], s = a.indexOf(t), l = a.indexOf(n);
  if (s < 0 || l < 0)
    return wa(e, t, n, i);
  const d = a.slice(Math.min(s, l), Math.max(s, l) + 1);
  return {
    selectedSegmentIds: i ? [.../* @__PURE__ */ new Set([...e || [], ...d])] : d,
    activeSegmentId: n
  };
}
function zl(e, t, n = null, o = !1) {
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
      ...Ul(m, s, t, u, !0),
      anchorSegmentId: s,
      rangeBaseSegmentIds: m
    };
  }
  const d = wa(i, a, t, o);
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
function Hl(e, t, n) {
  const o = [...new Set((t || []).filter((s) => s != null))], i = new Set(o), a = [...new Set((e || []).filter((s) => i.has(s)))];
  return n != null && i.has(n) && !a.includes(n) && a.push(n), a.length === 0 && (e || []).length > 0 && o.length > 0 && a.push(o[0]), a;
}
function ql(e) {
  return [...new Set((e || []).map((t) => t.id).filter((t) => t != null))];
}
function an(e, t) {
  const n = Number(e == null ? void 0 : e.startSec) || 0, o = Math.max(n, Number((e == null ? void 0 : e.endSec) ?? n) || n), i = Number(t == null ? void 0 : t.startSec) || 0, a = Math.max(i, Number((t == null ? void 0 : t.endSec) ?? i) || i);
  return a < n ? n - a : i > o ? i - o : 0;
}
function Ri(e, t, n, o = () => !0) {
  const i = t.anchor ?? t;
  return (e || []).map((a) => a.segment).filter((a) => a && !n.has(a.id) && o(a)).sort((a, s) => an(t, a) - an(t, s) || an(i, a) - an(i, s) || Math.abs(Number(a.startSec) - Number(i.startSec)) - Math.abs(Number(s.startSec) - Number(i.startSec)) || Number(a.startSec) - Number(s.startSec) || Number(a.id) - Number(s.id))[0] ?? null;
}
function ko(e, t) {
  return ((e == null ? void 0 : e.markers) || []).map((n) => n.segment).filter((n) => n && !t.has(n.id));
}
function po(e) {
  return e.reviewState === "unreviewed";
}
function Ei(e, t) {
  const n = Number(e.startSec) || 0;
  return n !== t.startSec ? n > t.startSec : Number(e.id) > Number(t.id);
}
function Mi(e, t, n, o, i) {
  var s;
  return t < 0 ? Ri(e.flatMap((l) => l.markers || []), n, o, i) : ((s = e.map((l, d) => ({ index: d, found: Ri(l.markers, n, o, i) })).filter(({ found: l }) => l).sort((l, d) => Math.abs(l.index - t) - Math.abs(d.index - t) || an(n, l.found) - an(n, d.found) || an(n.anchor ?? n, l.found) - an(n.anchor ?? n, d.found) || +(l.index < t) - +(d.index < t) || l.index - d.index)[0]) == null ? void 0 : s.found) ?? null;
}
function Wl(e, t, n) {
  if (ko(e, n).length > 0) return t;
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
function _r(e, t, n = {}) {
  const o = e || [];
  if (o.length === 0) return null;
  const i = new Set(n.removedIds || []);
  if (t == null) {
    const l = { markers: o.flatMap((c) => c.markers || []) }, d = ko(l, i);
    return d.find(po) ?? d[0] ?? null;
  }
  i.add(t.id);
  const a = o.findIndex((l) => l.key === t.laneKey);
  if (a >= 0) {
    const l = ko(o[a], i).filter(po), d = l.find((u) => Ei(u, t));
    if (d) return d;
    const c = l.filter((u) => !Ei(u, t)).at(-1);
    if (c) return c;
  }
  const s = Wl(o[a], t, i);
  return Mi(o, a, s, i, po) ?? Mi(o, a, s, i, () => !0);
}
function Vl(e, t) {
  const n = Math.max(0, Number(e) || 0), o = Math.min(9, Math.max(0, Math.trunc(Number(t) || 0)));
  return n * o / 10;
}
function Ai(e, t) {
  const n = new Map((e || []).map((o) => [o.id, o]));
  return [...new Set(t || [])].map((o) => n.get(o)).filter(Boolean);
}
function Jl() {
  try {
    return Ol(window.localStorage.getItem(pa));
  } catch {
    return !1;
  }
}
function Yl(e) {
  try {
    window.localStorage.setItem(pa, String(!!e));
  } catch {
  }
}
const br = [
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
], Ql = /* @__PURE__ */ new Set([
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
function Xl(e) {
  return Ql.has(e);
}
function Na(e) {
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
function Zl(e) {
  try {
    const t = typeof e == "string" ? JSON.parse(e || "{}") : e;
    if (!t || typeof t != "object" || Array.isArray(t)) return {};
    const n = new Set(br.map((o) => o.id));
    return Object.fromEntries(Object.entries(t).filter(([o, i]) => n.has(o) && Array.isArray(i)).map(([o, i]) => [o, i.slice(0, 4).map(Na).filter(Boolean)]));
  } catch {
    return {};
  }
}
function ed(e = {}) {
  const t = Zl(e);
  return br.map((n) => ({
    ...n,
    bindings: Object.hasOwn(t, n.id) ? t[n.id] : n.bindings
  }));
}
function Di(e, t = 2) {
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
function Dm(e) {
  const t = String(e.key || "");
  return !t || ["Control", "Shift", "Alt", "Meta", "Escape"].includes(t) ? null : Na({
    key: t,
    code: e.code,
    ctrl: e.ctrlKey,
    alt: e.altKey,
    shift: e.shiftKey,
    meta: e.metaKey
  });
}
function Om(e) {
  return e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey;
}
function wo(e, t) {
  const n = String(e.key || "").toLowerCase(), o = t.key.toLowerCase(), i = t.code && String(e.code || "").toLowerCase() === t.code.toLowerCase();
  if (n !== o && !i) return !1;
  const a = "+_?:<>".includes(t.key);
  return (t.platform ? !!e.ctrlKey != !!e.metaKey : !!e.ctrlKey == !!t.ctrl && !!e.metaKey == !!t.meta) && !!e.altKey == !!t.alt && (a && !t.shift ? !0 : !!e.shiftKey == !!t.shift);
}
function Oi(e, t) {
  const n = {
    comma: [",", "<"],
    period: [".", ">"]
  }[String(e || "").toLowerCase()];
  return !!(n != null && n.includes(String(t || "").toLowerCase()));
}
function Pm(e, t) {
  if (!e || !t) return !1;
  const n = String(e.key).toLowerCase() === String(t.key).toLowerCase(), o = e.code && t.code && String(e.code).toLowerCase() === String(t.code).toLowerCase(), i = Oi(e.code, t.key), a = Oi(t.code, e.key);
  if (!n && !o && !i && !a) return !1;
  const s = i ? t.key : e.key, l = i ? e.code : a ? t.code : o ? e.code : e.code || t.code;
  for (const d of [!1, !0])
    for (const c of [!1, !0])
      for (const u of [!1, !0])
        for (const m of [!1, !0]) {
          const p = {
            key: s,
            code: l,
            ctrlKey: d,
            metaKey: c,
            altKey: u,
            shiftKey: m
          };
          if (wo(p, e) && wo(p, t)) return !0;
        }
  return !1;
}
function Kn(e, t = !1) {
  return (!e.reviewOnly || t) && (!e.basicOnly || !t);
}
function Lm(e, t) {
  return [!1, !0].some((n) => Kn(e, n) && Kn(t, n));
}
function td(e, t = !1, n = {}) {
  return ed(n).find((o) => Kn(o, t) && o.bindings.some((i) => wo(e, i))) || null;
}
function Ia(e) {
  return e.label ? e.label : [
    e.platform ? "Ctrl/Cmd" : e.ctrl ? "Ctrl" : null,
    e.alt ? "Alt" : null,
    e.shift ? "Shift" : null,
    e.meta ? "Meta" : null,
    e.key === " " ? "Space" : e.key
  ].filter(Boolean).join("+");
}
function nd(e, t = !1) {
  return t ? "Press keys…" : e.bindings.length ? e.bindings.map(Ia).join(" / ") : "Unassigned";
}
function jm(e, t) {
  const n = String(t || "").trim().toLowerCase();
  return n ? e.filter((o) => [o.description, o.category, nd(o)].some((i) => String(i || "").toLowerCase().includes(n))) : e;
}
function Fm(e) {
  return e === "review" ? "review" : "editor";
}
function mt(e, { itemId: t = null, nativeSegmentId: n = null } = {}) {
  if (t != null) {
    const o = (e || []).find((i) => i.itemId === t);
    if (o) return o;
  }
  return n == null ? null : (e || []).find((o) => o.nativeSegmentId === n) || null;
}
function Pi(e, t) {
  return (e || []).length > 0 && e.every((n) => n.reviewState === t) ? "unreviewed" : t;
}
function rd(e, t, n) {
  const o = t.map(({ id: a, itemId: s, nativeSegmentId: l }) => ({
    id: a,
    itemId: s,
    nativeSegmentId: l
  })), i = o.find((a) => a.id === (n == null ? void 0 : n.id)) || o[0] || null;
  return { requestedState: e, identities: o, activeIdentity: i };
}
function od(e, t) {
  var o;
  if (!((o = e == null ? void 0 : e.identities) != null && o.length)) return null;
  const n = e.identities.map((i) => mt(t, i)).filter(Boolean);
  return n.length === 0 ? null : {
    requestedState: e.requestedState,
    selectedSegments: n,
    selectedSegment: mt(t, e.activeIdentity) || n[0]
  };
}
function id(e, t) {
  return (e == null ? void 0 : e.itemId) != null && (t == null ? void 0 : t.itemId) != null ? e.itemId === t.itemId : (e == null ? void 0 : e.nativeSegmentId) != null && (t == null ? void 0 : t.nativeSegmentId) != null ? e.nativeSegmentId === t.nativeSegmentId : (e == null ? void 0 : e.id) != null && (t == null ? void 0 : t.id) != null && e.id === t.id;
}
function Gm(e, t) {
  return (e || []).filter((n) => !n.identities.some((o) => (t || []).some((i) => id(o, i))));
}
function Li(e, t) {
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
function ad(e, t, n, o) {
  const i = n ? o : "in-place";
  return t != null && t.published ? `duplicate-native:${e}:${t.nativeSegmentId ?? t.id}:${t.updatedAt}:${i}` : `duplicate-draft:${e}:${t == null ? void 0 : t.itemId}:${t == null ? void 0 : t.revision}:${i}`;
}
function sd(e, t, n = null) {
  const o = Number(n);
  if (n != null && Number.isInteger(o) && o > 0)
    return { kind: "create", tagId: o, openTagEditor: !1 };
  const i = Number(t == null ? void 0 : t.tagId);
  return Number.isInteger(i) && i > 0 ? { kind: "create", tagId: i, openTagEditor: !0 } : (e || []).length === 0 ? { kind: "choose-tag" } : { kind: "invalid-selection" };
}
function ld(e, t, n) {
  return e != null && (n == null || t !== n);
}
function dd(e, t, n, o = null) {
  if (n === t.tagId) return null;
  const i = (e == null ? void 0 : e.segmentId) === t.id ? e : null;
  return {
    segmentId: t.id,
    tagId: n,
    tagName: o || ((i == null ? void 0 : i.tagId) === n ? i.tagName : null)
  };
}
function cd({ tagEditing: e, selectedSegmentIds: t, activeSegmentId: n }, o) {
  return !(e && n === o && (t == null ? void 0 : t.length) === 1 && t[0] === o);
}
function No(e, t) {
  return e === t;
}
function ud(e, t, n) {
  const o = (e || []).find((i) => i.id === t);
  return (o == null ? void 0 : o.itemId) == null ? null : (n || []).find((i) => i.itemId === o.itemId) || null;
}
function md(e, t, n) {
  const o = [...e || []].sort((i, a) => i.startSec - a.startSec || i.id - a.id);
  return n < 0 ? o.filter((i) => i.startSec < t - fr).at(-1) || null : o.find((i) => i.startSec > t + fr) || null;
}
function yo(e) {
  return [...e || []].sort((t, n) => t.startSec - n.startSec || t.id - n.id).map((t) => `${t.id}:${t.revision}`).join(",");
}
function ji(e) {
  const t = e && typeof e == "object" ? e : {};
  return {
    query: typeof t.query == "string" ? t.query : "",
    reviewState: At.includes(t.reviewState) ? t.reviewState : "all",
    sort: ["default", "time", "updated"].includes(t.sort) ? t.sort : "default",
    direction: t.direction === "desc" ? "desc" : "asc",
    page: Math.max(1, Number(t.page) || 1),
    perPage: Math.min(100, Math.max(1, Number(t.perPage) || 24))
  };
}
function Bm(e, t = null, n = !1) {
  const o = ji(n ? {} : e);
  return t ? { ...o, videoId: t } : o;
}
function Ln(e, t, n, o) {
  const i = Number(e);
  return Number.isFinite(i) ? Math.min(o, Math.max(n, i)) : t;
}
function Ca(e) {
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
    return { ...Lo };
  }
}
function gd(e, t = 30) {
  const n = Number(t);
  return Number(e) / (Number.isFinite(n) && n > 0 ? n : 30);
}
function $a() {
  try {
    return Ca(window.localStorage.getItem(ga));
  } catch {
    return { ...Lo };
  }
}
function Fi(e) {
  const t = Ca(JSON.stringify(e));
  try {
    window.localStorage.setItem(ga, JSON.stringify(t));
  } catch {
  }
  return t;
}
const en = Object.freeze({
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
function Io(e) {
  return e === "full" || e === "review" ? "full" : "basic";
}
function Ta(e) {
  const t = (e == null ? void 0 : e.schemaVersion) === 1, n = (e == null ? void 0 : e.requestedMode) === "basic" || (e == null ? void 0 : e.requestedMode) === "full" || (e == null ? void 0 : e.requestedMode) === "editor" || (e == null ? void 0 : e.requestedMode) === "review", o = (e == null ? void 0 : e.effectiveMode) === "basic" || (e == null ? void 0 : e.effectiveMode) === "full" || (e == null ? void 0 : e.effectiveMode) === "editor" || (e == null ? void 0 : e.effectiveMode) === "review", i = t && n && o;
  return {
    schemaVersion: i ? 1 : 0,
    requestedMode: i ? Io(e.requestedMode) : "basic",
    effectiveMode: i ? Io(e.effectiveMode) : "basic",
    legacyCompatibilityRequired: i && e.legacyCompatibilityRequired === !0,
    capabilities: i && Array.isArray(e.capabilities) ? [...new Set(e.capabilities.filter((a) => typeof a == "string"))] : []
  };
}
function _n(e, t) {
  return Array.isArray(e == null ? void 0 : e.capabilities) && e.capabilities.includes(t);
}
function fd(e) {
  return (e == null ? void 0 : e.effectiveMode) === "full" ? "review" : "editor";
}
function pd(e) {
  const t = [];
  return _n(e, en.navigationVideos) && t.push({ key: "videos", label: "Videos", href: "/segment-studio", route: { page: "segment-studio" } }), _n(e, en.navigationSegmentInventory) && t.push({ key: "segments", label: "Segments", href: "/segment-studio/segments", route: { page: "segment-studio", slug: "segments" } }), t;
}
function yd(e) {
  return [
    ["general", "General", en.settingsGeneral],
    ["shortcuts", "Shortcuts", en.settingsShortcuts],
    ["performer-slots", "Performer slots", en.settingsPerformerSlots],
    ["derivation", "Derivation", en.settingsDerivation]
  ].filter(([, , n]) => _n(e, n)).map(([n, o]) => [n, o]);
}
function bd(e, t) {
  return e === "segments" && !_n(
    t,
    en.navigationSegmentInventory
  ) || e === "bin" && !_n(
    t,
    en.recyclingBinView
  ) ? "videos" : e;
}
function hd(e) {
  const t = Number(e), n = Number.isFinite(t) && t >= 0 ? Math.trunc(t) : 0;
  if (n === 0)
    return `Basic mode hides Full-only expanded metadata, including review, lineage, derivation, and performer slots.

Nothing will be deleted. Hidden metadata will reappear when you return to Full mode.`;
  const o = n === 1;
  return `You have ${n} extension-owned ${o ? "segment" : "segments"}. Basic mode only shows Cove's native segments. If you proceed, ${o ? "this segment" : "these segments"} will be hidden.

Full-only expanded metadata, including review, lineage, derivation, and performer slots, will also be hidden. Nothing will be deleted. The hidden ${o ? "segment" : "segments"} and metadata will reappear when you return to Full mode.`;
}
function vd(e, t = 0) {
  const n = Number(e), o = Number.isFinite(n) && n >= 0 ? Math.trunc(n) : 0, i = Number(t), a = Number.isFinite(i) && i >= 0 ? Math.trunc(i) : 0, s = a > 0 ? `

${a} collected incorrect ${a === 1 ? "example remains" : "examples remain"} protected and manageable after the switch.` : "";
  return o === 0 ? `Switching to Full mode clears Basic undo history because Full uses a separate history workflow.${s}

Switch to Full mode and clear Basic undo history?` : `The recycling bin contains ${o} unprotected ${o === 1 ? "segment" : "segments"}. ${o === 1 ? "It" : "They"} must be permanently removed before switching. Basic undo history will also be cleared because Full uses a separate history workflow.${s}

Remove the unprotected ${o === 1 ? "segment" : "segments"}, clear Basic undo history, and switch to Full mode? This cannot be undone.`;
}
const dr = {
  resetKey: "segment-studio-browse",
  defaultFilter: { page: 1, perPage: 24, sort: "video_updated_at", direction: "desc" },
  defaultObjectFilter: {},
  defaultDisplayMode: "grid",
  allowedDisplayModes: ["grid"]
}, Sd = [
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
function Ra(e) {
  return (e == null ? void 0 : e.sort) === "default" ? { ...e, sort: dr.defaultFilter.sort } : e;
}
const Gi = [
  { id: "activities", label: "Tags", type: "multiId", entityType: "tags", filterKey: "activitiesCriterion", modifiers: ["INCLUDES"] },
  { id: "reviewState", label: "Review State", type: "enum", filterKey: "reviewStateCriterion", modifiers: ["EQUALS"], options: At.map((e) => ({ value: e, label: e[0].toUpperCase() + e.slice(1) })) }
], _t = "slottedPerformerCriterion", hr = "slotCriterion", Gn = "*", Ea = "unassignedSlotCriterion", vn = "_filterExpression";
function xd(e, t = {}, n = []) {
  const o = n.filter((a) => a.type !== "related"), i = new Map((e || []).filter((a) => a.key !== Gn).map((a) => [a.key, a.label]));
  for (const a of kd(t)) a !== Gn && !i.has(a) && i.set(a, a);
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
        filterKey: hr,
        modifiers: ["EQUALS"],
        options: [{ value: Gn, label: "Any" }, ...[...i].map(([a, s]) => ({ value: a, label: s }))]
      },
      { id: "specificPerformer", label: "Specific Performer", type: "multiId", entityType: "performers", filterKey: "performerIdsCriterion", modifiers: ["INCLUDES", "EXCLUDES"] },
      { id: "ageAtVideoDate", label: "Age (then)", type: "number", filterKey: "ageAtHostDateCriterion" },
      { id: "performerOccurrenceTags", label: "Occurrence Tags", type: "multiId", entityType: "tags", filterKey: "performerOccurrenceTagsCriterion" },
      { id: "unassignedSlot", label: "Unassigned Slot", type: "bool", filterKey: Ea }
    ],
    relatedResultLabel: "segments"
  };
}
function kd(e) {
  const t = [], n = (o) => {
    var a, s, l;
    if (!o || typeof o != "object") return;
    const i = (s = (a = o[_t]) == null ? void 0 : a[hr]) == null ? void 0 : s.value;
    typeof i == "string" && t.push(i);
    for (const d of ((l = o[vn]) == null ? void 0 : l.children) || o.children || []) n(d.filter || d.group);
  };
  return n(e), t;
}
function wd(e, t) {
  return {
    [hr]: { modifier: "EQUALS", value: e },
    performerIdsCriterion: { modifier: "INCLUDES", value: t }
  };
}
function Nd(e, t) {
  const n = Oa(e.performersCriterion, e.performerId), o = e.slots !== void 0;
  if (!n.length && e.performersCriterion === void 0 && e.performerId === void 0 && !o || o && !t) return e;
  const i = { ...e };
  delete i.performersCriterion, delete i.performerId, delete i.slots;
  const a = Cd(e.slots), s = new Map((t || []).flatMap((d) => (d.slotDefinitionIds || []).map((c) => [String(c), d.key]))), l = Object.entries(a.values).map(([d, c]) => wd(s.get(String(d)) ?? Gn, [Number(c)]));
  if (n.length && l.push({ [hr]: { modifier: "EQUALS", value: Gn }, performerIdsCriterion: { modifier: "INCLUDES", value: n } }), l.length === 1 && i[_t] === void 0) i[_t] = l[0];
  else if (l.length) {
    const d = l.slice(0, Object.keys(a.values).length).map((m) => ({ filter: { [_t]: m } })), c = d.length > 1 ? [{ group: { operator: "AND", relatedScope: { filterKey: _t, matchMode: "distinct" }, children: d } }] : d;
    n.length && c.push({ filter: { [_t]: l.at(-1) } });
    const u = [...i[vn] ? [{ group: i[vn] }] : [], ...c];
    i[vn] = u.length === 1 && u[0].group ? u[0].group : { operator: "AND", children: u };
  }
  return a.activityTagId && i.activitiesCriterion === void 0 && i.activityId === void 0 && (i.activitiesCriterion = { modifier: "INCLUDES", value: [a.activityTagId] }), i;
}
function Id(e) {
  const t = String(e || "").split(",").filter((n) => At.includes(n));
  return t.length === 0 ? [...At] : [...new Set(t)];
}
function Cd(e) {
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
function Co(e) {
  return Array.isArray(e) ? e.map(Co) : !e || typeof e != "object" ? e : Object.fromEntries(Object.entries(e).filter(([t]) => !t.startsWith("_")).map(([t, n]) => [
    t,
    t === "modifier" && typeof n == "string" && /^[A-Z_]+$/.test(n) ? n.toLowerCase().replace(/_([a-z])/g, (o, i) => i.toUpperCase()) : Co(n)
  ]));
}
function $d(e) {
  var l, d;
  if (!e || typeof e != "object") return null;
  const { [Ea]: t, [hr]: n, ...o } = e, i = typeof (n == null ? void 0 : n.value) == "string" && n.value ? n.value : Gn, a = typeof (t == null ? void 0 : t.value) == "boolean" ? t.value : null, s = o._matchAll === !0 || !!((d = (l = o.findFilter) == null ? void 0 : l.q) != null && d.trim()) || Object.keys(o.objectFilter || {}).length > 0 || o.performerIdsCriterion !== void 0 || o.ageAtHostDateCriterion !== void 0 || o.performerOccurrenceTagsCriterion !== void 0;
  return !s && a === null && !n ? null : { role: i, performers: s || a === null ? Co(o) : null, unassigned: a };
}
function Ma(e, { legacyStates: t = !1 } = {}) {
  var o, i;
  const n = At.includes((o = e.reviewStateCriterion) == null ? void 0 : o.value) ? [e.reviewStateCriterion.value] : t && e.states ? Id(e.states) : [];
  return {
    activityTagIds: Oa(e.activitiesCriterion, e.activityId),
    includeActivitySubtags: ((i = e.activitiesCriterion) == null ? void 0 : i.depth) === -1,
    reviewStates: n,
    slottedPerformer: $d(e[_t])
  };
}
function Aa(e) {
  if (!e || typeof e != "object" || !Array.isArray(e.children)) return null;
  const t = e.children.flatMap((n) => {
    if (n != null && n.group) {
      const o = Aa(n.group);
      return o ? [{ group: o }] : [];
    }
    return n != null && n.filter && typeof n.filter == "object" ? [{ filter: Ma(n.filter) }] : [];
  });
  return t.length ? e._semanticNone ? { operator: "NOT", children: t.length === 1 ? t : [{ group: { operator: "OR", children: t } }] } : {
    operator: ["OR", "NOT", "JUST_ONE"].includes(e.operator) ? e.operator : "AND",
    ...e.relatedScope ? { relatedScope: e.relatedScope } : {},
    ...e.distinctRelatedMatches === !0 ? { distinctRelatedMatches: !0 } : {},
    children: t
  } : null;
}
const Td = 100;
function Rd(e, t) {
  const n = Aa(t[vn]), o = Ra(e).sort || dr.defaultFilter.sort;
  return {
    query: String(e.q || "").trim() || null,
    ...Ma(t, { legacyStates: !0 }),
    ...n ? { filterExpression: n } : {},
    page: Math.max(1, Number(e.page) || 1),
    // The server returns at most this many; asking for more would misplace every later page.
    perPage: Math.min(Td, Math.max(1, Number(e.perPage) || 24)),
    sort: o,
    direction: e.direction || "desc",
    ...o === "random" && Number.isInteger(e.seed) && e.seed > 0 && e.seed <= 2147483647 ? { seed: e.seed } : {}
  };
}
const Ed = -1;
function Md(e) {
  const { page: t, perPage: n, sort: o, direction: i, seed: a, ...s } = e;
  return JSON.stringify(s);
}
function Ad(e, t, n) {
  if (e.key !== t) return !1;
  const o = (n.page - 1) * n.perPage;
  return o < e.total && o + n.perPage !== e.total;
}
function Dd(e, t, n) {
  var s;
  const o = n.totalCount ?? n.total ?? 0;
  if (o !== Ed) return { total: o, counted: { key: t, total: o }, recount: !1 };
  const i = ((s = n.items) == null ? void 0 : s.length) ?? 0;
  if (i === 0 && n.page > 1) return { total: e.total, counted: { key: null, total: e.total }, recount: !0 };
  const a = (n.page - 1) * n.perPage + i;
  return i < n.perPage ? { total: a, counted: { key: t, total: a }, recount: !1 } : a > e.total ? { total: a, counted: { key: null, total: e.total }, recount: !0 } : { total: e.total, counted: e, recount: !1 };
}
function Od(e) {
  const { [_t]: t, [vn]: n, ...o } = e, i = Da(n);
  return i ? { ...o, [vn]: i } : o;
}
function Da(e) {
  if (!e || typeof e != "object" || !Array.isArray(e.children)) return null;
  const t = e.children.flatMap((i) => {
    if (i != null && i.group) {
      const l = Da(i.group);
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
function Oa(e, t) {
  const n = Array.isArray(e == null ? void 0 : e.value) ? e.value : [t];
  return [...new Set(n.map(Number).filter((o) => Number.isInteger(o) && o > 0))];
}
function Pa(e) {
  return e.published === !1 && e.itemId != null ? `/segment-studio/${e.videoId}?item=${encodeURIComponent(e.itemId)}` : `/segment-studio/${e.videoId}?segment=${encodeURIComponent(e.segmentId ?? e.id)}`;
}
function Pd(e) {
  var i;
  const t = Number(e.startSec) || 0, n = Number(e.endSec);
  if (e.endSec != null && Number.isFinite(n)) return Math.max(t, n);
  const o = Number((i = e.videoFile) == null ? void 0 : i.duration);
  return Number.isFinite(o) && o > t ? o : t + 1e-3;
}
function Ld(e = typeof window > "u" ? "" : window.location.search) {
  const t = Number(new URLSearchParams(e).get("segment"));
  return Number.isInteger(t) && t > 0 ? t : null;
}
function Bi(e = typeof window > "u" ? "" : window.location.search) {
  const t = Number(new URLSearchParams(e).get("item"));
  return Number.isInteger(t) && t > 0 ? t : null;
}
function jd(e, t, n) {
  if (typeof n != "function" || e == null) return !1;
  const o = (t || []).find((i) => i.id === e);
  return o ? (n(o.startSec, !1), !0) : !1;
}
function yt(e) {
  return (e == null ? void 0 : e.id) ?? (e == null ? void 0 : e.performerId);
}
function Go(e) {
  return (e || []).filter((t) => t.isVideoPerformer);
}
function bo(e, t) {
  const n = new Set(Go(t).map((o) => String(yt(o))));
  return Object.fromEntries((e || []).map((o) => [
    o.slotDefinitionId,
    o.performerId != null && n.has(String(o.performerId)) ? String(o.performerId) : ""
  ]));
}
function sn(e) {
  return String(e || "").toLowerCase().replaceAll(/[^a-z]/g, "");
}
function Ki(e) {
  return `${String(e.label || "").trim()}|${(e.genderHints || []).map(sn).sort().join(",")}`;
}
function La(e, t, n = 9) {
  if (!(e != null && e.length) || !(t != null && t.length)) return [];
  const o = e.filter((h) => String(h.label || "").trim());
  if (o.length > 0 && o.length < e.length) return [];
  const i = e[0].allowSamePerformerInMultipleSlots === !0, a = Math.max(0, Math.min(9, Math.floor(Number(n)) || 0));
  if (a === 0) return [];
  if (o.length === 0 && e.every((h) => {
    var g;
    return !((g = h.genderHints) != null && g.length);
  }) && e.length === t.length && !i) {
    const h = [...e].sort((y, x) => String(y.slotDefinitionId).localeCompare(String(x.slotDefinitionId))), g = [...t].sort((y, x) => String(y.name).localeCompare(String(x.name)) || Number(yt(y)) - Number(yt(x)));
    return [{
      assignments: Object.fromEntries(h.map((y, x) => [String(y.slotDefinitionId), String(yt(g[x]))])),
      description: g.map((y) => y.name).join(", ")
    }];
  }
  const s = [], l = /* @__PURE__ */ new Set(), d = [], c = e.map((h) => t.map((g, y) => ({ performer: g, index: y })).filter(({ performer: g }) => {
    var y;
    return !((y = h.genderHints) != null && y.length) || h.genderHints.some((x) => sn(x) === sn(g.gender || g.genderIdentity));
  }).map(({ index: g }) => g)), u = i ? c.filter((h) => h.length > 0).length : _i(c, t.length);
  if (u === 0) return [];
  const m = new Map(t.map((h, g) => [String(yt(h)), g]));
  function p(h, g, y) {
    if (s.length >= a) return;
    const x = c.slice(h), N = i ? x.filter((W) => W.length > 0).length : _i(x.map((W) => W.filter((P) => !g.has(String(yt(t[P]))))), t.length);
    if (y + N < u) return;
    if (h === e.length) {
      if (y !== u) return;
      const W = Object.fromEntries(d.map(({ slot: L, performer: $ }) => [String(L.slotDefinitionId), $ ? String(yt($)) : ""])), P = o.length === 0 ? Object.values(W).sort().join(",") : [...new Set(e.map((L) => String(L.label || "")))].map((L) => `${L}:${d.filter(({ slot: $ }) => String($.label || "") === L).map(({ performer: $ }) => $ ? String(yt($)) : "").sort().join(",")}`).join("|");
      !l.has(P) && s.length < a && (l.add(P), s.push({
        assignments: W,
        description: d.map(({ slot: L, performer: $ }) => o.length ? `${L.label}: ${($ == null ? void 0 : $.name) || "Unassigned"}` : ($ == null ? void 0 : $.name) || "Unassigned").join(", ")
      }));
      return;
    }
    const f = e[h], E = [...d].reverse().find(({ slot: W }) => Ki(W) === Ki(f)), Y = E ? m.get(String(yt(E.performer))) : -1;
    for (const W of c[h]) {
      const P = t[W], L = yt(P);
      if (!(W < Y) && !(L == null || !i && g.has(String(L))) && (d.push({ slot: f, performer: P }), i || g.add(String(L)), p(h + 1, g, y + 1), i || g.delete(String(L)), d.pop(), s.length >= a))
        return;
    }
    d.push({ slot: f, performer: null }), p(h + 1, g, y), d.pop();
  }
  return p(0, /* @__PURE__ */ new Set(), 0), s;
}
function _i(e, t) {
  const n = Array(t).fill(-1);
  function o(i, a) {
    for (const s of e[i])
      if (!a.has(s) && (a.add(s), n[s] === -1 || o(n[s], a)))
        return n[s] = i, !0;
    return !1;
  }
  return e.reduce((i, a, s) => i + (o(s, /* @__PURE__ */ new Set()) ? 1 : 0), 0);
}
function Fd(e, t) {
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
      const m = [...new Set(e.map((p) => p.label || ""))].map((p) => `${p}:${a.filter((h) => (h.slot.label || "") === p).map((h) => h.performer.performerId).sort((h, g) => h - g).join(",")}`).join("|");
      i.has(m) || i.set(m, [...a]);
      return;
    }
    const c = e[l];
    for (const m of t)
      !o && d.has(m.performerId) || (u = c.genderHints) != null && u.length && !c.genderHints.some((p) => sn(p) === sn(m.gender)) || (a.push({ slot: c, performer: m }), o || d.add(m.performerId), s(l + 1, d), o || d.delete(m.performerId), a.pop());
  }
  return s(0, /* @__PURE__ */ new Set()), i.size === 1 ? [...i.values()][0] : null;
}
function Gd(e) {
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
function Bd(e, t, n = 20) {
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
function Kd(e) {
  return (e || []).flatMap((t) => t.markers.map((n) => ({
    segment: n.segment,
    laneKey: t.key,
    groupKey: t.segmentGroupId == null ? "ungrouped" : `group:${t.segmentGroupId}`,
    groupName: t.segmentGroupName || "Ungrouped",
    performers: t.performers || [],
    performerAssignments: t.performerAssignments || []
  })));
}
function _d(e) {
  return new Set((e || []).map((t) => t.groupKey)).size > 1;
}
function ja(e, t, n) {
  const o = yt, i = new Set((t || []).map(o)), a = new Set((n || []).map(sn));
  return [...new Map([...t || [], ...e || []].map((l) => [o(l), l])).values()].sort((l, d) => {
    const c = l.isVideoPerformer ?? i.has(o(l)), u = d.isVideoPerformer ?? i.has(o(d));
    if (c !== u) return u - c;
    const m = sn(l.gender || l.genderIdentity), p = sn(d.gender || d.genderIdentity), h = l.matchesGenderHint ?? a.has(m);
    return (d.matchesGenderHint ?? a.has(p)) - h || String(l.name).localeCompare(String(d.name)) || o(l) - o(d);
  });
}
function Fa() {
  return null;
}
function Ud(e) {
  return typeof e == "function" || typeof e == "object" && e !== null && "$$typeof" in e;
}
function Ga(e, t) {
  const n = e[t];
  return Ud(n) ? n : Fa;
}
const zd = Ga(mr, "ExtensionEntityActions"), Ba = Ga(mr, "ExtensionSelectionActions"), bn = Ba !== Fa, { useEffect: ve, useId: Ka, useLayoutEffect: Ui, useMemo: qe, useReducer: Hd, useRef: ge, useState: K, useSyncExternalStore: qd } = Do, r = Do.createElement, Wd = mr.PERFORMER_CRITERIA ?? [], Vd = typeof mr.useDocumentTitle == "function" ? mr.useDocumentTitle : () => {
}, _a = "/api/plugins/segment-studio", Jd = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function Ye(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(xn) || "{}");
    if (typeof t[e] == "string" && Jd.test(t[e])) return t[e];
    const n = $o();
    return t[e] = n, window.localStorage.setItem(xn, JSON.stringify(t)), n;
  } catch {
    return $o();
  }
}
function Qe(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(xn) || "{}");
    delete t[e], delete t[`${e}:discardMissingImage`], window.localStorage.setItem(xn, JSON.stringify(t));
  } catch {
  }
}
function Bo(e) {
  try {
    return JSON.parse(window.localStorage.getItem(xn) || "{}")[`${e}:discardMissingImage`] === !0;
  } catch {
    return !1;
  }
}
function Ko(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(xn) || "{}");
    t[`${e}:discardMissingImage`] = !0, window.localStorage.setItem(xn, JSON.stringify(t));
  } catch {
  }
}
function Yd(e) {
  try {
    return { parsed: !0, value: JSON.parse(e) };
  } catch {
    return { parsed: !1, value: null };
  }
}
function Qd(e, t) {
  return t != null && t.aborted ? Promise.reject(new DOMException("The request was aborted.", "AbortError")) : new Promise((n, o) => {
    const i = setTimeout(n, e);
    t == null || t.addEventListener("abort", () => {
      clearTimeout(i), o(new DOMException("The request was aborted.", "AbortError"));
    }, { once: !0 });
  });
}
async function re(e, t, n = 0) {
  var d;
  const o = await Oo(`${_a}${e}`, t);
  if (o.status === 204) return null;
  const i = await o.text(), a = Yd(i);
  if (!o.ok) {
    const c = new Error(((d = a.value) == null ? void 0 : d.error) || "Unable to load Segment Studio.");
    throw c.status = o.status, c.payload = a.value, c;
  }
  if (a.parsed) return a.value;
  if (String((t == null ? void 0 : t.method) || "GET").toUpperCase() === "GET" && n < 2)
    return await Qd(250 * (n + 1), t == null ? void 0 : t.signal), re(e, t, n + 1);
  const l = new Error("Segment Studio received an unexpected response. Reload and try again.");
  throw l.status = o.status, l;
}
async function Xd(e, t) {
  const n = await Oo(e, t);
  if (!n.ok) {
    const o = await n.json().catch(() => null);
    throw new Error((o == null ? void 0 : o.error) || (o == null ? void 0 : o.detail) || (o == null ? void 0 : o.title) || "Unable to load Cove data.");
  }
  return n.json();
}
async function Zd(e, t) {
  const n = String(e).startsWith("/api/") ? e : `${_a}${e}`, o = await Oo(n, t);
  if (!o.ok) {
    const i = await o.json().catch(() => null);
    throw new Error((i == null ? void 0 : i.error) || "Unable to download the Segment Studio artifact.");
  }
  return {
    blob: await o.blob(),
    fileName: ec(
      o.headers.get("Content-Disposition")
    )
  };
}
function ec(e, t = "segment-studio-ai-feedback.zip") {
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
function Fe(e) {
  if (e == null) return "—";
  const t = e < 0 ? "−" : "", n = Math.abs(e), o = Math.floor(n), i = Math.floor(o / 3600), a = Math.floor(o % 3600 / 60), s = o % 60, l = i > 0 ? `${i}:${String(a).padStart(2, "0")}:${String(s).padStart(2, "0")}` : `${a}:${String(s).padStart(2, "0")}`, d = Math.round((n - o) * 1e3);
  return `${t}${d > 0 ? `${l}.${String(d).padStart(3, "0")}` : l}`;
}
function $o() {
  return Jt();
}
function Jt() {
  const e = globalThis.crypto;
  if (typeof (e == null ? void 0 : e.randomUUID) == "function") return e.randomUUID();
  const t = e.getRandomValues(new Uint8Array(16));
  t[6] = t[6] & 15 | 64, t[8] = t[8] & 63 | 128;
  const n = Array.from(t, (o) => o.toString(16).padStart(2, "0")).join("");
  return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
}
function Ua(e, t) {
  return e.permissionFailureCount > 0 ? (t("You do not have permission to delete every affected segment."), !1) : (e.integrityWarnings || []).length > 0 ? (t("Repair the affected derivation data before deleting these segments."), !1) : !0;
}
function tc(e) {
  const t = Number(e.selectedSegmentCount) || 0, n = Number(e.dependentSegmentCount) || 0, o = Number(e.deletedSegmentCount) || t + n, i = Number(e.retainedSharedSegmentCount) || 0, a = Number(e.deferredRejectedSegmentCount) || 0, s = `${t} selected segment${t === 1 ? "" : "s"}`, l = n > 0 ? ` and ${n} dependent derived segment${n === 1 ? "" : "s"}` : "", d = i > 0 ? ` ${i} shared derived segment${i === 1 ? "" : "s"} will be kept.` : "", c = a > 0 ? ` ${a} feedback-protected rejected segment${a === 1 ? "" : "s"} will be kept until ${a === 1 ? "its" : "their"} AI feedback is exported.` : "";
  return !!window.confirm(
    `Permanently delete ${s}${l} (${o} total)?${d}${c} This cannot be undone.`
  );
}
function za(e, t) {
  const n = Array.isArray(e) ? e : [], o = Number(t), i = Number.isFinite(o) && o >= 0 ? Math.trunc(o) : n.length;
  return { sceneCount: new Set(n.map((s) => s == null ? void 0 : s.videoId).filter((s) => s != null)).size, segmentCount: i };
}
function nc(e, t) {
  const { sceneCount: n, segmentCount: o } = za(e, t);
  return `Permanently delete ${o} segment${o === 1 ? "" : "s"} from ${n} scene${n === 1 ? "" : "s"} in the recycling bin? This cannot be undone.`;
}
async function Ha(e, t) {
  const n = (e == null ? void 0 : e.items) || [], o = za(n, e == null ? void 0 : e.totalCount);
  if (o.segmentCount === 0)
    return { status: "empty", ...o };
  if (!(e != null && e.fingerprint))
    throw new Error("The recycling-bin fingerprint is unavailable. Reload and try again.");
  if (!window.confirm(nc(n, o.segmentCount)))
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
function zi({ children: e }) {
  return r("span", {
    className: "inline-flex rounded-full border border-border bg-muted/40 px-2 py-0.5 text-xs font-medium text-secondary"
  }, e);
}
const zt = {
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
function Km(e, t) {
  return {
    ...(zt[e] || zt.unreviewed).row,
    ...t ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px" } : {}
  };
}
function qa(e) {
  return { ...(zt[e] || zt.unreviewed).badge };
}
function Wa(e, t = !1) {
  return {
    backgroundColor: "var(--color-card)",
    ...e ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px" } : {},
    ...t ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 30 } : {}
  };
}
const Va = {
  complete: { label: "Slots filled", color: "rgb(34, 211, 238)", backgroundColor: "rgba(34, 211, 238, 0.14)" },
  partial: { label: "Slots partially filled", color: "rgb(192, 132, 252)", backgroundColor: "rgba(192, 132, 252, 0.14)" },
  empty: { label: "Slots empty", color: "rgb(251, 146, 60)", backgroundColor: "rgba(251, 146, 60, 0.14)" }
};
function rc(e, t, n = "not-applicable", o = !1) {
  const i = zt[e] || zt.unreviewed, a = e === "approved" ? "rgb(22, 163, 74)" : e === "rejected" ? "rgb(220, 38, 38)" : "rgb(234, 179, 8)", s = e !== "rejected" && (n === "empty" || n === "partial");
  return {
    borderColor: i.row.borderLeftColor,
    backgroundColor: a,
    ...s ? { boxShadow: "inset 0 0 0 2px rgb(253, 224, 71)" } : {},
    ...t ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px", zIndex: 20 } : {},
    ...o ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 25 } : {}
  };
}
function oc(e, t = !1) {
  const n = "rgb(20, 184, 166)";
  return {
    borderColor: n,
    backgroundColor: n,
    ...e ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px", zIndex: 20 } : {},
    ...t ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 25 } : {}
  };
}
function ic(e, t) {
  return e == null ? "4px" : `${Math.max(0, Number(t) || 0)}%`;
}
function ac(e) {
  return e % 2 === 0 ? "var(--color-surface)" : "color-mix(in srgb, var(--color-muted) 14%, var(--color-surface))";
}
function _o(e) {
  const t = typeof e == "string" ? e.trim() : "";
  return /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(t) ? t.slice(0, 7).toLowerCase() : null;
}
function sc(e) {
  return (e == null ? void 0 : e.id) == null ? "var(--color-border)" : _o(e.color) || "var(--color-accent)";
}
function lc(e, t, n = null) {
  const o = _o(n);
  return e ? {
    backgroundColor: t,
    boxShadow: "inset 3px 0 0 var(--color-accent), inset 0 0 16px color-mix(in srgb, var(--color-accent) 22%, transparent)"
  } : o ? { backgroundColor: t, boxShadow: `inset 3px 0 0 color-mix(in srgb, ${o} 55%, transparent)` } : { backgroundColor: t };
}
function Zr(e = !1, t = null) {
  return `color-mix(in srgb, ${_o(t) || "var(--color-accent)"} ${e ? 14 : 8}%, var(--color-surface))`;
}
function dc(e) {
  return 0.34375 + Math.max(0, Number(e) || 0) * 1.25;
}
function kn({ state: e, includeLabel: t = !0 }) {
  const n = zt[e] || zt.unreviewed;
  return r("span", {
    "aria-label": `Review state: ${e}`,
    className: "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
    style: qa(e)
  }, t ? `${n.symbol} ${e}` : n.symbol);
}
function cc(e, t = null) {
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
function _m(e, t) {
  var a, s, l;
  if (!t) return !1;
  const n = e.target, o = ((a = e.view) == null ? void 0 : a.document) ?? (n == null ? void 0 : n.ownerDocument), i = o == null ? void 0 : o.activeElement;
  return n === t || ((s = t.contains) == null ? void 0 : s.call(t, n)) || i === t || ((l = t.contains) == null ? void 0 : l.call(t, i)) || n === (o == null ? void 0 : o.body) && i === o.body;
}
function uc(e, t = document) {
  return !(e.defaultPrevented || cc(e.target, e.key) || t.querySelector("[role='dialog'], [role='listbox'], [role='menu'], [aria-modal='true']"));
}
function Um(e, t = document, n = !1, o = {}) {
  return uc(e, t) ? td(e, n, o) != null : !1;
}
function mc(e, t, n = null) {
  return !(!t || e instanceof Element && (t.contains(e) || n != null && n.contains(e)));
}
function Pt(e, { onCancel: t, onConfirm: n } = {}) {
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
function gc(e, t) {
  var o, i, a, s, l, d;
  if (e.key !== "Enter" || e.defaultPrevented || e.isComposing || (o = e.nativeEvent) != null && o.isComposing || e.keyCode === 229)
    return !1;
  const n = (a = (i = e.currentTarget) == null ? void 0 : i.querySelector) == null ? void 0 : a.call(i, "input");
  return !n || n.value.trim() !== String(t || "").trim() || (s = n.getAttribute) != null && s.call(n, "aria-activedescendant") ? !1 : !((d = (l = e.currentTarget).querySelector) != null && d.call(
    l,
    '[role="option"][aria-selected="true"], [role="option"][data-active="true"], [role="option"][data-highlighted="true"]'
  ));
}
function fc({ confirm: e, cancel: t, confirmReady: n }) {
  const o = n && e && !e.disabled ? e : t;
  return !o || o.disabled ? null : (o.focus({ preventScroll: !0 }), o);
}
function Uo({ confirmRef: e, cancelRef: t, confirmReady: n }) {
  ve(() => {
    const o = requestAnimationFrame(() => fc({
      confirm: e.current,
      cancel: t == null ? void 0 : t.current,
      confirmReady: n
    }));
    return () => cancelAnimationFrame(o);
  }, [n]);
}
function Yt(e) {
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
function Hi(e, t) {
  const n = Number(e == null ? void 0 : e.cursorSequence) || 0, o = Number(t) || 0, i = [...(e == null ? void 0 : e.actions) || []];
  return o < n ? i.filter((a) => a.sequence > o && a.sequence <= n).sort((a, s) => s.sequence - a.sequence).map((a) => ({ action: a, direction: "backward", state: a.beforeState })) : i.filter((a) => a.sequence > n && a.sequence <= o).sort((a, s) => a.sequence - s.sequence).map((a) => ({ action: a, direction: "forward", state: a.afterState }));
}
function zo(e, t = !0) {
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
function Pr(e, t = !0) {
  return {
    type: "segment",
    identity: zo(e, t),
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
function Ft(e, t = !0) {
  return {
    type: "segments",
    segments: (e || []).map((n) => ({
      identity: zo(n, t),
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
function Lr(e, t) {
  return {
    type: "incorrectExamples",
    collected: t,
    entries: (e || []).map(({ segment: n, result: o, example: i }) => ({
      exampleId: (o == null ? void 0 : o.exampleId) ?? (i == null ? void 0 : i.id) ?? null,
      originalIdentity: zo(n),
      collectedIdentity: {
        itemId: (o == null ? void 0 : o.itemId) ?? (i == null ? void 0 : i.itemId) ?? null,
        nativeSegmentId: (o == null ? void 0 : o.nativeSegmentId) ?? null,
        published: (o == null ? void 0 : o.nativeSegmentId) != null,
        revision: (o == null ? void 0 : o.revision) ?? null
      }
    }))
  };
}
function Wr(e) {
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
function Ja(e, t) {
  return (e || []).filter((n) => n.segmentId === t).sort((n, o) => n.sortOrder - o.sortOrder || String(n.slotDefinitionId).localeCompare(String(o.slotDefinitionId)));
}
function Ya(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e || []) {
    const o = t.get(n.segmentId);
    o ? o.push(n) : t.set(n.segmentId, [n]);
  }
  for (const n of t.values())
    n.sort((o, i) => o.sortOrder - i.sortOrder || String(o.slotDefinitionId).localeCompare(String(i.slotDefinitionId)));
  return t;
}
function Ho(e) {
  if (!(e != null && e.length)) return "not-applicable";
  const t = e.filter((n) => Number(n.performerId) > 0).length;
  return t === 0 ? "empty" : t === e.length ? "complete" : "partial";
}
function pc(e, t) {
  const n = (t || []).map((i) => Ja(e, i.id));
  if (n.length === 0 || n.some((i) => i.length === 0)) return null;
  const o = (i) => i.map((a) => JSON.stringify({
    label: Lt(a),
    genderHints: [...a.genderHints || []].sort(),
    allowSamePerformerInMultipleSlots: a.allowSamePerformerInMultipleSlots === !0
  })).join("|");
  return n.every((i) => o(i) === o(n[0])) ? n : null;
}
function yc(e, t) {
  return new Set((t || []).map((n) => n.tagId)).size !== 1 ? null : pc(e, t);
}
function bc({ mergeable: e, reviewable: t, tagEditable: n = !1, slotsEditable: o }) {
  const i = [
    e ? "merged (R)" : null,
    n ? "retagged (Q)" : null,
    t ? "approved (Z)" : null,
    t ? "rejected (X)" : null,
    o ? "assigned performers (G)" : null
  ].filter(Boolean);
  return i.length === 0 ? "Choose one segment to edit it." : i.length === 1 ? `Selected segments can be ${i[0]}.` : `Selected segments can be ${i.slice(0, -1).join(", ")} or ${i.at(-1)}.`;
}
function zm(e, t) {
  return Ho(Ja(e, t));
}
function Lt(e) {
  return String((e == null ? void 0 : e.label) || "").trim() || `Slot ${Math.max(0, Number(e == null ? void 0 : e.sortOrder) || 0) + 1}`;
}
function hc(e, t) {
  const n = (d) => Lt(d).trim().toLocaleLowerCase().replaceAll(/\s+/g, " "), o = (d, c) => (Number(d.sortOrder) || 0) - (Number(c.sortOrder) || 0) || String(d.id).localeCompare(String(c.id)), i = (d) => {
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
    const m = [...c].sort(o), p = [...u].sort(o);
    m.forEach((h, g) => l.push({
      sourceSlotDefinitionId: h.id,
      derivedSlotDefinitionId: p[g].id
    }));
  }
  return l;
}
function vc(e, t, n) {
  if (!e || (e.slotMappings || []).length > 0)
    return e;
  const o = hc(t, n);
  return o.length === 0 ? e : { ...e, slotMappings: o };
}
function jr(e, t, n, o) {
  var s;
  const i = (s = t == null ? void 0 : t[n]) == null ? void 0 : s[o], a = new Set((t || []).filter((l, d) => d !== n).map((l) => l[o]).filter(Boolean));
  return (e || []).filter((l) => l.id === i || !a.has(l.id));
}
function Sc(e) {
  const t = Lt(e), n = Number(e == null ? void 0 : e.performerId), o = n > 0, i = String((e == null ? void 0 : e.performerName) || "").trim(), a = o ? i || `Performer ${n}` : "Unfilled", s = ((e == null ? void 0 : e.genderHints) || []).map(eo).filter(Boolean);
  return {
    label: t,
    performer: a,
    filled: o,
    title: `${t}${s.length ? ` (${s.join("/")})` : ""}: ${a}`
  };
}
function eo(e) {
  const t = String(e || "").trim().toLowerCase().replaceAll("_", " ");
  return t ? `${t[0].toUpperCase()}${t.slice(1)}` : "";
}
function Vr(e) {
  const t = { unreviewed: 0, approved: 0, rejected: 0 };
  for (const n of e)
    Object.hasOwn(t, n.reviewState) && (t[n.reviewState] += 1);
  return t;
}
function qi(e) {
  const t = [], n = [...e.segments].sort((a, s) => a.startSec - s.startSec || a.id - s.id).map((a) => {
    const s = Number(a.startSec) || 0, l = a.endSec == null ? s : Number(a.endSec), d = Number.isFinite(l) ? Math.max(s, l) : s;
    let c = t.findIndex((u) => u.end <= s && u.start !== s);
    return c < 0 && (c = t.length), t[c] = { start: s, end: d }, { segment: a, track: c };
  }), { segments: o, ...i } = e;
  return {
    ...i,
    markers: n,
    counts: Vr(o),
    trackCount: Math.max(1, t.length)
  };
}
function xc(e) {
  const t = e.map(Lt), n = /* @__PURE__ */ new Map();
  for (const i of t) n.set(i, (n.get(i) || 0) + 1);
  const o = /* @__PURE__ */ new Map();
  return new Map(e.map((i, a) => {
    const s = t[a], l = (o.get(s) || 0) + 1;
    return o.set(s, l), [String(i.slotDefinitionId), n.get(s) > 1 ? `${s} ${l}` : s];
  }));
}
function kc(e, t) {
  const n = e.segments.map((l) => {
    const d = t.get(l.id) || [], u = d.length > 0 && d.every((m) => Number(m.performerId) > 0) ? d.map((m) => `${m.slotDefinitionId}:${Number(m.performerId)}`).join("|") : null;
    return { segment: l, slots: d, signature: u };
  }), o = [...new Set(n.map((l) => l.signature).filter(Boolean))];
  if (o.length === 0)
    return [qi({ ...e, performerLabel: null, performers: [], performerAssignments: [] })];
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
        const c = xc(l.slots), u = l.slots.filter((y) => !a.has(String(y.slotDefinitionId))), m = o.length === 1 ? l.slots : u, p = m.map((y) => `${c.get(String(y.slotDefinitionId))} · ${y.performerName || `Performer ${y.performerId}`}`).join(" · "), h = [...new Map(m.map((y) => [
          Number(y.performerId),
          { id: Number(y.performerId), name: y.performerName || `Performer ${y.performerId}` }
        ])).values()], g = l.slots.map((y) => ({
          slotDefinitionId: String(y.slotDefinitionId),
          label: c.get(String(y.slotDefinitionId)),
          performer: {
            id: Number(y.performerId),
            name: y.performerName || `Performer ${y.performerId}`
          }
        }));
        s.set(d, {
          ...e,
          key: `${e.key}:performers:${d}`,
          performerLabel: p,
          performers: h,
          performerAssignments: g,
          segments: []
        });
      }
    s.get(d).segments.push(l.segment);
  }
  return [...s.values()].sort((l, d) => +(l.performerLabel === "Unfilled performer slots") - +(d.performerLabel === "Unfilled performer slots") || l.performerLabel.localeCompare(d.performerLabel) || l.key.localeCompare(d.key)).map(qi);
}
function Sn(e, t = [], n = []) {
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
  }) || s.key.localeCompare(l.key)).flatMap((s) => kc(s, a));
}
function qo(e) {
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
    for (const s of At)
      a.counts[s] += Number((n = o.counts) == null ? void 0 : n[s]) || 0;
  }
  return t;
}
function Qa(e) {
  return (e || []).some((t) => t.id != null);
}
const wc = {
  group: 38,
  lane: 33,
  segment: 41
};
function Nc(e, t = []) {
  const n = new Set(t || []), o = [];
  let i = 0;
  const a = (s) => {
    const l = wc[s.kind];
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
function Xa(e, t, n, o = 240) {
  const i = Math.max(0, Number(t) - o), a = Math.max(i, Number(t) + Math.max(0, Number(n)) + o);
  return (e || []).filter((s) => s.top + s.height >= i && s.top <= a);
}
function Ic(e, t = [], n = !0) {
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
function Cc(e, t) {
  const n = new Set(t || []), o = (e || []).map((i) => {
    const a = (i.markers || []).filter(({ segment: s }) => n.has(s.id));
    return a.length === 0 ? null : {
      ...i,
      selectedCount: a.length,
      counts: Vr(a.map(({ segment: s }) => s)),
      markers: a
    };
  }).filter(Boolean);
  return qo(o).map((i) => {
    const a = i.lanes.flatMap((s) => s.markers.map(({ segment: l }) => l));
    return {
      ...i,
      selectedCount: a.length,
      counts: Vr(a)
    };
  });
}
function Za(e, { nativeOnly: t = !1 } = {}) {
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
function Wi(e, t) {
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
function cn(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => t === "ungrouped" || /^group:\d+$/.test(t)))] : [];
}
function pr(e) {
  return e.performerLabel && e.performerLabel !== "Unfilled performer slots" ? `${e.label} · ${e.performerLabel}` : e.label;
}
function $c(e) {
  return String(e || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((t) => {
    var n;
    return (n = t[0]) == null ? void 0 : n.toUpperCase();
  }).join("") || "?";
}
function yr({ performer: e, compact: t = !1, tooltip: n = null }) {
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
    }, o ? $c(e.name) : "—"),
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
function es({ assignments: e, className: t = "" }) {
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
      r(yr, {
        key: `${n.key}:avatar`,
        performer: n.performer
      })
    ];
  }));
}
function to({ performers: e, performerAssignments: t, interactive: n = !0 }) {
  const o = ge(null), i = `performer-slots-${Ka()}`, [a, s] = K(null);
  function l() {
    var h;
    const c = (h = o.current) == null ? void 0 : h.getBoundingClientRect();
    if (!c) return;
    const u = Math.max(0, Math.min(256, window.innerWidth - 16)), m = Math.min(window.innerHeight - 16, Math.max(48, ((t == null ? void 0 : t.length) || 0) * 36 + 16)), p = window.innerHeight - c.bottom;
    s({
      left: Math.max(8, Math.min(window.innerWidth - u - 8, c.right - u)),
      top: p >= m + 8 ? c.bottom + 4 : Math.max(8, c.top - m - 4),
      width: u
    });
  }
  ve(() => {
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
    ...e.slice(0, 3).map((c) => r(yr, {
      key: c.id,
      performer: c,
      compact: !0
    })),
    a ? dl(r("span", {
      id: i,
      role: "tooltip",
      className: "pointer-events-none fixed z-[100] overflow-y-auto rounded-md border border-border bg-card p-2 text-left shadow-xl",
      style: { ...a, maxHeight: "calc(100vh - 1rem)" }
    }, r(es, {
      assignments: (t || []).map((c) => ({
        ...c,
        key: c.slotDefinitionId
      }))
    })), document.body) : null
  ]) : r("span", {
    className: "ml-auto flex shrink-0 -space-x-1",
    "aria-label": d,
    title: d
  }, e.slice(0, 3).map((c) => r(yr, {
    key: c.id,
    performer: c,
    compact: !0
  })));
}
function Tc(e, t) {
  const n = new Set(cn(t));
  return (e || []).filter((o) => !n.has(o.segmentGroupId == null ? "ungrouped" : `group:${o.segmentGroupId}`));
}
function ts(e, t) {
  return t ? cn(e).filter((n) => n !== t) : cn(e);
}
function Rc(e, t) {
  const n = cn(t), o = new Set(cn(e));
  return n.length > 0 && n.every((i) => o.has(i)) ? [] : n;
}
function Ut(e, t) {
  const n = (e || []).find((o) => o.markers.some((i) => i.segment.id === t));
  return n ? n.segmentGroupId == null ? "ungrouped" : `group:${n.segmentGroupId}` : null;
}
function Vi(e, t, n) {
  const o = Number(n);
  if (!Number.isFinite(o)) return 0;
  const i = (l) => {
    const d = Number(l.segment.startSec) || 0, c = l.segment.endSec == null ? d : Number(l.segment.endSec), u = Number.isFinite(c) && c >= d ? c : d, m = d <= o && u >= o, p = m ? 0 : Math.min(Math.abs(o - d), Math.abs(o - u));
    return { contains: m, distance: p, duration: u - d, start: d };
  }, a = i(e), s = i(t);
  return Number(s.contains) - Number(a.contains) || (a.contains && s.contains ? s.duration - a.duration : a.distance - s.distance) || a.start - s.start || e.segment.id - t.segment.id;
}
function To(e, t, n, o = null) {
  var u, m, p, h, g, y;
  const i = e.findIndex((x) => x.markers.some((N) => N.segment.id === t));
  if (i < 0) {
    const x = [...((u = e[0]) == null ? void 0 : u.markers) || []];
    return o != null && Number.isFinite(Number(o)) && x.sort((N, f) => Vi(N, f, o)), ((m = x[0]) == null ? void 0 : m.segment) ?? null;
  }
  const a = e[i], s = a.markers.findIndex((x) => x.segment.id === t);
  if (n === "left" || n === "right") {
    const x = n === "left" ? -1 : 1, N = Math.min(a.markers.length - 1, Math.max(0, s + x));
    return ((p = a.markers[N]) == null ? void 0 : p.segment) ?? null;
  }
  const l = Math.min(e.length - 1, Math.max(0, i + (n === "up" ? -1 : 1))), d = Number((h = a.markers[s]) == null ? void 0 : h.segment.startSec) || 0, c = o != null && Number.isFinite(Number(o));
  return l === i ? ((g = a.markers[s]) == null ? void 0 : g.segment) ?? null : ((y = [...e[l].markers].sort(c ? (x, N) => Vi(x, N, Number(o)) : (x, N) => Math.abs(x.segment.startSec - d) - Math.abs(N.segment.startSec - d) || x.segment.startSec - N.segment.startSec || x.segment.id - N.segment.id)[0]) == null ? void 0 : y.segment) ?? null;
}
function Ec(e, t, n) {
  const o = (e || []).find((a) => a.markers.some((s) => s.segment.id === t));
  if (!o) return null;
  const i = To([o], t, n);
  return i ? { segment: i, segmentIds: o.markers.map((a) => a.segment.id) } : null;
}
function Mc(e, t, n) {
  if (!Array.isArray(e) || e.length === 0) return null;
  const o = e.indexOf(t);
  return o < 0 ? e[0] : e[Math.min(e.length - 1, Math.max(0, o + n))];
}
function Ac(e, t, n) {
  return !Array.isArray(e) || e.length === 0 ? null : e.includes(t) ? t : e.includes(n) ? n : e[0];
}
function Dc(e, t) {
  const n = Number(e);
  if (!Number.isFinite(n)) return [];
  const o = t == null ? null : Number(t);
  if (!Number.isFinite(o) || o <= n) return [Qi(n)];
  const i = o - n, a = i < 30 ? [4] : i < 60 ? [4, 20] : i < 120 ? [4, 20, 50] : [4, 20, 50, 100], s = Math.max(n, o - 1e-3);
  return [...new Set(a.map((l) => Qi(Math.min(s, n + l))))];
}
function Oc(e, t) {
  const n = Array.isArray(e) ? e.filter(Boolean) : [], o = new Set(
    (Array.isArray(t) ? t : []).map((s) => s == null ? void 0 : s.itemId).filter((s) => s != null)
  ), i = (s) => (s == null ? void 0 : s.itemId) != null && o.has(s.itemId);
  return {
    action: n.length > 0 && n.every(i) ? "remove" : "collect",
    segments: n
  };
}
function Pc(e, t) {
  return (t == null ? void 0 : t.collected) === (e === "collect");
}
function ln(e, t) {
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
    const p = Number(u);
    if (n.has(p) && !o.has(p)) continue;
    const h = o.get(p) ?? p;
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
function Ji(e, t, n) {
  const o = Array.isArray(e) ? e : [];
  if (!n) return o;
  const i = new Set(
    (Array.isArray(t) ? t : []).map((a) => a == null ? void 0 : a.itemId).filter((a) => a != null)
  );
  return i.size === 0 ? o : o.filter((a) => (a == null ? void 0 : a.itemId) == null || !i.has(a.itemId));
}
function Lc(e) {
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
async function jc(e, t) {
  if (!Array.isArray(t) || t.length === 0)
    throw new Error("Collect at least one incorrect example before exporting.");
  const n = document.createElement("video");
  n.preload = "auto", n.muted = !0, n.playsInline = !0, n.style.cssText = "position:fixed;width:1px;height:1px;left:-10000px;top:-10000px;opacity:0;pointer-events:none", document.body.append(n);
  try {
    if (n.src = `/api/stream/video/${encodeURIComponent(e)}`, await Yi(n, "loadeddata"), !n.videoWidth || !n.videoHeight)
      throw new Error("The video has no decodable image frames.");
    const o = document.createElement("canvas");
    o.width = n.videoWidth, o.height = n.videoHeight;
    const i = o.getContext("2d");
    if (!i)
      throw new Error("This browser cannot capture video frames.");
    const a = [], s = [];
    for (const [l, d] of t.entries()) {
      const c = [], u = Dc(
        d.startSec,
        d.endSec
      );
      for (const [m, p] of u.entries()) {
        Math.abs(n.currentTime - p) > 5e-4 && (n.currentTime = p, await Yi(n, "seeked")), i.drawImage(n, 0, 0, o.width, o.height);
        const h = await Fc(o), g = `example-${l + 1}-frame-${m + 1}`;
        c.push({ fieldName: g, timestampSec: p }), s.push({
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
function Yi(e, t) {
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
function Fc(e) {
  return new Promise((t, n) => {
    e.toBlob(
      (o) => o ? t(o) : n(new Error("The browser could not encode a JPEG frame.")),
      "image/jpeg",
      0.95
    );
  });
}
function Qi(e) {
  return Math.round(e * 1e3) / 1e3;
}
function Hm(e, t, n) {
  const o = new Set(t || []);
  return {
    ...e,
    segments: (e.segments || []).map((i) => o.has(i.id) ? { ...i, ...n } : i).sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function Gc(e, t) {
  return {
    ...e,
    segments: [...e.segments || [], t].sort((n, o) => n.startSec - o.startSec || n.id - o.id)
  };
}
function qm(e, t) {
  const n = new Set(t || []);
  return {
    ...e,
    segments: (e.segments || []).filter((o) => !n.has(o.id))
  };
}
function Wm(e, t, n) {
  const o = new Map((t || []).map((i) => [i.id, i]));
  return {
    ...e,
    segments: (e.segments || []).map((i) => {
      const a = o.get(i.id);
      return a ? n.reduce((s, l) => ({ ...s, [l]: a[l] }), i) : i;
    }).sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function Vm(e, t) {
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
function ho(e, t) {
  const n = e.performerSlots || [], o = e.performerSlotRevisions || {};
  if (!n.some((s) => s.segmentId === t) && !(t in o)) return e;
  const { [t]: i, ...a } = o;
  return {
    ...e,
    performerSlots: n.filter((s) => s.segmentId !== t),
    performerSlotRevisions: a
  };
}
function Bc(e, t) {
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
function no(e, t) {
  return (e || []).some((n) => (t || []).some((o) => Un(n, o)));
}
function pt(e) {
  return { id: e.id, itemId: e.itemId ?? null, nativeSegmentId: e.nativeSegmentId ?? null };
}
function ns(e, t) {
  return (e || []).find((n) => Un(t, n)) || null;
}
function rs(e) {
  var t;
  return ((t = e.running) == null ? void 0 : t.lockId) ?? null;
}
function Kc(e, t) {
  var n;
  return ((n = e.running) == null ? void 0 : n.kind) === t;
}
function Jm(e) {
  return e.running != null || e.queued.length > 0;
}
const _c = /* @__PURE__ */ new Set(["segment", "split", "create", "duplicate", "review", "held-tag"]);
function Wo(e) {
  return e.running ? [e.running, ...e.queued] : e.queued;
}
function Ro(e) {
  return Wo(e).some((t) => t.kind === "create" || t.kind === "duplicate");
}
function Fn(e) {
  return Wo(e).some((t) => !_c.has(t.kind));
}
function Ur(e) {
  return e != null && e.itemId == null && e.nativeSegmentId == null && e.id < 0;
}
function Uc(e, t) {
  if (Fn(e) || (t || []).some(Ur)) return !0;
  const n = (t || []).map(pt);
  return Wo(e).some((o) => no(o.targets, n));
}
const Xi = Object.freeze({ running: null, queued: Object.freeze([]), lastFailure: null });
function Fr(e) {
  return Object.freeze({
    id: e.id,
    kind: e.kind,
    lockId: e.lockId,
    targets: e.targets,
    exclusive: e.exclusive,
    meta: e.meta
  });
}
function zc({ getContext: e = () => ({}), drainAfterSettle: t = !0 } = {}) {
  let n = 1, o = null, i = [], a = null, s = !1, l = 0, d = 0;
  const c = () => !t && d < l, u = /* @__PURE__ */ new Map();
  let m = Xi;
  const p = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set();
  let g = [];
  function y() {
    m = o == null && i.length === 0 && a == null ? Xi : Object.freeze({
      running: o ? Fr(o) : null,
      queued: Object.freeze(i.map(Fr)),
      lastFailure: a
    });
    for (const k of [...h]) k();
    if (o == null && i.length === 0) {
      const k = g;
      g = [];
      for (const D of k) D();
    }
  }
  function x(k, D) {
    p.set(k.id, D.status), k.resolve(D);
  }
  function N(k) {
    if (k.dependsOn == null) return "met";
    const D = p.get(k.dependsOn);
    return D === "fulfilled" ? "met" : D != null ? "failed" : "pending";
  }
  function f(k) {
    o = k;
    const D = { ...e(), taskId: k.id, targets: k.targets };
    D.resolveTargets = () => k.targets.map((_) => ns(D.segments, _)).filter(Boolean), y();
    let G;
    try {
      G = k.run(D);
    } catch (_) {
      G = Promise.reject(_);
    }
    Promise.resolve(G).then(
      (_) => E(k, { status: "fulfilled", value: _ }),
      (_) => E(k, { status: "rejected", error: _ })
    );
  }
  function E(k, D) {
    k.settled || (k.settled = !0, x(k, D), !s && (o = null, D.status === "rejected" && (a = Object.freeze({ id: k.id, kind: k.kind, error: D.error })), y(), l += 1, t && Y()));
  }
  function Y() {
    if (s || o != null || c()) return;
    let k = !1;
    for (let D = 0; D < i.length; D += 1) {
      const G = i[D], _ = N(G);
      if (_ === "failed") {
        i = i.filter((T) => T !== G), x(G, { status: "dropped", reason: "dependency-failed" }), k = !0, D -= 1;
        continue;
      }
      if (_ !== "pending" && !(G.exclusive && D > 0) && !i.slice(0, D).some((T) => no(T.targets, G.targets)) && !(G.ready && !G.ready(e(), Fr(G)))) {
        i = i.filter((T) => T !== G), f(G);
        return;
      }
    }
    k && y();
  }
  function W(k) {
    if (s || (o == null ? void 0 : o.exclusive) || i.some((H) => H.exclusive) || o != null && k.whenBusy !== "enqueue" || k.exclusive && (o != null || i.length > 0 || c())) return null;
    let G;
    const _ = new Promise((H) => {
      G = H;
    }), T = {
      id: n++,
      kind: k.kind,
      // Every running task holds the editor; -1 stands for "not tied to one segment".
      lockId: k.lockId ?? -1,
      targets: Object.freeze((k.targets || []).map(L)),
      exclusive: k.exclusive === !0,
      dependsOn: k.dependsOn ?? null,
      ready: k.ready || null,
      meta: k.meta ?? null,
      run: k.run,
      resolve: G
    };
    return i = [...i, T], y(), Y(), { id: T.id, done: _ };
  }
  function P(k = {}) {
    let D = null;
    const G = W({
      ...k,
      whenBusy: "reject",
      run: () => new Promise((T) => {
        D = T;
      })
    });
    if (!G) return null;
    if (D == null)
      return S((T) => T.id === G.id), null;
    let _ = !1;
    return () => {
      _ || (_ = !0, D(), (o == null ? void 0 : o.id) === G.id && E(o, { status: "fulfilled", value: void 0 }));
    };
  }
  function L(k) {
    return (k == null ? void 0 : k.id) == null || k.itemId != null || k.nativeSegmentId != null ? k : u.get(k.id) || k;
  }
  function $(k, D) {
    u.set(k, { ...D });
    let G = !1;
    for (const _ of i)
      _.targets.some((T) => T.id === k && T.itemId == null && T.nativeSegmentId == null) && (_.targets = Object.freeze(_.targets.map((T) => T.id === k ? { ...D } : T)), G = !0);
    return G && y(), G;
  }
  function S(k) {
    const D = i.filter((G) => k(Fr(G)));
    if (D.length === 0) return 0;
    i = i.filter((G) => !D.includes(G));
    for (const G of D) x(G, { status: "cancelled" });
    return y(), Y(), D.length;
  }
  return {
    enqueue: W,
    acquire: P,
    cancel: S,
    retarget: $,
    stableIdentity: L,
    // The host reads `settledCount()` while rendering and reports it here once that render commits.
    settledCount: () => l,
    markCommitted(k = l) {
      d = Math.max(d, k);
    },
    poke: () => Y(),
    subscribe(k) {
      return h.add(k), () => h.delete(k);
    },
    getSnapshot: () => m,
    whenIdle() {
      return o == null && i.length === 0 ? Promise.resolve() : new Promise((k) => g.push(k));
    },
    dispose() {
      if (s) return;
      const k = i;
      i = [], s = !0;
      for (const G of k) x(G, { status: "cancelled" });
      h.clear();
      const D = g;
      g = [];
      for (const G of D) G();
    }
  };
}
let Hc = 1;
function Mt() {
  return `pending-${Hc++}`;
}
function qc(e) {
  return e.sort((t, n) => t.startSec - n.startSec || t.id - n.id);
}
function zr(e, t) {
  return (t || []).some((n) => Un(n, e));
}
function Wc(e, t) {
  return [...e || [], {
    id: t.id ?? Mt(),
    taskId: t.taskId ?? null,
    op: t.op,
    targets: t.targets || (t.segment ? [{ id: t.segment.id }] : []),
    values: t.values || null,
    segment: t.segment || null,
    meta: t.meta || null,
    settled: !1
  }];
}
function os(e, t) {
  return t && (e || []).find((n) => {
    var o;
    return ((o = n.meta) == null ? void 0 : o.kind) === "held-tag" && !n.settled && zr(t, n.targets);
  }) || null;
}
function Vc(e) {
  return (e || []).filter((t) => t.op === "insert" && !t.settled).map((t) => t.segment);
}
function is(e, t) {
  return e.id === t || e.taskId != null && e.taskId === t;
}
function as(e, t) {
  const n = (e || []).filter((o) => !is(o, t));
  return n.length === (e || []).length ? e : n;
}
function ss(e, t) {
  let n = !1;
  const o = (e || []).map((i) => i.settled || !is(i, t) ? i : (n = !0, { ...i, settled: !0, settledDetail: null }));
  return n ? o : e;
}
function Jc(e, t, n) {
  let o = !1;
  const i = (e || []).map((a) => a.targets.some((s) => s.id === t && s.itemId == null && s.nativeSegmentId == null) ? (o = !0, {
    ...a,
    targets: a.targets.map((s) => s.id === t ? { ...n } : s)
  }) : a);
  return o ? i : e;
}
function Vo(e, t) {
  if (!t || t.length === 0) return e;
  let n = [...e || []];
  for (const o of t)
    if (o.op === "insert")
      n.some((i) => Un(o.segment, i)) || n.push(o.segment);
    else if (o.op === "patch")
      n = n.map((i) => zr(i, o.targets) ? { ...i, ...o.values } : i);
    else if (o.op === "remove")
      n = n.filter((i) => !zr(i, o.targets));
    else if (o.op === "merge") {
      const [i, ...a] = o.targets;
      n = n.filter((s) => !zr(s, a)).map((s) => Un(i, s) ? { ...s, ...o.values } : s);
    }
  return qc(n);
}
function ls(e, t) {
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
function Yc(e, t, n) {
  return n ? as(e, t) : ss(e, t);
}
function Qc(e, t) {
  switch (t.type) {
    case "confirm":
      return Yc(e, t.key, t.applied);
    case "add":
      return Wc(e, t.entry);
    case "discard":
      return as(e, t.key);
    case "settle":
      return ss(e, t.key);
    case "retarget":
      return Jc(e, t.temporaryId, t.identity);
    case "prune":
      return ls(e, t.detail);
    case "reset":
      return [];
    default:
      return e;
  }
}
function Zi(e, t, n) {
  return t.tagId !== e.tagId || t.reviewState != null && t.reviewState !== e.reviewState;
}
function Xc(e) {
  const { acquireSaveLock: t, compatibilityMode: n, getRequestedSelectionId: o, dispatchPendingChanges: i, displayedSelectedSegment: a, enqueueSave: s, getSaveQueueSnapshot: l, pendingChanges: d, retargetSaveTasks: c, currentTime: u, detail: m, editorFilters: p, endInput: h, hideDerivedSegments: g, historyRef: y, mediaDuration: x, onConflict: N, onDetailChange: f, onReload: E, optimisticSegmentIdRef: Y, pendingDuplicateRef: W, pendingFirstSegmentStartSecRef: P, pendingTagEditSegmentIdRef: L, performerSlots: $, replaceSegmentSelection: S, savingSegmentId: k, segments: D, selectedSegment: G, selectedSegmentIdRef: _, selectedSegments: T, selectionAnchorIdRef: H, selectionRangeBaseIdsRef: V, setCreatingSegmentId: j, setEditorFilters: X, setFirstSegmentTagOpen: le, setHideDerivedSegments: ie, setHistory: xe, setHistoryOpen: ce, setPublishApprovedError: De, setSaveMessage: he, setSelectedSegmentGroupKey: ae, setSelectedSegmentId: ee, setSelectedSegmentIds: fe, setTagEditing: ke, startInput: Se, tagEditingRef: U, timelineDuration: pe, video: de } = e;
  function w(v) {
    y.current = v || Zt, xe(y.current);
  }
  async function F(v, R, ne, se, J = null) {
    var je;
    try {
      const Re = await re(`/videos/${de.id}/history/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedRevision: y.current.revision,
          kind: v,
          label: R,
          beforeState: ne,
          afterState: se,
          receiptId: J
        })
      });
      return w(Re), !0;
    } catch (Re) {
      return Re.status === 409 && ((je = Re.payload) != null && je.current) && w(Re.payload.current), he("The change saved, but editor history could not be updated."), !1;
    }
  }
  async function A(v, R, ne = !0, se = null, J = !1, je = R, Re = !0) {
    if (!v || Ur(v) || Fn(l())) return null;
    const [Te = v] = Vo([v], (d || []).filter((ot) => ot.op !== "insert")), Pe = Object.fromEntries(Object.entries(R).filter(([ot, Le]) => Le !== Te[ot])), Ue = J ? Mt() : null, gt = o == null ? void 0 : o();
    Ue && i({
      type: "add",
      entry: {
        id: Ue,
        op: "patch",
        targets: [pt(v)],
        values: je === R ? Pe : je
      }
    });
    const Ge = s({
      kind: "segment",
      lockId: v.id,
      targets: [pt(v)],
      whenBusy: "enqueue",
      // Save against the segment as it is when the task runs, so a save queued behind another
      // save of the same segment sends that save's revision.
      run: (ot) => {
        const [Le] = ot.resolveTargets();
        if (!Le)
          return Ue && i({ type: "discard", key: Ue }), he("The segment changed before its save could run."), null;
        const rt = Object.fromEntries(Object.keys(R).map((xt) => [xt, Le[xt]]));
        return I(Le, { ...rt, ...Pe }, {
          recordHistory: ne,
          historyLabel: se,
          pendingChangeId: Ue,
          restoreSelectionOnFailure: Re,
          requestedSelectionId: gt
        });
      }
    });
    if (!Ge)
      return Ue && i({ type: "discard", key: Ue }), null;
    const ft = await Ge.done;
    return ft.status !== "fulfilled" ? (Ue && i({ type: "discard", key: Ue }), null) : ft.value ?? null;
  }
  async function I(v, R, {
    recordHistory: ne = !0,
    historyLabel: se = null,
    optimisticValues: J = null,
    pendingChangeId: je = null,
    restoreSelectionOnFailure: Re = !0,
    // The selection when the edit was requested, which a queued save captures before it waits.
    requestedSelectionId: Te = o == null ? void 0 : o(),
    onReload: Pe = E,
    onConflict: Ue = N
  } = {}) {
    var xt;
    const gt = T.map((lt) => lt.id), Ge = (G == null ? void 0 : G.id) ?? _.current, ft = ne && !n ? Jt() : null;
    he(ne ? "Saving directly to Cove…" : "Restoring history…");
    const ot = je ?? (J ? Mt() : null);
    J && !je && i({
      type: "add",
      entry: { id: ot, op: "patch", targets: [pt(v)], values: J }
    });
    const Le = (lt) => {
      ot && i({ type: "confirm", key: ot, applied: lt });
    }, rt = async (lt) => {
      if (lt) {
        f((ht) => ln(ht, lt), de.id), Le(!0);
        return;
      }
      Le(await Pe() != null);
    };
    try {
      if (n && v.nativeSegmentId == null && v.itemId != null) {
        const it = `draft-update:${de.id}:${v.itemId}:${v.revision}:${R.tagId}:${R.startSec}:${R.endSec ?? "open"}:${R.reviewState ?? v.reviewState}`, z = await re(`/videos/${de.id}/drafts/${v.itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(it),
            expectedRevision: v.revision,
            startSec: R.startSec,
            endSec: R.endSec,
            tagId: R.tagId,
            reviewState: R.reviewState
          })
        });
        Qe(it), z.performerSlots != null && f((me) => Bn(me, v.id, z.performerSlots, z.performerSlotRevision), de.id);
        const Z = {
          ...v,
          ...z.draft,
          id: v.id,
          itemId: v.itemId
        };
        return ne && await F(
          "segment.update",
          se || "Changed segment",
          Pr(v, n),
          Pr(
            Z,
            n
          )
        ), Zi(v, R, n) ? await rt(z.editorDelta) : (f((me) => ({
          ...me,
          approvedSetVersion: z.approvedSetVersion || me.approvedSetVersion,
          segments: (me.segments || []).map((be) => be.id === v.id ? Z : be).sort((be, ye) => be.startSec - ye.startSec || be.id - ye.id)
        }), de.id), Le(!0)), he(((xt = z.draft) == null ? void 0 : xt.reviewState) === "approved" ? "Approved draft saved" : "Draft saved"), Z;
      }
      const { editorDelta: lt, ...ht } = await re(`/videos/${de.id}/segments/${v.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...R,
          expectedUpdatedAt: v.updatedAt,
          historyReceiptId: ft
        })
      }), Ze = {
        ...v,
        ...ht,
        reviewState: R.reviewState ?? v.reviewState
      };
      return Zi(v, R, n) ? await rt(lt) : (f((it) => ({
        ...it,
        segments: (it.segments || []).map((z) => z.id === v.id ? Ze : z).sort((z, Z) => z.startSec - Z.startSec || z.id - Z.id)
      }), de.id), Le(!0)), ne && await F(
        "segment.update",
        se || "Changed segment",
        Pr(v, n),
        Pr(
          Ze,
          n
        ),
        ft
      ), he(ne ? "Saved to Cove" : "History restored"), Ze;
    } catch (lt) {
      return ot && i({ type: "discard", key: ot }), ot && Re && (o == null || o() === Te) && (fe(gt), ee(Ge), H.current = Ge, V.current = []), lt.status === 409 ? (he("Conflict — loading the latest segment…"), await Ue()) : he(lt.message || "Unable to save the segment."), null;
    }
  }
  async function b() {
    if (!n) return !1;
    const v = D.filter((se) => Xr(se)).length;
    if (v === 0 || k != null) return !1;
    const R = `complete-review:${de.id}:${m.approvedSetVersion}`, ne = t("publish", -1);
    if (!ne) return !1;
    De(""), he(`Publishing ${v} Approved draft${v === 1 ? "" : "s"}…`);
    try {
      const se = await re(`/videos/${de.id}/complete-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(R),
          expectedApprovedSetVersion: m.approvedSetVersion
        })
      });
      Qe(R), w(Zt), ce(!1);
      const J = await E(), je = ud(
        D,
        _.current,
        se.published
      ), Re = je ? mt(J == null ? void 0 : J.segments, je) : null;
      return Re && ee(Re.id), he(`${se.published.length} Approved draft${se.published.length === 1 ? "" : "s"} published to Cove.`), !0;
    } catch (se) {
      const J = se.status === 409 ? "The approved drafts changed. Review the updated list and try again." : se.message || "Unable to publish the approved drafts.";
      return se.status === 409 && await N(), De(J), he(J), !1;
    } finally {
      ne();
    }
  }
  async function B(v, R, ne) {
    return v ? (f((se) => ln(se, v), de.id), ln(R, v)) : ne();
  }
  async function O(v = null, R = null) {
    const ne = l();
    if (Fn(ne) || Ro(ne) || Q()) return;
    const se = v != null ? P.current : null, J = Number.isFinite(se) ? se : u, je = Math.min(pe, J + 20);
    if (je <= J) {
      he("Move the playhead before the end of the video to create a segment.");
      return;
    }
    const Re = sd(D, G, v);
    if (Re.kind === "choose-tag") {
      P.current = J, he(""), le(!0);
      return;
    }
    if (Re.kind === "invalid-selection") {
      he("Select a swimlane before creating a segment.");
      return;
    }
    const { tagId: Te } = Re, Pe = `create-draft:${de.id}:${Te}:${J}`, Ue = n ? null : Jt(), gt = _.current, Ge = {
      ...G || {},
      id: Y.current--,
      itemId: null,
      nativeSegmentId: null,
      published: !1,
      tagId: Te,
      tagName: R || (G == null ? void 0 : G.tagName) || "Tag segment",
      tagSortName: Te === (G == null ? void 0 : G.tagId) && (G == null ? void 0 : G.tagSortName) || null,
      startSec: J,
      endSec: je,
      // Full mode creates manual drafts already approved; match it so a queued review toggles as displayed.
      reviewState: n ? "approved" : "unreviewed",
      revision: 0,
      updatedAt: null,
      sourceKey: "user",
      sourceRunId: null,
      confidence: null,
      isDerived: !1
    }, ft = Gc(m, Ge), ot = Ut(
      Sn(ft.segments, ft.segmentGroups || [], ft.performerSlots || []),
      Ge.id
    ), Le = Mt(), rt = s({
      kind: "create",
      lockId: -1,
      whenBusy: "enqueue",
      run: (ht) => lt(ht)
    });
    if (!rt) return;
    i({ type: "add", entry: { id: Le, taskId: rt.id, op: "insert", segment: Ge } }), le(!1), Re.openTagEditor && (j(Ge.id), L.current = Ge.id, ke(!0)), S(Ge.id), ae(ot), (await rt.done).status === "cancelled" && (i({ type: "discard", key: Le }), j(null), _.current === Ge.id && S(gt));
    async function lt({ detail: ht, onReload: Ze }) {
      var it;
      try {
        let z, Z = null;
        if (n) {
          const ye = await re(`/videos/${de.id}/drafts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ operationId: Ye(Pe), tagId: Te, startSec: J, endSec: je })
          });
          Qe(Pe), z = { itemId: (it = ye.draft) == null ? void 0 : it.itemId }, Z = ye.editorDelta ?? null, ye.performerSlots != null && !Z && f((Ae) => Bn(Ae, Ge.id, ye.performerSlots, ye.performerSlotRevision), de.id);
        } else
          z = { nativeSegmentId: (await re(`/videos/${de.id}/segments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tagId: Te,
              startSec: J,
              endSec: je,
              historyReceiptId: Ue
            })
          })).id };
        P.current = null, le(!1);
        const me = await B(Z, ht, Ze);
        if (i({ type: "discard", key: Le }), !me) {
          f((ye) => ho(ye, Ge.id), de.id), _.current === Ge.id && S(gt), he(`Segment created, but the editor could not refresh it. Reload Segment Studio to see the saved segment${Re.openTagEditor ? " and choose its tag again if you picked one" : ""}.`);
          return;
        }
        const be = mt(me == null ? void 0 : me.segments, z);
        be ? (i({ type: "retarget", temporaryId: Ge.id, identity: pt(be) }), c(Ge.id, pt(be)), Re.openTagEditor && (U.current && (L.current = be.id), j(be.id)), _.current === Ge.id && (S(be.id), ae(Ut(
          Sn(me.segments || [], me.segmentGroups || [], me.performerSlots || []),
          be.id
        ))), n || await F(
          "segment.create",
          "Created segment",
          Ft([], !1),
          Ft([be], !1),
          Ue
        )) : (ke(!1), he(`Segment created, but it could not be selected${Re.openTagEditor ? "; choose its tag again if you picked one" : ""}.`));
      } catch (z) {
        throw i({ type: "discard", key: Le }), f((Z) => ho(Z, Ge.id), de.id), _.current === Ge.id && S(gt), v != null && le(!0), he(z.message || "Unable to create the draft."), z;
      } finally {
        j(null);
      }
    }
  }
  function Q() {
    return os(d, G) ? (he("Close the tag field to save the new segment's tag first."), !0) : !1;
  }
  async function C() {
    if (T.length !== 1 || !G || Ur(G) || Fn(l()) || Q()) return;
    const v = (a == null ? void 0 : a.id) === G.id ? a : G, R = u;
    if (R <= v.startSec || v.endSec != null && R >= v.endSec) {
      he("Move the playhead inside the selected segment before splitting.");
      return;
    }
    const ne = pt(G), se = {
      ...v,
      id: Y.current--,
      itemId: null,
      nativeSegmentId: null,
      startSec: R,
      endSec: v.endSec,
      revision: 0,
      updatedAt: null
    }, J = Mt(), je = Mt();
    i({ type: "add", entry: { id: J, op: "patch", targets: [ne], values: { endSec: R } } }), i({ type: "add", entry: { id: je, op: "insert", segment: se } });
    const Re = () => {
      i({ type: "discard", key: J }), i({ type: "discard", key: je });
    }, Te = s({
      kind: "split",
      lockId: G.id,
      targets: [ne],
      whenBusy: "enqueue",
      run: (gt) => Ue(gt)
    });
    if (!Te) {
      Re();
      return;
    }
    (await Te.done).status !== "fulfilled" && Re();
    async function Ue({ detail: gt, resolveTargets: Ge, onReload: ft, onConflict: ot }) {
      var ht;
      const [Le] = Ge();
      if (!Le || R <= Le.startSec || Le.endSec != null && R >= Le.endSec) {
        Re(), he(Le ? "The segment changed before the split could run; move the playhead inside it and split again." : "The segment changed before the split could run.");
        return;
      }
      const rt = `split-draft:${Le.itemId}:${Le.revision}:${R}`, xt = n ? null : Ft([Le], !1), lt = n ? null : Jt();
      try {
        let Ze, it;
        if (n && Le.nativeSegmentId == null) {
          const me = await re(`/videos/${de.id}/drafts/${Le.itemId}/split`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(rt),
              expectedRevision: Le.revision,
              splitSec: R
            })
          });
          Qe(rt), Ze = { itemId: (ht = me.createdDraft) == null ? void 0 : ht.itemId }, it = me.editorDelta ?? null;
        } else {
          const me = await re(`/videos/${de.id}/segments/${Le.id}/split`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              expectedUpdatedAt: Le.updatedAt,
              splitSec: R,
              historyReceiptId: lt
            })
          });
          Ze = { nativeSegmentId: me.id }, it = me.editorDelta ?? null;
        }
        const z = await B(it, gt, ft), Z = mt(z == null ? void 0 : z.segments, Ze);
        if (Z ? (i({ type: "retarget", temporaryId: se.id, identity: pt(Z) }), c(se.id, pt(Z)), _.current === se.id && S(Z.id)) : _.current === se.id && S(Le.id), i({ type: "confirm", key: J, applied: z != null }), i({ type: "discard", key: je }), !n) {
          const me = [
            mt(z == null ? void 0 : z.segments, {
              nativeSegmentId: Le.nativeSegmentId ?? Le.id
            }),
            Z
          ].filter(Boolean);
          await F(
            "segment.split",
            "Split segment",
            xt,
            Ft(me, !1),
            lt
          );
        }
        he(n ? `Segment split; both ranges remain ${Le.reviewState}.` : "Segment split.");
      } catch (Ze) {
        Re(), _.current === se.id && S(Le.id), Ze.status === 409 ? await ot() : he(Ze.message || "Unable to split the draft.");
      }
    }
  }
  async function ue(v = !1) {
    const R = l();
    if (T.length !== 1 || !G || Ur(G) || Fn(R) || Ro(R) || Q()) return;
    const ne = v ? u : ((a == null ? void 0 : a.id) === G.id ? a : G).startSec, se = n ? null : Jt(), J = G, je = _.current, Re = (a == null ? void 0 : a.id) === J.id ? a : J, Te = Re.endSec == null ? null : Re.endSec - Re.startSec, Pe = {
      ...J,
      id: Y.current--,
      itemId: null,
      nativeSegmentId: null,
      startSec: ne,
      endSec: Te == null ? null : ne + Te,
      // Full mode creates the copy as an approved draft, even from a published segment; match it so a
      // queued review toggles as displayed and the copy waits for Publish approved like other drafts.
      reviewState: n ? "approved" : J.reviewState,
      published: n ? !1 : J.published,
      revision: 0,
      updatedAt: null
    }, Ue = ($ || []).filter((rt) => rt.segmentId === J.id), gt = Mt(), Ge = () => {
      i({ type: "discard", key: gt }), Ue.length > 0 && f((rt) => ho(rt, Pe.id), de.id);
    }, ft = s({
      kind: "duplicate",
      lockId: -1,
      targets: [pt(J)],
      whenBusy: "enqueue",
      run: (rt) => Le(rt)
    });
    if (!ft) return;
    i({ type: "add", entry: { id: gt, taskId: ft.id, op: "insert", segment: Pe } }), Ue.length > 0 && f((rt) => Bn(rt, Pe.id, Ue), de.id), v || (j(Pe.id), L.current = Pe.id, ke(!0)), S(Pe.id), (await ft.done).status === "cancelled" && (Ge(), j(null), _.current === Pe.id && S(je));
    async function Le({ detail: rt, resolveTargets: xt, onReload: lt, onConflict: ht }) {
      var z, Z;
      const [Ze] = xt(), it = Ze ? ad(de.id, Ze, v, ne) : null;
      try {
        if (!Ze) throw new Error("The segment changed before the duplicate could run.");
        const me = ((z = W.current) == null ? void 0 : z.operationKey) === it ? W.current : null;
        let be = (me == null ? void 0 : me.duplicateIdentity) ?? null, ye = null;
        if (be == null && n) {
          const we = Ze.nativeSegmentId == null ? `/videos/${de.id}/drafts/${Ze.itemId}/duplicate` : `/videos/${de.id}/segments/${Ze.nativeSegmentId}/duplicate-draft`, He = await re(we, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(it),
              ...Ze.nativeSegmentId == null ? { expectedRevision: Ze.revision } : { expectedUpdatedAt: Ze.updatedAt },
              startSec: v ? ne : null
            })
          });
          be = Li(!1, He), ye = He.editorDelta ?? null, W.current = { operationKey: it, duplicateIdentity: be };
        } else if (be == null) {
          const we = await re(`/videos/${de.id}/segments/${Ze.id}/duplicate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              expectedUpdatedAt: Ze.updatedAt,
              startSec: v ? ne : null,
              historyReceiptId: se
            })
          });
          be = Li(!0, we), W.current = { operationKey: it, duplicateIdentity: be };
        }
        const Ae = await B(ye, rt, lt);
        Ge();
        const Me = mt(Ae == null ? void 0 : Ae.segments, be);
        if (!Me) {
          _.current === Pe.id && (ke(!1), S(je)), he(Ae ? "Duplicate created, but it could not be selected; repeat the duplicate shortcut to retry selection." : "Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection.");
          return;
        }
        i({ type: "retarget", temporaryId: Pe.id, identity: pt(Me) }), c(Pe.id, pt(Me));
        const Xe = ka(
          Me,
          Ae.performerSlots || [],
          p,
          g,
          Ae.segmentGroups || []
        );
        X(Xe.filters), ie(Xe.hideDerivedSegments), !v && U.current && (L.current = Me.id), _.current === Pe.id && (S(Me.id), ae(Ut(
          Sn(Ae.segments || [], Ae.segmentGroups || [], Ae.performerSlots || []),
          Me.id
        ))), n && Qe(it), W.current = null, he(v ? "Duplicate created at the playhead." : "Duplicate created in place."), n || await F(
          "segment.duplicate",
          "Duplicated segment",
          Ft([], !1),
          Ft([Me], !1),
          se
        );
      } catch (me) {
        throw Ge(), _.current === Pe.id && (ke(!1), S(je)), it != null && ((Z = W.current) == null ? void 0 : Z.operationKey) === it ? he("Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection.") : me.status === 409 ? await ht() : he(me.message || "Unable to duplicate the draft."), me;
      } finally {
        j(null);
      }
    }
  }
  async function Ie() {
    if (T.length !== 1 || !G) return;
    const v = Number(Se), R = h.trim() === "" ? null : Number(h), ne = $i(v, R, x);
    if (ne.error) {
      he(ne.error);
      return;
    }
    const se = (a == null ? void 0 : a.id) === G.id ? a : G;
    if (v === se.startSec && R === se.endSec) {
      he("Timing is unchanged.");
      return;
    }
    await A(G, { startSec: v, endSec: R, tagId: se.tagId }, !0, null, !0);
  }
  async function te(v, R) {
    if (T.length !== 1 || !G) return;
    const ne = $i(v, R, x);
    if (ne.error) {
      he(ne.error);
      return;
    }
    const se = (a == null ? void 0 : a.id) === G.id ? a : G;
    if (v === se.startSec && R === se.endSec) {
      he("Timing is unchanged.");
      return;
    }
    await A(G, { startSec: v, endSec: R, tagId: se.tagId }, !0, null, !0);
  }
  return { acceptHistory: w, recordHistoryAction: F, mutateSegment: A, runSegmentMutation: I, completeReview: b, createSegment: O, splitSegment: C, duplicateSegment: ue, saveTiming: Ie, applyShortcutTiming: te };
}
function Zc() {
  const [e, t] = K(() => typeof window < "u" && window.matchMedia(Ni).matches);
  return ve(() => {
    if (typeof window > "u") return;
    const n = window.matchMedia(Ni), o = () => t(n.matches);
    return o(), n.addEventListener("change", o), () => n.removeEventListener("change", o);
  }, []), e;
}
function eu() {
  const [e, t] = K(() => typeof window < "u" && window.matchMedia(Ii).matches);
  return ve(() => {
    if (typeof window > "u") return;
    const n = window.matchMedia(Ii), o = () => t(n.matches);
    return o(), n.addEventListener("change", o), () => n.removeEventListener("change", o);
  }, []), e;
}
function tu() {
  try {
    return El(window.localStorage.getItem(ua));
  } catch {
    return { ...Ot };
  }
}
function nu() {
  try {
    return cn(JSON.parse(window.localStorage.getItem(ma) || "[]"));
  } catch {
    return [];
  }
}
function ru(e) {
  try {
    window.localStorage.setItem(ma, JSON.stringify(cn(e)));
  } catch {
  }
}
function ou(e) {
  try {
    window.localStorage.setItem(ua, JSON.stringify(e));
  } catch {
  }
}
function iu() {
  try {
    const e = JSON.parse(window.localStorage.getItem(fa) || "null");
    return e && Number.isFinite(e.startSec) && (e.endSec == null || Number.isFinite(e.endSec)) ? e : null;
  } catch {
    return null;
  }
}
function au(e) {
  try {
    return window.localStorage.setItem(fa, JSON.stringify({
      startSec: e.startSec,
      endSec: e.endSec
    })), !0;
  } catch {
    return !1;
  }
}
function su({ status: e }) {
  const t = Va[e];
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
function dn({ counts: e }) {
  return r("span", {
    role: "img",
    "aria-label": `${e.unreviewed} unreviewed, ${e.approved} approved, ${e.rejected} rejected`,
    className: "flex shrink-0 items-center gap-0.5 font-mono text-[10px]"
  }, At.map((t) => r("span", {
    key: t,
    className: "rounded px-1 py-0.5",
    style: {
      ...qa(t),
      filter: e[t] > 0 ? "saturate(1)" : "saturate(0.25)"
    },
    title: `${e[t]} ${t}`
  }, `${zt[t].symbol}${e[t]}`)));
}
function lu({ videoId: e, segmentId: t, itemId: n, slots: o, revision: i, performerCandidates: a, onOptimisticSave: s = () => {
}, onSaved: l, onRollback: d = null, onConflict: c, confirmRef: u, shortcutRef: m }) {
  const p = Go(a), [h, g] = K(() => bo(o, p)), [y, x] = K(!1), [N, f] = K(""), E = ge(!1), Y = o.map((k) => `${k.slotDefinitionId}:${k.performerId || ""}`).join("|"), W = p.map((k) => yt(k)).join("|"), P = La(
    o,
    p
  );
  ve(() => {
    g(bo(o, p)), f("");
  }, [t, n, Y, W]);
  async function L(k = h) {
    if (!E.current) {
      E.current = !0, x(!0), f("Saving performer slots…");
      try {
        const D = bo(o.map((T) => ({
          ...T,
          performerId: k[T.slotDefinitionId] || null
        })), p), G = o.map((T) => {
          const H = D[T.slotDefinitionId] ? Number(D[T.slotDefinitionId]) : null, V = p.find((j) => String(yt(j)) === String(H));
          return {
            ...T,
            performerId: H,
            performerName: (V == null ? void 0 : V.name) || null
          };
        });
        if (s(G) === !1) {
          f("");
          return;
        }
        const _ = await re(n != null ? `/videos/${e}/drafts/${n}/slots` : `/videos/${e}/segments/${t}/slots`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            revision: i,
            assignments: o.map((T) => ({ slotDefinitionId: T.slotDefinitionId, performerId: D[T.slotDefinitionId] ? Number(D[T.slotDefinitionId]) : null }))
          })
        });
        f("Performer slots saved."), await l(_, {
          beforeState: Wr([{
            segmentId: t,
            itemId: n,
            revision: i,
            slots: o
          }]),
          afterState: Wr([{
            segmentId: t,
            itemId: n,
            revision: _.revision,
            slots: _.slots || []
          }])
        });
      } catch (D) {
        d && await d(o, D), D.status === 409 ? (f("Slot definitions or assignments changed; current values were reloaded."), d || await c()) : f(D.message || "Unable to save performer slots.");
      } finally {
        E.current = !1, x(!1);
      }
    }
  }
  function $(k, D) {
    f(`Option ${D + 1} applied; save to confirm.`), g({ ...h, ...k.assignments });
  }
  async function S(k) {
    const D = { ...h, ...k.assignments };
    g(D), await L(D);
  }
  return ve(() => {
    if (m)
      return m.current = (k) => E.current || !P[k] ? !1 : (S(P[k]), !0), () => {
        m.current = null;
      };
  }), r("div", { className: "space-y-2" }, [
    P.length ? r("section", { key: "recommendations", className: "rounded-md bg-surface p-3", "aria-label": "Auto-assignment options" }, [
      r("h3", { key: "heading", className: "mb-2 text-sm font-semibold text-green-400" }, "Auto-assignment options"),
      r("div", { key: "options", className: "space-y-2" }, P.map((k, D) => r("button", {
        key: D,
        type: "button",
        disabled: y,
        onClick: () => $(k, D),
        className: "flex w-full items-center rounded-md bg-muted/40 px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50",
        "aria-label": `Apply option ${D + 1}: ${k.description}`
      }, [
        r("span", { key: "number", className: "mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-green-600 text-[10px] font-bold text-white" }, D + 1),
        r("span", { key: "description" }, k.description)
      ]))),
      r("p", { key: "hint", className: "mt-2 text-xs text-secondary" }, `Press number keys 1-${P.length} to apply and save`)
    ]) : null,
    r("div", { key: "slots", className: "grid gap-2" }, o.map((k) => r("label", { key: k.slotDefinitionId, className: "space-y-1 rounded-md border border-border bg-surface p-2 text-xs text-secondary" }, [
      r("span", { key: "label", className: "font-semibold uppercase tracking-wide" }, Lt(k)),
      (k.genderHints || []).length ? r("span", { key: "hints", className: "block text-[10px]" }, `Hint: ${(k.genderHints || []).map(eo).join(" · ")}`) : null,
      r("select", { key: "select", value: h[k.slotDefinitionId] || "", disabled: y, onChange: (D) => g({ ...h, [k.slotDefinitionId]: D.target.value }), className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm text-foreground" }, [
        r("option", { key: "clear", value: "" }, "No performer assigned"),
        ...ja(p, p, k.genderHints).map((D) => r("option", { key: yt(D), value: yt(D) }, D.name))
      ])
    ]))),
    r("div", { key: "actions", className: "flex items-center gap-3" }, [r("button", { key: "save", ref: u, type: "button", disabled: y, onClick: () => L(), className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50" }, "Save performer slots"), r("span", { key: "message", role: "status", className: "text-xs text-secondary" }, N)])
  ]);
}
function du({ videoId: e, targets: t, performerCandidates: n, onSaved: o, onConflict: i, shortcutRef: a, acquireSaveLock: s = () => () => {
} }) {
  var L;
  const l = ((L = t[0]) == null ? void 0 : L.slots) || [], d = Go(n), c = La(
    l,
    d
  ), u = "__mixed__", m = () => Object.fromEntries(l.map(($, S) => {
    const k = t.map((D) => {
      var G;
      return String(((G = D.slots[S]) == null ? void 0 : G.performerId) || "");
    });
    return [$.slotDefinitionId, k.every((D) => D === k[0]) ? k[0] : u];
  })), [p, h] = K(m), [g, y] = K(!1), [x, N] = K(""), f = ge(!1), E = t.map(($) => `${$.itemId ?? `native:${$.segmentId}`}:${$.revision}:${$.slots.map((S) => `${S.slotDefinitionId}:${S.performerId || ""}`).join(",")}`).join("|");
  ve(() => {
    h(m());
  }, [E]);
  async function Y($ = p) {
    if (f.current) return;
    const S = s();
    if (!S) {
      N("Wait for the current save to finish before saving performer slots.");
      return;
    }
    f.current = !0, y(!0), N(`Saving performer slots for ${t.length} segments…`);
    const k = [];
    try {
      for (const D of t) {
        const G = D.slots.map((T, H) => {
          const V = $[l[H].slotDefinitionId];
          return {
            slotDefinitionId: T.slotDefinitionId,
            performerId: V === u ? T.performerId || null : V ? Number(V) : null
          };
        }), _ = await re(D.itemId != null ? `/videos/${e}/drafts/${D.itemId}/slots` : `/videos/${e}/segments/${D.segmentId}/slots`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ revision: D.revision, assignments: G })
        });
        k.push({
          segmentId: D.segmentId,
          itemId: D.itemId,
          revision: _.revision,
          slots: _.slots || []
        });
      }
      N("Performer slots saved."), await o({
        beforeState: Wr(t),
        afterState: Wr(k)
      });
    } catch (D) {
      const G = await i();
      D.status === 409 ? N(G ? "Slot definitions or assignments changed; current values were reloaded." : "Slot definitions or assignments changed, but the latest values could not be reloaded.") : N(D.message || (G ? "The completed assignments were reloaded after a partial save." : "Some assignments may have saved, but the latest values could not be reloaded."));
    } finally {
      f.current = !1, y(!1), S();
    }
  }
  function W($, S) {
    N(`Option ${S + 1} applied; save to confirm.`), h({ ...p, ...$.assignments });
  }
  async function P($) {
    const S = { ...p, ...$.assignments };
    h(S), await Y(S);
  }
  return ve(() => {
    if (a)
      return a.current = ($) => f.current || !c[$] ? !1 : (P(c[$]), !0), () => {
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
      r("div", { key: "options", className: "space-y-2" }, c.map(($, S) => r("button", {
        key: S,
        type: "button",
        disabled: g,
        onClick: () => W($, S),
        className: "flex w-full items-center rounded-md bg-muted/40 px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50",
        "aria-label": `Apply option ${S + 1} to all selected segments: ${$.description}`
      }, [
        r("span", { key: "number", className: "mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-green-600 text-[10px] font-bold text-white" }, S + 1),
        r("span", { key: "description" }, $.description)
      ]))),
      r("p", { key: "hint", className: "mt-2 text-xs text-secondary" }, `Press number keys 1-${c.length} to apply and save across the selection`)
    ]) : null,
    r("div", { key: "slots", className: "grid gap-2" }, l.map(($) => r("label", {
      key: $.slotDefinitionId,
      className: "space-y-1 rounded-md border border-border bg-surface p-2 text-xs text-secondary"
    }, [
      r("span", { key: "label", className: "font-semibold uppercase tracking-wide" }, Lt($)),
      r("select", {
        key: "select",
        value: p[$.slotDefinitionId] || "",
        disabled: g,
        onChange: (S) => h({ ...p, [$.slotDefinitionId]: S.target.value }),
        className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm text-foreground"
      }, [
        p[$.slotDefinitionId] === u ? r("option", { key: "mixed", value: u }, "Mixed — leave unchanged") : null,
        r("option", { key: "clear", value: "" }, "No performer assigned"),
        ...ja(d, d, $.genderHints).map((S) => r("option", {
          key: yt(S),
          value: yt(S)
        }, S.name))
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
function Ht(e, t = null) {
  const n = String(e || "").trim().toLowerCase();
  return n === "ext:segment-studio:stash-marker-studio" || n === "stash-marker-studio" || n === "stash-marker-studio:manual" ? "Stash Marker Studio · legacy" : n === "stash-marker-studio:skier-ai" ? "Stash Marker Studio AI · legacy" : n === "segment-studio/user" || n === "user" ? "Manual" : n === "ext:ai.tagging" ? "Cove AI Tagging" : t != null && t.trim() ? t.trim() : n === "tpdb" ? "TPDB" : n ? n.split(/[:/._-]+/).filter(Boolean).slice(-2).map((o) => o.charAt(0).toUpperCase() + o.slice(1)).join(" ") : "Origin unavailable";
}
function cu(e, t) {
  if (e != null && e.loading) return "Loading origin…";
  const n = Array.isArray(e == null ? void 0 : e.items) ? e.items : [];
  if (n.length === 0) return Ht(t);
  const o = [...new Set(n.map((i) => Ht(i.sourceKey, i.sourceDisplayName)))];
  return o.length === 1 ? o[0] : `${o[0]} +${o.length - 1}`;
}
function ro() {
  return r("span", {
    title: "Derived segment",
    "aria-label": "Derived segment",
    className: "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-xs font-semibold text-accent"
  }, "↳");
}
function Gr({ name: e }) {
  const t = {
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
    className: "h-3.5 w-3.5 shrink-0"
  }, t[e] || null);
}
function uu({ hidden: e }) {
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
    r(ro, { key: "derived" })
  ]);
}
function mu({ segment: e, provenance: t }) {
  var u;
  const [n, o] = K(!1), i = e.itemId != null ? `item:${e.itemId}` : e.nativeSegmentId != null ? `native:${e.nativeSegmentId}` : null, a = t.key === i ? t : { loading: !0, error: null, items: [] }, s = Array.isArray(a.items) ? a.items : [], l = `segment-provenance-${e.id}`, d = cu(a, e.sourceKey), c = e.confidence == null ? "" : ` · ${Math.round(e.confidence * 100)}%`;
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
        const p = m.modelIdentifier || m.modelKey, h = m.value == null ? null : typeof m.value == "string" ? m.value : JSON.stringify(m.value);
        return r("div", { key: m.id || `${m.fieldKey}:${m.sourceKey}:${m.sourceRunId || ""}`, className: "space-y-0.5 text-xs" }, [
          r(
            "div",
            { key: "source", className: "font-medium text-foreground" },
            Ht(m.sourceKey, m.sourceDisplayName)
          ),
          m.fieldKey ? r(
            "div",
            { key: "field", className: "text-secondary" },
            `Field ${m.fieldKey}${h == null ? "" : ` · ${h}`}`
          ) : null,
          m.relation === "inherited" ? r("div", { key: "relation", className: "text-secondary" }, "Inherited origin") : null,
          p ? r(
            "div",
            { key: "model", className: "text-secondary" },
            `Model ${p}${m.modelVersion ? ` · ${m.modelVersion}` : ""}`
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
function gu({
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
  const [m, p] = K([]), h = e.flatMap((N) => N.lanes.map((f) => f.key)), g = h.join("|");
  ve(() => {
    const N = new Set(h);
    p((f) => f.filter((E) => N.has(E)));
  }, [g]);
  const y = Vr(t), x = !!Za(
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
      a ? r(dn, { key: "counts", counts: y }) : null
    ]),
    r(
      "p",
      { key: "actions", className: "rounded-md border border-border bg-surface px-3 py-2 text-xs text-secondary" },
      bc({ mergeable: x, reviewable: a, tagEditable: s, slotsEditable: l })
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
    ...e.map((N) => r("section", {
      key: N.key,
      "data-selected-segment-group": N.key,
      className: "space-y-1.5"
    }, [
      r("div", { key: "heading", className: "flex items-center justify-between gap-2 px-1" }, [
        r("h3", { key: "name", className: "truncate text-xs font-semibold uppercase tracking-wide text-secondary" }, N.name),
        r("span", { key: "count", className: "shrink-0 text-[10px] text-secondary" }, `${N.selectedCount} selected`)
      ]),
      ...N.lanes.map((f) => {
        const E = m.includes(f.key), Y = f.markers.some(({ segment: P }) => P.id === n), W = `selected-segment-lane-${f.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
        return r("div", {
          key: f.key,
          "data-selected-segment-lane": f.key,
          className: `rounded-md border ${Y ? "border-accent bg-accent/10" : "border-border bg-surface"}`
        }, [
          r("button", {
            key: "toggle",
            type: "button",
            "aria-expanded": E,
            "aria-controls": W,
            "aria-current": Y ? "true" : void 0,
            onClick: () => p((P) => E ? P.filter((L) => L !== f.key) : [...P, f.key]),
            className: "flex w-full items-center gap-2 px-2 py-2 text-left"
          }, [
            r("span", { key: "indicator", "aria-hidden": "true", className: "text-xs text-secondary" }, E ? "▾" : "▸"),
            r("span", { key: "label", className: "min-w-0 flex-1 truncate text-xs font-semibold text-foreground" }, pr(f)),
            r("span", { key: "count", className: "shrink-0 text-[10px] text-secondary" }, String(f.selectedCount)),
            a ? r(dn, { key: "states", counts: f.counts }) : null
          ]),
          E ? r("div", {
            key: "segments",
            id: W,
            className: "space-y-1 border-t border-border p-1.5"
          }, f.markers.map(({ segment: P }) => {
            const L = P.endSec == null ? Fe(P.startSec) : `${Fe(P.startSec)} – ${Fe(P.endSec)}`;
            return r("button", {
              key: P.id,
              type: "button",
              onClick: () => i(P),
              className: `flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left hover:bg-muted/50 focus:outline-none focus:ring-2 focus:ring-accent ${P.id === n ? "bg-accent/15" : ""}`,
              "aria-label": a ? `${P.tagName || "Segment"}, ${P.reviewState}, ${L}` : `${P.tagName || "Segment"}, ${L}`,
              "aria-current": P.id === n ? "true" : void 0
            }, [
              a ? r(kn, {
                key: "state",
                state: P.reviewState,
                includeLabel: !1
              }) : null,
              P.isDerived ? r(ro, { key: "derived" }) : null,
              r("span", { key: "time", className: "shrink-0 font-mono text-[10px] text-foreground" }, L),
              r(
                "span",
                { key: "source", className: "min-w-0 flex-1 truncate text-right text-[10px] text-secondary" },
                Ht(P.sourceKey)
              )
            ]);
          })) : null
        ]);
      })
    ]))
  ]);
}
const Vt = {
  resetKey: "segment-studio",
  defaultFilter: { page: 1, perPage: 24, sort: "title", direction: "asc" },
  defaultObjectFilter: {},
  defaultDisplayMode: "grid",
  allowedDisplayModes: ["grid", "list"]
}, ds = "com.midnightrider.segment-studio", fu = /* @__PURE__ */ new Set(["hasSegments"]), pu = /* @__PURE__ */ new Set(["segment_count", "unreviewed_count"]), yu = {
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
function cr(e, t, n) {
  return { extensionId: ds, filterId: e, modifier: t, value: n };
}
function ea(e) {
  return typeof e == "boolean" ? e : e === "has" ? !0 : e === "none" ? !1 : null;
}
function ta(e) {
  const t = Yr(e == null ? void 0 : e.value), n = Yr(e == null ? void 0 : e.excludes), o = { INCLUDES_ALL: "includesall", EXCLUDES: "excludes", IS_NULL: "isnull", NOT_NULL: "notnull" }[e == null ? void 0 : e.modifier] ?? "includes";
  return o === "isnull" || o === "notnull" ? cr("segment-tags", o, {}) : t.length === 0 && (o === "excludes" || n.length === 0) ? null : cr("segment-tags", o, {
    ...t.length > 0 ? { value: t } : {},
    ...n.length > 0 && o !== "excludes" ? { excludes: n } : {},
    ...(e == null ? void 0 : e.depth) === -1 ? { depth: -1 } : {}
  });
}
function Eo(e = {}, { fullMode: t = !0 } = {}) {
  var x, N, f;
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
  if (!n.some((E) => Object.hasOwn(e, E))) return e;
  const o = { ...e };
  n.forEach((E) => delete o[E]);
  const i = [], a = ea(((x = e.hasSegmentsCriterion) == null ? void 0 : x.value) ?? e.segments);
  a !== null && i.push(cr("has-segments", "equals", a));
  const s = ((N = e.reviewStateCriterion) == null ? void 0 : N.value) ?? e.reviewState;
  t && ["unreviewed", "approved", "rejected"].includes(s) && i.push(cr("review-state", "equals", s));
  const l = ea(((f = e.shotBoundariesCriterion) == null ? void 0 : f.value) ?? e.shotBoundaries);
  t && l !== null && i.push(cr("has-shot-boundaries", "equals", l));
  const d = Number(e.segmentTagId ?? e.tagId) || null, c = e.segmentTagsCriterion ? ta(e.segmentTagsCriterion) : d ? ta({ value: [d] }) : null;
  c && i.push(c);
  const u = Yr(e.videoTagIds);
  u.length > 0 && !o.tagsCriterion && (o.tagsCriterion = { modifier: "INCLUDES", value: u });
  const m = Yr(e.performerIds);
  m.length > 0 && !o.performersCriterion && (o.performersCriterion = { modifier: "INCLUDES", value: m });
  const p = Number(e.studioId) || null;
  p && !o.studiosCriterion && (o.studiosCriterion = { modifier: "INCLUDES", value: [p] });
  const h = Array.isArray(e.extensionCriteria) ? e.extensionCriteria : [], g = new Set(h.filter((E) => (E == null ? void 0 : E.extensionId) === ds).map((E) => E.filterId)), y = [...h, ...i.filter((E) => !g.has(E.filterId))];
  return y.length > 0 ? o.extensionCriteria = y : delete o.extensionCriteria, o;
}
function Mo(e) {
  return pu.has(e == null ? void 0 : e.sort) ? { ...e, sort: Vt.defaultFilter.sort, direction: Vt.defaultFilter.direction } : e;
}
function Jr(e) {
  return Array.isArray(e) ? e.map(Jr) : !e || typeof e != "object" ? e : Object.fromEntries(Object.entries(e).map(([t, n]) => [
    t,
    t === "modifier" && typeof n == "string" ? yu[n] ?? n : Jr(n)
  ]));
}
function bu(e, t, { fullMode: n = !0 } = {}) {
  var d;
  const o = Mo(e), i = {
    page: o.page || 1,
    perPage: o.perPage || Vt.defaultFilter.perPage,
    sort: o.sort || Vt.defaultFilter.sort,
    direction: o.direction || Vt.defaultFilter.direction
  };
  o.q && (i.q = o.q), i.sort === "random" && Number.isInteger(o.seed) && o.seed > 0 && (i.seed = o.seed);
  const a = { ...Eo(t, { fullMode: n }) };
  delete a.includeCompilationGroups;
  const { _filterExpression: s, ...l } = a;
  return {
    findFilter: i,
    objectFilter: Jr(l),
    ...(d = s == null ? void 0 : s.children) != null && d.length ? { filterExpression: Jr(s) } : {}
  };
}
function hu(e) {
  return e.filter((t) => !fu.has(t.id));
}
function vu(e, t) {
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
function vr(e, t, n) {
  e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.preventDefault(), t(n));
}
function cs(e, t, n) {
  e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.preventDefault(), window.history.length > 1 ? window.history.back() : t(n));
}
function Yr(e) {
  const t = Array.isArray(e) ? e : String(e || "").split(",");
  return [...new Set(t.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
}
function Su(e, t, n, o = null, i = !1) {
  const a = new Set(e), s = t.indexOf(o), l = t.indexOf(n);
  if (i && s >= 0 && l >= 0) {
    const d = Math.min(s, l), c = Math.max(s, l);
    t.slice(d, c + 1).forEach((u) => a.add(u));
  } else a.has(n) ? a.delete(n) : a.add(n);
  return a;
}
function us({ item: e, showReviewStates: t = !1 }) {
  return e.segmentCount === 0 ? r("div", { className: "text-[11px]" }, r(zi, null, "No tag segments")) : t ? r("div", { className: "flex flex-wrap items-center gap-1 text-[11px]" }, At.flatMap((n) => {
    const o = Number(e[`${n}Count`]) || 0;
    if (o === 0) return [];
    const i = zt[n];
    return [r("span", {
      key: n,
      title: `${o} ${n} segment${o === 1 ? "" : "s"}`,
      className: "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 font-semibold",
      style: i.badge
    }, `${i.symbol} ${o}`)];
  })) : r(
    "div",
    { className: "text-[11px]" },
    r(zi, null, `${e.segmentCount} tag segment${e.segmentCount === 1 ? "" : "s"}`)
  );
}
function ms({ item: e, selected: t, selectionActive: n, onSelect: o }) {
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
function xu({ item: e, onNavigate: t, showReviewStates: n = !1, selected: o = !1, selectionActive: i = !1, onSelect: a = null }) {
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
      onClick: (l) => vr(l, t, s),
      className: "absolute inset-0 z-[1] rounded-md focus:outline-none focus:ring-2 focus:ring-accent",
      "aria-label": `Open segment editor for ${e.title}`
    }),
    r("div", { key: "media", className: "relative aspect-video bg-black" }, [
      r("img", { key: "image", src: `/api/videos/${e.videoId}/image?maxDimension=640&v=${encodeURIComponent(e.updatedAt)}`, alt: "", loading: "lazy", className: "h-full w-full object-cover" }),
      r(ms, { key: "selection", item: e, selected: o, selectionActive: i, onSelect: a }),
      e.duration > 0 ? r("span", { key: "duration", className: "absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white" }, cl(e.duration)) : null
    ]),
    r("div", { key: "body", className: "flex flex-1 flex-col gap-1.5 p-2.5" }, [
      r("div", { key: "title", className: "line-clamp-2 text-sm font-semibold leading-snug text-foreground" }, e.title),
      r("div", { key: "meta", className: "flex min-h-4 flex-wrap gap-2 text-[11px] text-secondary" }, [
        e.date ? r("span", { key: "date" }, e.date) : null,
        e.organized ? r("span", { key: "organized" }, "Organized") : null,
        e.isVr ? r("span", { key: "vr" }, "VR") : null
      ]),
      r("div", { key: "segments", className: "mt-auto border-t border-border/50 pt-1.5" }, r(us, { item: e, showReviewStates: n }))
    ])
  ]);
}
function ku({ item: e, onNavigate: t, showReviewStates: n = !1, selected: o = !1, selectionActive: i = !1, onSelect: a = null }) {
  const s = { page: "segment-studio", id: e.videoId };
  return r("article", {
    onClick: i ? (l) => {
      l.button === 0 && a(e.videoId, l.shiftKey);
    } : void 0,
    className: `group relative overflow-hidden rounded-md border bg-card ${i ? "cursor-pointer" : ""} ${o ? "border-accent ring-2 ring-accent" : "border-border"}`
  }, [
    r(ms, { key: "selection", item: e, selected: o, selectionActive: i, onSelect: a }),
    r(i ? "div" : "a", {
      key: "link",
      href: i ? void 0 : `/segment-studio/${e.videoId}`,
      onClick: i ? void 0 : (l) => vr(l, t, s),
      className: "flex items-center gap-3 text-left hover:bg-muted/20 focus:outline-none focus:ring-2 focus:ring-accent",
      "aria-label": `Open segment editor for ${e.title}`
    }, [
      r("img", { key: "image", src: `/api/videos/${e.videoId}/image?maxDimension=320&v=${encodeURIComponent(e.updatedAt)}`, alt: "", loading: "lazy", className: "aspect-video h-20 shrink-0 bg-black object-cover" }),
      r("div", { key: "copy", className: "min-w-0 flex-1 py-2" }, [
        r("div", { key: "title", className: "truncate text-sm font-semibold text-foreground" }, e.title),
        r(us, { key: "segments", item: e, showReviewStates: n })
      ]),
      r("span", { key: "action", "aria-hidden": "true", className: "shrink-0 px-3 text-secondary" }, "›")
    ])
  ]);
}
function Jo({ active: e, onNavigate: t, showBin: n = !1, profile: o }) {
  const i = pd(o);
  return r("nav", { "aria-label": "Segment Studio", className: "flex items-end justify-between gap-3 border-b border-border" }, [
    r("div", { key: "tabs", className: "flex gap-1" }, i.map((a) => r("a", {
      key: a.key,
      href: a.href,
      onClick: (s) => vr(s, t, a.route),
      "aria-current": e === a.key ? "page" : void 0,
      className: `border-b-2 px-4 py-2 text-sm font-semibold ${e === a.key ? "border-accent text-foreground" : "border-transparent text-secondary hover:text-foreground"}`
    }, a.label))),
    r("div", { key: "actions", className: "mb-1 flex items-center gap-2" }, [
      n && _n(
        o,
        en.recyclingBinView
      ) ? r(gs, { key: "bin", onNavigate: t }) : null,
      r(fs, { key: "settings", onNavigate: t })
    ])
  ]);
}
const Ao = "segment-studio:recycling-bin-changed";
function wu(e) {
  if (e == null) return "Recycling bin";
  const t = Number(e);
  return !Number.isFinite(t) || t < 0 ? "Recycling bin" : `Recycling bin (${Math.trunc(t)})`;
}
function ur() {
  window.dispatchEvent(new CustomEvent(Ao));
}
function gs({ onNavigate: e, compact: t = !1 }) {
  const [n, o] = K(null);
  ve(() => {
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
    return l(), window.addEventListener(Ao, d), window.addEventListener("focus", d), () => {
      a = !0, window.removeEventListener(Ao, d), window.removeEventListener("focus", d);
    };
  }, []);
  const i = wu(n);
  return r("a", {
    href: "/segment-studio/bin",
    onClick: (a) => vr(a, e, { page: "segment-studio", slug: "bin" }),
    "aria-label": n == null ? "Open recycling bin" : `Open recycling bin, ${n} item${n === 1 ? "" : "s"}`,
    className: `inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 ${t ? "text-xs" : "text-sm"} font-medium text-foreground hover:border-accent/60 hover:bg-muted/40`
  }, [r("span", { key: "icon", "aria-hidden": "true" }, "♲"), r("span", { key: "label" }, i)]);
}
function fs({ onNavigate: e, compact: t = !1 }) {
  return r("a", {
    href: "/segment-studio/settings",
    onClick: (n) => vr(n, e, { page: "segment-studio", slug: "settings" }),
    "aria-label": "Segment Studio settings",
    className: `inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 ${t ? "text-xs" : "text-sm"} font-medium text-foreground hover:border-accent/60 hover:bg-muted/40`
  }, [r("span", { key: "icon", "aria-hidden": "true" }, "⚙"), r("span", { key: "label" }, "Settings")]);
}
function Nu({ mode: e, onModeChange: t, disabled: n = !1 }) {
  function o(i) {
    const a = Io(i.target.value);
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
function Iu({ minimum: e, maximum: t, onChange: n }) {
  const o = ge(null), [i, a] = K("maximum"), s = (p, h) => {
    const g = Gl(e, t, p, h);
    a(g.coincidentTop), n({ minimum: g.minimum, maximum: g.maximum });
  }, l = (p, h) => {
    var y;
    const g = (y = o.current) == null ? void 0 : y.getBoundingClientRect();
    g && s(p, Fl(h.clientX, g.left, g.width));
  }, d = (p, h) => {
    var g, y;
    h.preventDefault(), (y = (g = h.currentTarget).setPointerCapture) == null || y.call(g, h.pointerId), l(p, h);
  }, c = (p, h) => {
    var g, y;
    (y = (g = h.currentTarget).hasPointerCapture) != null && y.call(g, h.pointerId) && l(p, h);
  }, u = (p, h) => {
    const g = p === "minimum" ? e : t, y = p === "minimum" ? 0 : e, x = p === "minimum" ? t : 1, N = h.shiftKey ? 0.1 : 0.01;
    let f = null;
    ["ArrowLeft", "ArrowDown"].includes(h.key) && (f = g - N), ["ArrowRight", "ArrowUp"].includes(h.key) && (f = g + N), h.key === "PageDown" && (f = g - 0.1), h.key === "PageUp" && (f = g + 0.1), h.key === "Home" && (f = y), h.key === "End" && (f = x), f != null && (h.preventDefault(), s(p, Math.min(x, Math.max(y, f))));
  }, m = (p, h) => r("span", {
    key: p,
    role: "slider",
    tabIndex: 0,
    "aria-label": p === "minimum" ? "Minimum AI confidence" : "Maximum AI confidence",
    "aria-valuemin": Math.round((p === "minimum" ? 0 : e) * 100),
    "aria-valuemax": Math.round((p === "minimum" ? t : 1) * 100),
    "aria-valuenow": Math.round(h * 100),
    "aria-valuetext": `${Math.round(h * 100)} percent`,
    onPointerDown: (g) => d(p, g),
    onPointerMove: (g) => c(p, g),
    onKeyDown: (g) => u(p, g),
    className: "absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full border-2 border-accent bg-card shadow focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-card",
    style: {
      left: `${h * 100}%`,
      touchAction: "none",
      zIndex: e === t && i === p ? 2 : 1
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
function Cu({ saving: e, error: t, onSelect: n, onClose: o }) {
  const i = ge(null);
  ve(() => {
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
    onKeyDownCapture: (s) => Pt(s, { onCancel: a })
  }, r("section", {
    ref: i,
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-first-segment-tag-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
    r(gr, {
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
function $u({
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
  const m = Gt(e), p = [...new Map((a || []).map((f) => [
    Number(f.tagId),
    f.tagName || `Tag ${f.tagId}`
  ])).entries()].sort((f, E) => f[1].localeCompare(E[1]) || f[0] - E[0]), h = new Set((a || []).map((f) => Number(f.tagId))), g = (s || []).filter((f) => Number(f.id) === m.segmentGroupId || (f.tags || []).some((E) => h.has(Number(E.tagId)))), y = (f) => d(Gt({ ...m, ...f })), x = (f) => y({
    reviewStates: m.reviewStates.includes(f) ? m.reviewStates.filter((E) => E !== f) : [...m.reviewStates, f]
  }), N = (f) => `rounded-md border px-2.5 py-1.5 text-xs font-medium ${f ? "border-accent bg-accent/20 text-foreground" : "border-border bg-card text-secondary hover:bg-muted/40"}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (f) => {
      f.target === f.currentTarget && u();
    },
    onKeyDownCapture: (f) => Pt(f, { onCancel: u })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-editor-filters-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
        r("div", { className: "flex flex-wrap gap-2" }, At.map((f) => {
          const E = m.reviewStates.includes(f), Y = zt[f];
          return r("button", {
            key: f,
            type: "button",
            onClick: () => x(f),
            "aria-pressed": E,
            className: N(E)
          }, `${Y.symbol} ${f} (${i[f] || 0})`);
        }))
      ]) : null,
      l ? r("fieldset", { key: "performer", className: "space-y-2" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "Performer"),
        r("p", { className: "text-xs text-secondary" }, "Any assigned slot may match the selected performer."),
        r("div", { className: "flex flex-wrap gap-2" }, [
          r("button", {
            key: "any",
            type: "button",
            onClick: () => y({ performerId: null }),
            "aria-pressed": m.performerId == null,
            className: N(m.performerId == null)
          }, "All performers"),
          ...n.map((f) => {
            const E = Number(yt(f));
            return r("button", {
              key: E,
              type: "button",
              onClick: () => y({ performerId: E }),
              "aria-pressed": m.performerId === E,
              className: N(m.performerId === E)
            }, f.name);
          })
        ])
      ]) : null,
      r("div", { key: "native-scope", className: "grid gap-3 sm:grid-cols-2" }, [
        r("label", { key: "tag", className: "space-y-1 text-xs text-secondary" }, [
          r("span", { key: "label" }, "Tag"),
          r("select", {
            key: "select",
            value: m.tagId ?? "",
            onChange: (f) => y({
              tagId: f.target.value === "" ? null : Number(f.target.value)
            }),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "all", value: "" }, "All tags"),
            ...p.map(([f, E]) => r("option", { key: f, value: f }, E))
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
            onChange: (f) => y({
              segmentGroupId: f.target.value === "" ? null : f.target.value === "ungrouped" ? "ungrouped" : Number(f.target.value)
            }),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "all", value: "" }, "All Segment groups"),
            ...g.map((f) => r("option", { key: f.id, value: f.id }, f.name)),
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
            onClick: () => y({ sourceKey: null }),
            "aria-pressed": m.sourceKey == null,
            className: N(m.sourceKey == null)
          }, "All provenance"),
          ...o.map((f) => r("button", {
            key: f,
            type: "button",
            onClick: () => y({ sourceKey: f }),
            "aria-pressed": m.sourceKey === f,
            title: f,
            className: N(m.sourceKey === f)
          }, Ht(f)))
        ])
      ]),
      r("fieldset", { key: "confidence", className: "space-y-3" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "AI confidence"),
        r(
          "p",
          { className: "text-xs text-secondary" },
          "The confidence range applies only to AI segments that record confidence; manual and unscored segments remain visible."
        ),
        r(Iu, {
          minimum: m.confidenceMin,
          maximum: m.confidenceMax,
          onChange: ({ minimum: f, maximum: E }) => y({
            confidenceMin: f,
            confidenceMax: E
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
            onChange: (f) => y({
              includeUnscored: f.target.checked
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
          onChange: (f) => c(f.target.checked),
          className: "h-4 w-4 accent-[var(--color-accent)]"
        }),
        r(uu, { key: "icon", hidden: t }),
        r("span", { key: "label" }, "Hide derived segments")
      ]) : null
    ]),
    r("footer", { key: "footer", className: "flex items-center justify-between gap-3 border-t border-border px-5 py-4" }, [
      r("button", {
        key: "reset",
        type: "button",
        onClick: () => {
          d(Gt({})), l && c(!1);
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
const ps = "segment-studio-editor-history";
function Tu({ history: e, historySaving: t, anchorRef: n, onRestore: o, onClose: i }) {
  const a = ge(null);
  return ve(() => {
    const s = (d) => {
      mc(d.target, a.current, n == null ? void 0 : n.current) && i();
    }, l = (d) => {
      var m, p, h;
      if (d.key !== "Escape" || d.defaultPrevented || document.querySelector("[role='dialog'], [aria-modal='true']")) return;
      const c = document.activeElement, u = c instanceof Element && (((m = a.current) == null ? void 0 : m.contains(c)) || ((p = n == null ? void 0 : n.current) == null ? void 0 : p.contains(c)));
      d.preventDefault(), i(), u && ((h = n == null ? void 0 : n.current) == null || h.focus({ preventScroll: !0 }));
    };
    return document.addEventListener("pointerdown", s), document.addEventListener("keydown", l), () => {
      document.removeEventListener("pointerdown", s), document.removeEventListener("keydown", l);
    };
  }, [n, i]), r("div", {
    ref: a,
    id: ps,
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
function Ru({ reviewMode: e, bindings: t, onClose: n }) {
  const o = br.filter((l) => Kn(l, e)), i = Di(o, 1)[0], a = Di(o), s = ({ category: l, shortcuts: d }) => {
    const c = d.map((u) => r("div", { key: u.id, className: "flex items-center justify-between text-sm" }, [
      r("span", { key: "description", className: "min-w-0 flex-1 text-foreground" }, u.description),
      r(
        "span",
        { key: "bindings", className: "ml-4 flex shrink-0 flex-wrap justify-end gap-2" },
        (t[u.id] ? t[u.id].length > 0 ? t[u.id] : ["Unassigned"] : u.bindings.map(Ia)).map((m, p) => r("kbd", { key: `${u.id}:${p}`, className: "rounded bg-surface px-2 py-0.5 font-mono text-xs text-foreground" }, m))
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
    onKeyDownCapture: (l) => Pt(l, { onCancel: n })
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
function Eu({
  examples: e,
  exporting: t,
  removingExampleId: n,
  onExport: o,
  onRemove: i,
  onClose: a
}) {
  const s = Lc(e), [l, d] = K([]), c = s.map((u) => u.tagName).join("|");
  return ve(() => {
    const u = new Set(s.map((m) => m.tagName));
    d((m) => m.filter((p) => u.has(p)));
  }, [c]), r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (u) => {
      u.target === u.currentTarget && !t && n == null && a();
    },
    onKeyDownCapture: (u) => Pt(u, {
      onCancel: t || n != null ? void 0 : a
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-examples-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
    className: "flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    style: { maxHeight: "calc(100dvh - 2rem)" }
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r("h2", { key: "title", id: "segment-studio-examples-title", className: "text-lg font-semibold text-foreground" }, "AI Feedback"),
      r("p", { key: "description", className: "mt-1 text-sm text-secondary" }, `${e.length} registered-AI example${e.length === 1 ? "" : "s"} in this video. Expand a tag to inspect or restore examples before export.`)
    ]),
    r("div", { key: "body", className: "min-h-0 flex-1 overflow-y-auto p-5" }, [
      r("div", { key: "items", className: "space-y-3" }, e.length ? s.map((u, m) => {
        const p = l.includes(u.tagName), h = `incorrect-example-tag-${m}`;
        return r("section", {
          key: u.tagName,
          className: "overflow-hidden rounded-md border border-border bg-card"
        }, [
          r("button", {
            key: "toggle",
            type: "button",
            "aria-expanded": p,
            "aria-controls": h,
            onClick: () => d((g) => p ? g.filter((y) => y !== u.tagName) : [...g, u.tagName]),
            className: "flex w-full items-center gap-2 px-3 py-2 text-left",
            style: { background: Zr(!1) }
          }, [
            r(
              "span",
              { key: "indicator", "aria-hidden": "true", className: "text-xs text-secondary" },
              p ? "▾" : "▸"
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
          p ? r("div", {
            key: "examples",
            id: h,
            className: "divide-y divide-border border-t border-border"
          }, u.examples.map((g) => {
            const y = `${Fe(g.startSec)}${g.endSec == null ? "" : ` – ${Fe(g.endSec)}`}`, x = n === g.id;
            return r("div", {
              key: g.id,
              className: "flex items-center justify-between gap-3 px-3 py-2 text-sm"
            }, [
              r(
                "span",
                { key: "time", className: "font-mono text-xs text-secondary" },
                y
              ),
              r("button", {
                key: "remove",
                type: "button",
                disabled: t || n != null,
                onClick: () => i(g),
                "aria-label": `${x ? "Restoring" : "Restore to review"} ${u.tagName} example at ${y}`,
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
function Mu({ segments: e, onSelect: t, onClose: n }) {
  const [o, i] = K(""), [a, s] = K(0), l = ge(null), d = qe(() => Bd(e, o), [e, o]), c = Math.min(a, Math.max(0, d.length - 1)), u = _d(d);
  ve(() => {
    var p;
    (p = l.current) == null || p.scrollIntoView({ block: "nearest" });
  }, [c, o]);
  const m = () => {
    const p = d[c];
    p && t(p.segment || p);
  };
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-start justify-center bg-black/70 p-4 pt-[10vh]",
    onMouseDown: (p) => {
      p.target === p.currentTarget && n();
    }
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-quick-search-title",
    tabIndex: -1,
    className: "flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    onKeyDownCapture: (p) => {
      var h;
      if (p.key === "Tab")
        Yt(p);
      else if (p.key === "Escape")
        p.preventDefault(), p.stopPropagation(), n();
      else if (p.key === "ArrowDown" || p.key === "ArrowUp") {
        p.preventDefault(), p.stopPropagation();
        const g = p.key === "ArrowDown" ? 1 : -1;
        s((y) => d.length ? (y + g + d.length) % d.length : 0);
      } else p.key === "Enter" && !((h = p.nativeEvent) != null && h.isComposing) && (p.preventDefault(), p.stopPropagation(), m());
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
        onChange: (p) => {
          i(p.target.value), s(0);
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
    }, d.length ? d.flatMap((p, h) => {
      var W;
      const g = p.segment || p, y = g.endSec == null ? Fe(g.startSec) : `${Fe(g.startSec)} – ${Fe(g.endSec)}`, x = `${Ht(g.sourceKey)}${g.confidence == null ? "" : ` · ${Math.round(g.confidence * 100)}%`}`, N = h === c, f = h > 0 ? d[h - 1].groupKey : null, E = u && p.groupKey !== f ? r("div", {
        key: `group:${p.groupKey}`,
        role: "presentation",
        className: "mb-1 mt-2 rounded-md border border-border bg-muted/30 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-secondary first:mt-0"
      }, p.groupName) : null, Y = r("button", {
        key: g.id,
        id: `segment-quick-search-${g.id}`,
        ref: N ? l : null,
        type: "button",
        role: "option",
        "aria-selected": N,
        onMouseEnter: () => s(h),
        onClick: () => t(g),
        className: `mb-1 flex w-full min-w-0 items-center gap-1.5 rounded-md border px-2 py-1.5 text-left last:mb-0 ${N ? "border-accent bg-accent/15" : "border-border bg-surface hover:bg-muted/40"}`
      }, [
        u ? r("span", { key: "group", className: "sr-only" }, `${p.groupName} group`) : null,
        r(kn, { key: "review", state: g.reviewState, includeLabel: !1 }),
        r(
          "span",
          { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
          g.tagName || "Tag segment"
        ),
        (W = p.performers) != null && W.length ? r(to, {
          key: "performers",
          performers: p.performers,
          performerAssignments: p.performerAssignments
        }) : null,
        r(
          "span",
          { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" },
          y
        ),
        r("span", {
          key: "provenance",
          className: "max-w-28 shrink truncate text-right text-[10px] text-secondary",
          title: x
        }, x)
      ]);
      return E ? [E, Y] : [Y];
    }) : r("p", { className: "p-6 text-center text-sm text-secondary" }, "No visible segments match that search."))
  ]));
}
function Au(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e || []) {
    if (!Xr(n)) continue;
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
function Du({
  drafts: e,
  processing: t,
  error: n,
  cancelButtonRef: o,
  onConfirm: i,
  onClose: a
}) {
  const s = qe(() => Au(e), [e]), [l, d] = K([]), c = s.reduce((h, g) => h + g.drafts.length, 0), u = ge(null);
  Uo({ confirmRef: u, cancelRef: o, confirmReady: !t && c > 0 });
  const m = (h) => d((g) => g.includes(h) ? g.filter((y) => y !== h) : [...g, h]), p = (h) => `segment-studio-publish-approved-${h.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (h) => {
      h.target === h.currentTarget && !t && a();
    },
    onKeyDownCapture: (h) => Pt(h, {
      onCancel: t ? void 0 : a,
      onConfirm: c > 0 && !t ? i : void 0
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-publish-approved-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
            "aria-controls": p(h),
            onClick: () => m(h.key),
            className: "flex w-full items-center gap-2 px-3 py-2 text-left disabled:opacity-50",
            style: { background: Zr(!1) }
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
            id: p(h),
            className: "divide-y divide-border border-t border-border"
          }, h.drafts.map((y) => {
            const x = y.endSec == null ? Fe(y.startSec) : `${Fe(y.startSec)} – ${Fe(y.endSec)}`, N = `${Ht(y.sourceKey)}${y.confidence == null ? "" : ` · ${Math.round(y.confidence * 100)}%`}`;
            return r("div", { key: y.id, className: "flex min-w-0 items-center gap-1.5 bg-card px-2 py-1.5" }, [
              r(kn, { key: "review", state: y.reviewState, includeLabel: !1 }),
              r("span", { key: "time", className: "min-w-0 flex-1 whitespace-nowrap font-mono text-xs text-foreground" }, x),
              r("span", {
                key: "provenance",
                className: "max-w-36 shrink truncate text-right text-[10px] text-secondary",
                title: N
              }, N)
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
function Ou({ candidates: e, processing: t, error: n, onConfirm: o, onClose: i }) {
  const a = Gd(e), [s, l] = K(() => /* @__PURE__ */ new Set()), [d, c] = K(() => new Set(a.map((y) => y.key))), u = a.flatMap((y) => d.has(y.key) ? y.candidates : []), m = (y) => l((x) => {
    const N = new Set(x);
    return N.has(y) ? N.delete(y) : N.add(y), N;
  }), p = (y) => c((x) => {
    const N = new Set(x);
    return N.has(y) ? N.delete(y) : N.add(y), N;
  }), h = (y) => y.assignment.map(({ slot: x, performer: N }) => `${x.label || `Slot ${x.sortOrder + 1}`}: ${N.name}`).join(", "), g = (y) => `segment-studio-auto-assign-${y.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (y) => {
      y.target === y.currentTarget && !t && i();
    },
    onKeyDownCapture: (y) => {
      y.key === "Enter" && y.target instanceof HTMLInputElement || Pt(y, {
        onCancel: t ? void 0 : i,
        onConfirm: u.length && !t ? () => o(u) : void 0
      });
    }
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-auto-assign-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
      e.length ? r("div", { className: "space-y-3" }, a.map((y) => r("section", { key: y.key, className: "overflow-hidden rounded-md border border-border bg-surface" }, [
        r("header", {
          key: "header",
          className: "flex min-w-0 flex-wrap items-center gap-2 border-b border-border px-3 py-2",
          style: { background: Zr(!1) }
        }, [
          r("input", {
            key: "selected",
            type: "checkbox",
            checked: d.has(y.key),
            disabled: t,
            onChange: () => p(y.key),
            "aria-label": `Include ${y.tagName} assignment: ${h(y)}`,
            className: "h-4 w-4 shrink-0 accent-violet-500"
          }),
          r("button", {
            key: "toggle",
            type: "button",
            disabled: t,
            "aria-expanded": s.has(y.key),
            "aria-controls": g(y),
            "aria-label": `${s.has(y.key) ? "Collapse" : "Expand"} ${y.tagName} assignment: ${h(y)}`,
            onClick: () => m(y.key),
            className: "shrink-0 rounded px-1 text-sm text-secondary hover:bg-muted/50 hover:text-foreground disabled:opacity-50"
          }, s.has(y.key) ? "▾" : "▸"),
          r(
            "span",
            { key: "tag", className: "min-w-24 flex-1 truncate text-sm font-semibold text-foreground" },
            y.tagName
          ),
          r(
            "span",
            { key: "performers", className: "flex min-w-0 flex-wrap items-center gap-2" },
            y.assignment.map(({ slot: x, performer: N }) => {
              const f = x.label || `Slot ${x.sortOrder + 1}`;
              return r("span", {
                key: x.slotDefinitionId,
                className: "flex items-center gap-1",
                "aria-label": `${f}: ${N.name}`
              }, [
                r("span", {
                  key: "assignment",
                  "aria-hidden": "true",
                  className: "max-w-28 truncate text-[10px] font-medium text-secondary",
                  title: `${f}: ${N.name}`
                }, `${f}: ${N.name}`),
                r(yr, {
                  key: "avatar",
                  performer: { id: N.performerId, name: N.name },
                  compact: !0
                })
              ]);
            })
          ),
          r(dn, { key: "states", counts: y.counts }),
          r("button", {
            key: "assign-group",
            type: "button",
            disabled: t,
            onClick: () => o(y.candidates),
            "aria-label": `Auto-Assign ${y.tagName}: ${h(y)}`,
            className: "shrink-0 rounded-md border border-violet-400/60 bg-violet-500/15 px-2 py-1 text-[10px] font-medium text-foreground hover:bg-violet-500/25 disabled:opacity-50"
          }, `Auto-Assign (${y.candidates.length})`)
        ]),
        s.has(y.key) ? r(
          "div",
          { key: "segments", id: g(y), className: "divide-y divide-border/70" },
          y.candidates.map((x) => {
            const N = x.endSec == null ? Fe(x.startSec) : `${Fe(x.startSec)} – ${Fe(x.endSec)}`, f = `${Ht(x.sourceKey)}${x.confidence == null ? "" : ` · ${Math.round(x.confidence * 100)}%`}`;
            return r("div", {
              key: x.id,
              className: "flex min-w-0 items-center gap-1.5 bg-card px-2 py-1.5"
            }, [
              r(kn, { key: "review", state: x.reviewState, includeLabel: !1 }),
              r(
                "span",
                { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
                x.tagName || "Tag segment"
              ),
              r(
                "span",
                { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" },
                N
              ),
              r("span", {
                key: "provenance",
                className: "max-w-28 shrink truncate text-right text-[10px] text-secondary",
                title: f
              }, f)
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
function Pu({ preview: e, onConfirm: t, onClose: n }) {
  const o = Number(e.selectedSegmentCount) || 0, i = Number(e.dependentSegmentCount) || 0, a = Number(e.deletedSegmentCount) || o + i, s = Number(e.retainedSharedSegmentCount) || 0, l = Number(e.deferredRejectedSegmentCount) || 0;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (d) => {
      d.target === d.currentTarget && n();
    },
    onKeyDownCapture: (d) => Pt(d, { onCancel: n, onConfirm: t })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-delete-rejected-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
function Lu({
  merge: e,
  processing: t,
  undoable: n = !1,
  cancelButtonRef: o,
  onConfirm: i,
  onClose: a
}) {
  const [s, l] = K(!1), d = ge(null);
  if (Uo({ confirmRef: d, cancelRef: o, confirmReady: !t }), !e) return null;
  const c = e.endSec == null ? "open end" : Fe(e.endSec);
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (u) => {
      u.target === u.currentTarget && !t && a();
    },
    onKeyDownCapture: (u) => Pt(u, {
      onCancel: t ? void 0 : a,
      onConfirm: t ? void 0 : () => i(s)
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-merge-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
        `${Fe(e.startSec)} – ${c}`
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
function ju(e) {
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
function Fu({ preview: e, loading: t, processing: n, error: o, cancelButtonRef: i, onConfirm: a, onClose: s }) {
  var m, p;
  const l = e ? e.createCount + e.linkCount : 0, d = ge(null);
  Uo({ confirmRef: d, cancelRef: i, confirmReady: !t && !n && l > 0 && !o });
  const c = ((m = e == null ? void 0 : e.outputs) == null ? void 0 : m.slice(0, 200)) || [], u = ju(c);
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (h) => {
      h.target === h.currentTarget && !n && s();
    },
    onKeyDownCapture: (h) => Pt(h, {
      onCancel: n ? void 0 : s,
      onConfirm: e && l > 0 && !n ? a : void 0
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-materialize-derived-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
                `${h.rootTagName} @ ${Fe(h.rootStartSec)}`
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
              h.outputs.map((g, y) => r("div", {
                key: `${g.ruleId}:${g.depth}:${y}`,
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
          (((p = e.outputs) == null ? void 0 : p.length) || 0) > c.length ? r(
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
function Gu({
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
  selectedPerformerSlots: p,
  performerSlots: h,
  detail: g,
  video: y,
  slotButtonRef: x,
  tagSearchRef: N,
  onDetailChange: f,
  setSaveMessage: E,
  acquireSaveLock: Y,
  onSlotsChanged: W,
  onRecordHistory: P,
  onCancelQueuedReview: L,
  splitSegment: $,
  duplicateSegment: S,
  provenance: k,
  lineage: D,
  onNavigateLineageItem: G,
  tagEditing: _,
  onCancelTagEditing: T,
  detailPanelRef: H,
  onReduceSelection: V
}) {
  var fe, ke, Se;
  const j = ge(null), X = ge(null), le = () => {
    var U;
    (U = X.current) == null || U.call(X), X.current = null;
  }, ie = ge(null), xe = ge(null), ce = ge(null), De = ge(null), [he, ae] = K(!1);
  ve(() => {
    j.current && (j.current.scrollTop = 0), ae(!1);
  }, [t == null ? void 0 : t.id]), ve(() => {
    var U, pe;
    he && ((pe = (U = ie.current) == null ? void 0 : U.querySelector("input, select, button")) == null || pe.focus({ preventScroll: !0 }));
  }, [he]);
  function ee() {
    ae(!1), requestAnimationFrame(() => {
      var U;
      return (U = x.current) == null ? void 0 : U.focus({ preventScroll: !0 });
    });
  }
  if (n.length > 1) {
    const U = !n.some((w) => w.isDerived), pe = e && m ? yc(h, n) : null, de = (pe == null ? void 0 : pe.map((w, F) => {
      var I;
      const A = n[F];
      return {
        segmentId: A.nativeSegmentId,
        itemId: A.published ? null : A.itemId,
        revision: (I = g.performerSlotRevisions) == null ? void 0 : I[A.id],
        slots: w
      };
    })) || [];
    return r(Do.Fragment, null, [
      r(gu, {
        key: "details",
        selectedGroups: o,
        selectedSegments: n,
        activeSegmentId: t == null ? void 0 : t.id,
        detailPanelRef: H,
        onReduceSelection: V,
        reviewable: e,
        tagEditable: U,
        slotsEditable: de.length > 0 && a == null,
        onEditSlots: () => ae(!0),
        slotButtonRef: x,
        saveMessage: i
      }),
      _ && U ? r("div", {
        key: "multi-tag-dialog-overlay",
        className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
        onMouseDown: (w) => {
          w.target === w.currentTarget && T();
        },
        onKeyDownCapture: (w) => Pt(w, { onCancel: T })
      }, r("section", {
        ref: N,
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
        r(gr, {
          key: "tag",
          entityType: "tag",
          value: null,
          selectedDisplay: "input",
          selectedLabel: "",
          onChange: (w, F) => w == null ? T() : d(w, F == null ? void 0 : F.label),
          disabled: a != null,
          placeholder: "Find a tag…",
          inputClassName: "w-full rounded-md border border-border bg-surface px-2 py-1.5 text-sm text-foreground",
          creatable: !1,
          allowCreate: !1
        }),
        r("button", {
          key: "cancel",
          type: "button",
          onClick: T,
          className: "rounded-md border border-border px-3 py-1.5 text-sm text-secondary hover:bg-muted/40"
        }, "Cancel")
      ])) : null,
      he && de.length > 0 ? r("div", {
        key: "performer-slot-dialog-overlay",
        className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
        onMouseDown: (w) => {
          w.target === w.currentTarget && ee();
        },
        onKeyDownCapture: (w) => {
          var A, I;
          if (!(typeof ((A = w.target) == null ? void 0 : A.closest) == "function" ? w.target.closest("input, textarea, select, [contenteditable='true']") : null) && !w.repeat && !w.ctrlKey && !w.altKey && !w.metaKey && !w.shiftKey && /^[1-9]$/.test(w.key) && ((I = De.current) != null && I.call(De, Number(w.key) - 1))) {
            w.preventDefault(), w.stopPropagation();
            return;
          }
          Pt(w, { onCancel: ee });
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
        r("div", { key: "body", className: "min-h-0 overflow-y-auto p-4" }, r(du, {
          videoId: y.id,
          targets: de,
          performerCandidates: g.performerCandidates || [],
          shortcutRef: De,
          acquireSaveLock: () => Y("slots", -1),
          onSaved: async ({ beforeState: w, afterState: F }) => {
            await P(
              "performer-slots.assign",
              `Assigned performers to ${de.length} segments`,
              w,
              F
            ), ee(), await W();
          },
          onConflict: W
        }))
      ])) : null
    ]);
  }
  return r("div", {
    ref: (U) => {
      j.current = U, H && (H.current = U);
    },
    tabIndex: -1,
    role: "region",
    "aria-label": "Selected segment editor",
    "data-active-segment-scroll": "true",
    className: "min-h-0 space-y-2 overflow-y-auto rounded-md border border-border bg-card p-3 focus:outline-none focus:ring-2 focus:ring-accent"
  }, [
    r("div", { key: "selected-header", className: "min-w-0 space-y-1.5" }, [
      r("div", { key: "title-row", className: "flex min-w-0 items-center gap-1.5" }, [
        e && t ? r(kn, { key: "state", state: t.reviewState, includeLabel: !1 }) : null,
        t != null && t.isDerived ? r(ro, { key: "derived" }) : null,
        t && _ ? r("div", {
          key: "tag-editor",
          ref: N,
          className: "min-w-0 flex-1",
          onKeyDownCapture: (U) => {
            U.key === "Escape" && (U.preventDefault(), U.stopPropagation(), T());
          },
          onKeyDown: (U) => {
            gc(U, t.tagName) && (U.preventDefault(), U.stopPropagation(), d(t.tagId));
          }
        }, r(gr, {
          entityType: "tag",
          value: t.tagId,
          selectedDisplay: "input",
          selectedLabel: t.tagName,
          onChange: (U, pe) => U == null ? T() : d(U, pe == null ? void 0 : pe.label),
          // Until lineage loads, the projection's derived flag says whether a rule sets the tag.
          disabled: ld(s ? a ?? -1 : null, t.id, l) || (D.data ? D.data.tagReadOnly === !0 : t.isDerived === !0),
          placeholder: "Find a tag…",
          inputClassName: "w-full rounded-md border border-border bg-surface px-2 py-1 text-sm text-foreground",
          creatable: !1,
          allowCreate: !1
        })) : t ? r("div", { key: "selected", className: "min-w-0 flex-1 truncate text-sm font-semibold text-foreground" }, t.tagName || "Tag segment") : r("div", { key: "none", className: "text-sm text-secondary" }, "No segment selected")
      ]),
      t ? r("div", { key: "timing-row", className: "flex items-center gap-2 font-mono text-xs text-secondary" }, [
        r("span", { key: "start" }, Fe(t.startSec)),
        t.endSec == null ? null : r("span", { key: "time-separator" }, "–"),
        t.endSec == null ? null : r("span", { key: "end" }, Fe(t.endSec))
      ]) : null,
      e && t && (u === "empty" || u === "partial") ? r("div", { key: "slots-row" }, r(su, { status: u })) : null,
      t && m && p.length > 0 ? r("div", {
        key: "slot-assignments",
        role: "group",
        "aria-label": "Performer slots",
        className: "rounded-md border border-border bg-surface p-2"
      }, r(es, {
        assignments: p.map((U) => {
          const pe = Sc(U);
          return {
            key: String(U.slotDefinitionId),
            label: pe.label,
            performer: pe.filled ? { id: Number(U.performerId), name: pe.performer } : null,
            title: pe.title
          };
        })
      })) : null,
      i ? r("span", { key: "save", role: "status", "aria-live": "polite", className: "block text-xs text-secondary" }, i) : null
    ]),
    t ? r(mu, {
      key: `provenance:${t.id}`,
      segment: t,
      provenance: k
    }) : null,
    t ? r("div", { key: "controls", hidden: !0 }, [
      r("section", { key: "lineage", "aria-label": "Segment lineage", className: "rounded-md border border-border bg-surface p-2" }, [
        r("h3", { key: "heading", className: "text-[11px] font-semibold uppercase tracking-wide text-secondary" }, "Lineage"),
        D.loading ? r("p", { key: "loading", className: "mt-1 text-xs text-secondary" }, "Loading lineage…") : D.error ? r("p", { key: "error", className: "mt-1 text-xs text-secondary" }, D.error) : D.data ? r("div", { key: "details", className: "mt-1 space-y-1 text-xs text-secondary" }, [
          r(
            "p",
            { key: "summary" },
            `${D.data.derived ? "Derived segment" : "Root segment"} · ${D.data.componentSize} segment${D.data.componentSize === 1 ? "" : "s"} · ${D.data.integrityState}`
          ),
          (fe = D.data.parents) != null && fe.length ? r("div", { key: "parents" }, [
            r("span", { key: "label" }, "Parents: "),
            ...D.data.parents.map((U) => r("button", {
              key: U.nodeId,
              type: "button",
              onClick: () => G(U.itemId),
              className: "mr-1 underline decoration-dotted hover:text-foreground"
            }, `${U.ruleKey} ${U.ruleVersion}`))
          ]) : null,
          (ke = D.data.children) != null && ke.length ? r("p", { key: "children" }, `Children: ${D.data.children.length}`) : null
        ]) : r("p", { key: "empty", className: "mt-1 text-xs text-secondary" }, "No lineage recorded.")
      ]),
      r("div", { key: "actions", className: "flex flex-wrap items-center gap-2" }, [
        r("button", { key: "apply", type: "button", disabled: s, onClick: c, className: "rounded-md border border-accent bg-accent/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent/25 disabled:opacity-50" }, "Save timing"),
        e ? r("button", {
          key: "slots",
          ref: x,
          type: "button",
          disabled: a != null || !m || p.length === 0,
          onClick: () => ae(!0),
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50",
          title: m ? p.length === 0 ? "No performer slots are defined for this segment tag." : "Assign performers; candidates matching each slot's gender hints are ranked first." : "Performer slot details are unavailable for your current access."
        }, p.length === 0 ? "No performer slots" : "Edit performer slots") : null,
        r("button", {
          key: "split",
          type: "button",
          disabled: s,
          onClick: $,
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
        }, "Split at playhead"),
        r("button", {
          key: "duplicate",
          type: "button",
          disabled: s,
          onClick: () => S(!1),
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
        }, "Duplicate in place"),
        r("button", {
          key: "duplicate-at-playhead",
          type: "button",
          disabled: s,
          onClick: () => S(!0),
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50"
        }, "Duplicate at playhead")
      ])
    ]) : null,
    he && e && t && m && p.length > 0 ? r("div", {
      key: "performer-slot-dialog-overlay",
      className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
      onMouseDown: (U) => {
        U.target === U.currentTarget && ee();
      },
      onKeyDownCapture: (U) => {
        var de, w;
        if (!(typeof ((de = U.target) == null ? void 0 : de.closest) == "function" ? U.target.closest("input, textarea, select, [contenteditable='true']") : null) && !U.repeat && !U.ctrlKey && !U.altKey && !U.metaKey && !U.shiftKey && /^[1-9]$/.test(U.key) && ((w = ce.current) != null && w.call(ce, Number(U.key) - 1))) {
          U.preventDefault(), U.stopPropagation();
          return;
        }
        Pt(U, {
          onCancel: ee,
          onConfirm: () => {
            var F;
            return (F = xe.current) == null ? void 0 : F.click();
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
      r("div", { key: "body", className: "min-h-0 overflow-y-auto p-4" }, r(lu, {
        key: `${t.id}:${g.performerSlotsRevision || g.slotRevision || ""}`,
        videoId: y.id,
        segmentId: t.nativeSegmentId,
        itemId: t.published ? null : t.itemId,
        slots: p,
        revision: (Se = g.performerSlotRevisions) == null ? void 0 : Se[t.id],
        performerCandidates: g.performerCandidates || [],
        confirmRef: xe,
        shortcutRef: ce,
        onOptimisticSave: (U) => {
          const pe = Y("slots", t.id);
          if (!pe)
            return E("Wait for the current save to finish before saving performer slots."), !1;
          X.current = pe, f((de) => Bn(
            de,
            t.id,
            U
          ), y.id), E("Saving performer slots…"), ee();
        },
        onSaved: async (U, { beforeState: pe, afterState: de }) => {
          f((w) => Bn(
            w,
            t.id,
            U.slots || [],
            U.revision
          ), y.id), E("Performer slots saved.");
          try {
            await P(
              "performer-slots.assign",
              "Assigned performers",
              pe,
              de
            ), await W(U) || L([t]);
          } finally {
            le();
          }
        },
        onRollback: async (U, pe) => {
          L([t]), f((de) => {
            var w;
            return Bn(
              de,
              t.id,
              U,
              (w = g.performerSlotRevisions) == null ? void 0 : w[t.id]
            );
          }, y.id), E(pe.message || "Unable to save performer slots.");
          try {
            pe.status === 409 && await W();
          } finally {
            le();
          }
        },
        onConflict: W
      }))
    ])) : null
  ]);
}
function Bu({ segments: e, shotBoundaries: t = [], segmentGroups: n, performerSlots: o = [], collapsedGroupKeys: i = [], selectedGroupKey: a, selectedSegmentId: s, selectedSegmentIds: l = [], duration: d, currentTime: c, zoom: u, onZoomChange: m, onSelectGroup: p, onToggleGroup: h, onSelect: g, onSelectSegments: y, onSelectAll: x, onConfigureTag: N, onSeekTime: f, centerRef: E, showReviewState: Y = !0, swimlaneTitleWidth: W, onSwimlaneTitleWidthChange: P }) {
  const L = ge(null), $ = ge(null), [S, k] = K(0), [D, G] = K({ scrollTop: 0, height: 320 }), [_, T] = K(null), H = qe(
    () => Sn(e, n, o),
    [e, n, o]
  ), V = qe(
    () => Ya(o),
    [o]
  ), j = qe(() => qo(H), [H]), X = qe(
    () => Ic(j, i, Qa(j)),
    [j, i]
  ), le = qe(
    () => Xa(X.rows, Math.max(0, D.scrollTop - 24), D.height),
    [X, D]
  ), ie = Math.max(0, Number(d) || 0), xe = Rl(S), ce = Br(W, xe), De = ce / 16, he = $l(c, ie, De), ae = kl(ie), ee = wl(ie, Math.max(1, S - De * 16), u), fe = ae.filter((I, b) => b === 0 || b % ee === 0), ke = qe(() => H.map((I) => `${I.key}:${I.trackCount}:${I.markers.map(({ segment: b, track: B }) => `${b.id}:${b.startSec}:${b.endSec ?? ""}:${B}`).join(",")}`).join("|"), [H]);
  function Se() {
    const I = $.current;
    if (!I) return;
    const b = I.querySelector("[data-timeline-track]"), B = I.firstElementChild, O = b == null ? void 0 : b.getBoundingClientRect(), Q = B == null ? void 0 : B.getBoundingClientRect(), C = O && Q ? Math.max(0, O.left - Q.left) : De * 16, ue = (Q == null ? void 0 : Q.width) ?? I.scrollWidth;
    I.scrollTo({
      left: Cl(c, ie, ue, I.clientWidth, C, ba),
      behavior: "smooth"
    });
  }
  ve(() => (E.current = Se, () => {
    E.current === Se && (E.current = null);
  })), ve(() => {
    Se();
  }, [u]);
  function U() {
    const I = $.current, b = X.rows.find((ue) => ue.kind === "lane" && ue.lane.markers.some(({ segment: Ie }) => Ie.id === s));
    if (!I || !b) return;
    const B = 24, O = b.top + B, Q = O + b.height;
    let C = I.scrollTop;
    O < I.scrollTop + B ? C = Math.max(0, O - B) : Q > I.scrollTop + I.clientHeight && (C = Math.max(0, Q - I.clientHeight)), C !== I.scrollTop && (I.scrollTop = C), G({ scrollTop: C, height: I.clientHeight });
  }
  ve(() => {
    U();
  }, [s, ke, X]), ve(() => {
    const I = $.current, b = X.rows.find((ue) => ue.kind === "group" && ue.group.key === a);
    if (!I || !b) return;
    const B = 24, O = b.top + B, Q = O + b.height;
    let C = I.scrollTop;
    O < I.scrollTop + B ? C = Math.max(0, O - B) : Q > I.scrollTop + I.clientHeight && (C = Math.max(0, Q - I.clientHeight)), C !== I.scrollTop && (I.scrollTop = C), G({ scrollTop: C, height: I.clientHeight });
  }, [a, X]), ve(() => {
    const I = $.current;
    if (!I || typeof ResizeObserver > "u") return;
    const b = () => {
      k(I.clientWidth), G({ scrollTop: I.scrollTop, height: I.clientHeight }), U();
    }, B = new ResizeObserver(b);
    return B.observe(I), b(), () => B.disconnect();
  }, [s, ke, X]);
  function pe(I) {
    if (!(ie > 0)) return;
    const b = I.currentTarget.getBoundingClientRect(), B = Math.min(1, Math.max(0, (I.clientX - b.left) / b.width));
    f(B * ie);
  }
  function de(I) {
    const b = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: -10,
      PageUp: 10
    };
    let B = null;
    Object.hasOwn(b, I.key) && (B = c + b[I.key]), I.key === "Home" && (B = 0), I.key === "End" && (B = ie), B != null && (I.preventDefault(), I.stopPropagation(), f(Math.min(ie, Math.max(0, B))));
  }
  function w(I) {
    var B;
    const b = (B = L.current) == null ? void 0 : B.getBoundingClientRect();
    b && P(Br(I.clientX - b.left, xe));
  }
  function F(I) {
    const b = I.shiftKey ? 40 : 16;
    let B = null;
    I.key === "ArrowLeft" && (B = ce - b), I.key === "ArrowRight" && (B = ce + b), I.key === "Home" && (B = 160), I.key === "End" && (B = xe), B != null && (I.preventDefault(), I.stopPropagation(), P(Br(B, xe)));
  }
  const A = "rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50";
  return r("section", {
    ref: L,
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
      r("button", { key: "out", type: "button", className: A, disabled: u <= 1, onClick: () => m(qr(u - 0.5)), "aria-label": "Zoom out", title: "Zoom out (-)" }, "−"),
      r("button", { key: "fit", type: "button", className: A, disabled: u === 1, onClick: () => m(1), "aria-label": "Fit timeline", title: "Fit timeline (0)" }, `${Math.round(u * 100)}%`),
      r("button", { key: "in", type: "button", className: A, disabled: u >= 8, onClick: () => m(qr(u + 0.5)), "aria-label": "Zoom in", title: "Zoom in (+)" }, "+"),
      r("button", { key: "center", type: "button", className: A, onClick: Se, "aria-label": "Center playhead", title: "Center playhead (H)" }, "◎")
    ]),
    r("div", {
      key: "title-separator",
      role: "separator",
      tabIndex: 0,
      "aria-label": "Resize swimlane titles",
      "aria-orientation": "vertical",
      "aria-valuemin": 160,
      "aria-valuemax": Math.round(xe),
      "aria-valuenow": Math.round(ce),
      "aria-valuetext": `${Math.round(ce)} pixels wide`,
      title: "Drag or use Left/Right to resize · Shift for larger steps · double-click to reset",
      onPointerDown: (I) => {
        I.currentTarget.setPointerCapture(I.pointerId), w(I);
      },
      onPointerMove: (I) => {
        I.currentTarget.hasPointerCapture(I.pointerId) && w(I);
      },
      onKeyDown: F,
      onDoubleClick: () => P(Ot.swimlaneTitleWidth),
      className: "absolute bottom-0 z-50 flex w-2 items-center justify-center hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent",
      style: { top: "2.25rem", left: `${ce - 4}px`, touchAction: "none", cursor: "col-resize" }
    }, r("span", { className: "h-16 w-1 rounded-full bg-border" })),
    r("div", {
      key: "scroll",
      ref: $,
      onScroll: (I) => G({
        scrollTop: I.currentTarget.scrollTop,
        height: I.currentTarget.clientHeight
      }),
      className: "min-h-0 flex-1 overflow-x-auto overflow-y-auto"
    }, r("div", { style: Tl(u) }, [
      r("div", { key: "axis", "data-timeline-axis": "true", className: "sticky top-0 z-30 grid border-b border-border bg-surface", style: { gridTemplateColumns: `${De}rem minmax(0,1fr)`, height: "1.5rem" } }, [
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
          "aria-valuetext": Fe(c),
          className: "relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent",
          onClick: pe,
          onKeyDown: de
        }, fe.map((I, b) => r("span", {
          key: I,
          className: `absolute top-0 ${Nl(b, fe.length, ie > 0 ? I / ie * 100 : 0)} font-mono text-[10px] text-secondary`,
          style: Il(b, fe.length, ie > 0 ? I / ie * 100 : 0)
        }, Fe(I))).concat(t.map((I) => {
          const b = ie > 0 ? I.startSec / ie * 100 : 0;
          return r("button", {
            key: `shot-boundary:${I.startSec}`,
            type: "button",
            "data-shot-boundary-marker": "true",
            "aria-label": `Shot ${Fe(I.startSec)} – ${Fe(I.endSec)}`,
            title: `Shot boundary · ${I.source || "manual"} · ${Fe(I.startSec)} – ${Fe(I.endSec)}`,
            className: "group absolute top-0 z-10 h-full cursor-pointer border-0 bg-transparent p-0",
            style: { left: `${b}%`, width: "2px" },
            onClick: (B) => {
              B.stopPropagation(), f(I.startSec);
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
            ...Ti(he),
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
        style: H.length > 0 ? { height: X.height } : void 0
      }, [
        H.length > 0 ? r("span", {
          key: "playhead",
          "data-timeline-playhead": "body",
          "aria-hidden": "true",
          className: "pointer-events-none absolute inset-y-0 z-30",
          style: {
            ...Ti(he, !0),
            width: "2px",
            backgroundColor: "var(--color-accent)"
          }
        }) : null,
        H.length === 0 ? r("p", { key: "empty", className: "px-3 py-4 text-xs text-secondary" }, "No segments match the current filter.") : le.map((I) => {
          var te;
          const b = I.group, B = i.includes(b.key), O = a === b.key, Q = Zr(O, b.color);
          if (I.kind === "group") return r("div", {
            key: I.key,
            "data-segment-group": b.key,
            "data-segment-group-collapsed": B ? "true" : "false",
            className: "absolute left-0 right-0 grid border-b border-border",
            style: {
              gridTemplateColumns: `${De}rem minmax(0,1fr)`,
              backgroundColor: Q,
              top: I.top,
              height: I.height
            }
          }, [
            r("button", {
              key: "name",
              type: "button",
              onClick: (v) => {
                if (v.metaKey || v.ctrlKey) {
                  y(b.lanes.flatMap((R) => R.markers.map((ne) => ne.segment.id)));
                  return;
                }
                p(b.key), h(b.key);
              },
              "aria-expanded": !B,
              "aria-current": O ? "true" : void 0,
              "data-selected-timeline-group": O ? "true" : "false",
              className: "sticky left-0 z-40 flex min-w-0 items-center gap-1.5 border-l-4 border-r border-border px-2 text-left hover:ring-1 hover:ring-inset hover:ring-accent/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent",
              style: {
                borderLeftColor: sc(b),
                backgroundColor: Q,
                // Headers are tinted by their own group colors, so selection needs the accent to stand out.
                // An outline leaves the box-shadow hover and focus rings free.
                ...O ? { outline: "1px solid var(--color-accent)", outlineOffset: "-1px" } : {}
              },
              title: `${B ? "Expand" : "Collapse"} ${b.name}`
            }, [
              r("span", { key: "chevron", "aria-hidden": "true", className: "shrink-0 text-[10px] text-secondary" }, B ? "▶" : "▼"),
              r("span", { key: "label", className: "truncate text-xs font-semibold capitalize text-foreground" }, b.name)
            ]),
            r(
              "div",
              { key: "summary", className: "flex min-w-0 items-center justify-between gap-2 px-2" },
              B ? [
                r(
                  "span",
                  { key: "lanes", className: "truncate rounded-full bg-card px-2 py-0.5 text-[10px] text-secondary" },
                  `${b.lanes.length} swimlane${b.lanes.length === 1 ? "" : "s"} hidden`
                ),
                Y ? r(dn, { key: "states", counts: b.counts }) : null
              ] : null
            )
          ]);
          const C = I.lane, ue = ac(I.laneIndex), Ie = C.markers.some(({ segment: v }) => v.id === s);
          return r("div", {
            key: I.key,
            "data-grouped-swimlane": b.key,
            className: "absolute left-0 right-0 grid border-b border-border",
            style: {
              gridTemplateColumns: `${De}rem minmax(0,1fr)`,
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
              style: lc(Ie, ue, b.color),
              title: `${pr(C)} · Cmd/Ctrl+click to toggle all segments`,
              "aria-label": pr(C),
              onClick: (v) => {
                (v.metaKey || v.ctrlKey) && y(C.markers.map((R) => R.segment.id));
              },
              onMouseEnter: () => T(C.key),
              onMouseLeave: () => T((v) => v === C.key ? null : v)
            }, [
              C.tagId != null ? r("button", {
                key: "configure",
                type: "button",
                onClick: (v) => {
                  v.stopPropagation(), N({ tagId: C.tagId, tagName: C.label, trigger: v.currentTarget });
                },
                "aria-label": `Configure ${C.label}`,
                title: "Configure tag",
                className: "absolute left-0.5 flex items-center justify-center rounded text-secondary opacity-0 transition-opacity hover:bg-muted/60 hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-accent",
                style: { width: "1.125rem", height: "1.125rem", fontSize: "1rem", lineHeight: 1, opacity: _ === C.key ? 1 : void 0 }
              }, "⚙") : null,
              r("span", { key: "name", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" }, C.label),
              (te = C.performers) != null && te.length ? r(to, {
                key: "performers",
                performers: C.performers,
                performerAssignments: C.performerAssignments
              }) : null,
              Y ? r(dn, { key: "counts", counts: C.counts }) : null
            ]),
            r("div", { key: "track", className: "relative" }, C.markers.map(({ segment: v, track: R }) => {
              var gt;
              const ne = So(v.startSec, ie), se = v.endSec == null ? v.startSec : Math.max(v.startSec, v.endSec), J = Math.max(0, So(se, ie) - ne), je = l.includes(v.id), Re = v.id === s, Te = Ho(V.get(v.id)), Pe = v.endSec == null ? Fe(v.startSec) : `${Fe(v.startSec)} – ${Fe(v.endSec)}`, Ue = (gt = Va[Te]) == null ? void 0 : gt.label;
              return r("button", {
                key: v.id,
                type: "button",
                onClick: (Ge) => {
                  Ge.stopPropagation(), g(v, {
                    additive: Ge.metaKey || Ge.ctrlKey,
                    rangeSegmentIds: Ge.shiftKey ? C.markers.map((ft) => ft.segment.id) : null
                  });
                },
                "aria-pressed": je,
                "aria-current": Re ? "true" : void 0,
                "data-selected-timeline-marker": Re ? "true" : void 0,
                "data-selected-segment-shortcut-target": Re ? "true" : void 0,
                "aria-label": Y ? `${v.tagName || "Tag segment"}${C.performerLabel ? `, ${C.performerLabel}` : ""}, ${v.reviewState}${Ue ? `, ${Ue}` : ""}, ${Pe}` : `${v.tagName || "Tag segment"}${C.performerLabel ? `, ${C.performerLabel}` : ""}, ${Pe}`,
                title: Y ? `${v.tagName || "Tag segment"}${C.performerLabel ? ` · ${C.performerLabel}` : ""} · ${v.reviewState}${Ue ? ` · ${Ue}` : ""} · ${Pe}` : `${v.tagName || "Tag segment"}${C.performerLabel ? ` · ${C.performerLabel}` : ""} · ${Pe}`,
                className: "absolute rounded-sm border",
                style: {
                  borderColor: "var(--color-border)",
                  ...Y ? rc(v.reviewState, je, Te, Re) : oc(je, Re),
                  left: `${ne}%`,
                  top: `${dc(R)}rem`,
                  width: ic(v.endSec, J),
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
function Yo({
  tagId: e,
  tagName: t,
  performerSlotsEnabled: n = !0,
  onSaved: o,
  onClose: i
}) {
  const [a, s] = K(null), [l, d] = K([]), [c, u] = K(null), [m, p] = K(""), [h, g] = K(!0), [y, x] = K(null), [N, f] = K(""), [E, Y] = K(!1), [W, P] = K(!1), L = ge(null), $ = ge(0);
  ve(() => {
    const H = requestAnimationFrame(() => {
      var V;
      return (V = L.current) == null ? void 0 : V.focus({ preventScroll: !0 });
    });
    return () => cancelAnimationFrame(H);
  }, [e]), ve(() => {
    const H = new AbortController();
    return g(!0), f(""), Promise.all([
      n ? re(`/slot-definitions/${e}`, { signal: H.signal }) : Promise.resolve(null),
      re("/segment-groups", { signal: H.signal })
    ]).then(([V, j]) => {
      const X = j.find((le) => (le.tags || []).some((ie) => Number(ie.tagId) === Number(e)));
      s(V), d(j), u((X == null ? void 0 : X.id) ?? null), p(X == null ? "" : String(X.id)), Y(!1), P(!1);
    }).catch((V) => {
      V.name !== "AbortError" && f(V.message || "Unable to load tag configuration.");
    }).finally(() => {
      H.signal.aborted || g(!1);
    }), () => H.abort();
  }, [n, e]);
  function S(H, V) {
    s({
      ...a,
      definitions: a.definitions.map((j, X) => X === H ? { ...j, ...V } : j)
    });
  }
  function k(H, V) {
    const j = H + V;
    if (j < 0 || j >= a.definitions.length) return;
    const X = [...a.definitions];
    [X[H], X[j]] = [X[j], X[H]], s({
      ...a,
      definitions: X.map((le, ie) => ({ ...le, sortOrder: ie }))
    });
  }
  function D(H) {
    const V = a.definitions[H], j = Number(V.assignmentCount) || 0, X = j === 0 ? "" : ` and its ${j} assignment${j === 1 ? "" : "s"}`, le = V.derivationRules || [], ie = le.length === 0 ? "" : `

Its performer slot mapping will also be removed from ${le.length === 1 ? "this derivation rule" : `these ${le.length} derivation rules`}:
${le.map((xe) => `• ${xe}`).join(`
`)}`;
    window.confirm(`Delete “${Lt(V)}”${X}?${ie}`) && (j > 0 && Y(!0), le.length > 0 && P(!0), s({
      ...a,
      definitions: a.definitions.filter((xe, ce) => ce !== H).map((xe, ce) => ({ ...xe, sortOrder: ce }))
    }));
  }
  async function G() {
    var V;
    x("slots"), f("Saving performer slots…");
    let H;
    try {
      H = await re(`/slot-definitions/${e}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: a.revision,
          allowSamePerformerInMultipleSlots: !!a.allowSamePerformerInMultipleSlots,
          confirmDeleteAssigned: E,
          confirmRemoveDerivationRuleMappings: W,
          definitions: a.definitions.map((j, X) => {
            var le;
            return {
              id: j.id || void 0,
              label: ((le = j.label) == null ? void 0 : le.trim()) || null,
              sortOrder: X,
              genderHints: j.genderHints || []
            };
          })
        })
      }), s(H), Y(!1), P(!1);
    } catch (j) {
      j.status === 409 ? (f("Performer slots changed elsewhere; current values were reloaded."), (V = j.payload) != null && V.current && (s(j.payload.current), Y(!1), P(!1))) : f(j.message || "Unable to save performer slots."), x(null);
      return;
    }
    try {
      await o(), f("Performer slots saved.");
    } catch {
      f("Performer slots saved, but the editor could not be refreshed.");
    } finally {
      x(null);
    }
  }
  async function _() {
    const H = m === "" ? null : Number(m);
    if (H !== c) {
      x("group"), f("Saving tag group…");
      try {
        await re(`/segment-groups/tags/${e}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId: H })
        });
      } catch (V) {
        f(V.message || "Unable to assign the tag group."), x(null);
        return;
      }
      try {
        const [V, j] = await Promise.allSettled([
          re("/segment-groups"),
          o()
        ]);
        if (V.status === "fulfilled") {
          d(V.value);
          const X = V.value.find((ie) => (ie.tags || []).some((xe) => Number(xe.tagId) === Number(e))), le = (X == null ? void 0 : X.id) ?? null;
          u(le), p(le == null ? "" : String(le));
        }
        f(
          V.status === "fulfilled" && j.status === "fulfilled" ? "Tag group saved." : "Tag group saved, but the configuration could not be fully refreshed."
        );
      } finally {
        x(null);
      }
    }
  }
  l.find((H) => Number(H.id) === Number(c));
  const T = "rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50";
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (H) => {
      H.target === H.currentTarget && !y && i();
    },
    onKeyDownCapture: (H) => Pt(H, {
      onCancel: y ? void 0 : i
    })
  }, r("section", {
    ref: L,
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-inline-tag-configuration-title",
    tabIndex: -1,
    onKeyDownCapture: Yt,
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
            disabled: y != null,
            onChange: (H) => p(H.target.value),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "ungrouped", value: "" }, "Ungrouped"),
            ...l.map((H) => r("option", { key: H.id, value: String(H.id) }, H.name))
          ])
        ]),
        h ? null : r("button", {
          key: "save",
          type: "button",
          disabled: y != null || (m === "" ? null : Number(m)) === c,
          onClick: _,
          className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        }, y === "group" ? "Saving…" : "Save tag group")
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
              disabled: y != null,
              onChange: (H) => s({ ...a, allowSamePerformerInMultipleSlots: H.target.checked })
            }),
            r("span", { key: "label" }, "Allow the same performer in multiple slots")
          ]),
          ...(a.definitions || []).map((H, V) => r("article", {
            key: H.id || H._clientKey,
            className: "grid gap-2 rounded-md border border-border bg-surface p-3 sm:grid-cols-[1fr_1fr_auto]"
          }, [
            r("label", { key: "name", className: "space-y-1 text-xs text-secondary" }, [
              r("span", { key: "label" }, "Slot label"),
              r("input", {
                key: "input",
                value: H.label || "",
                disabled: y != null,
                onChange: (j) => S(V, { label: j.target.value }),
                className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm"
              })
            ]),
            r("fieldset", { key: "hints", className: "space-y-1 text-xs text-secondary" }, [
              r("legend", { key: "label" }, "Gender hints"),
              r("div", { key: "choices", className: "flex flex-wrap gap-x-3 gap-y-1" }, hl.map((j) => r("label", { key: j, className: "inline-flex items-center gap-1" }, [
                r("input", {
                  key: "input",
                  type: "checkbox",
                  disabled: y != null,
                  checked: (H.genderHints || []).includes(j),
                  onChange: (X) => S(V, {
                    genderHints: X.target.checked ? [.../* @__PURE__ */ new Set([...H.genderHints || [], j])] : (H.genderHints || []).filter((le) => le !== j)
                  })
                }),
                r("span", { key: "text" }, eo(j))
              ])))
            ]),
            r("div", { key: "actions", className: "flex items-end gap-1" }, [
              r("span", { key: "count", className: "mr-1 text-xs text-secondary" }, `${H.assignmentCount || 0} assigned`),
              r("button", { key: "up", type: "button", disabled: y != null || V === 0, onClick: () => k(V, -1), className: T, "aria-label": `Move ${Lt(H)} up` }, "↑"),
              r("button", { key: "down", type: "button", disabled: y != null || V === a.definitions.length - 1, onClick: () => k(V, 1), className: T, "aria-label": `Move ${Lt(H)} down` }, "↓"),
              r("button", { key: "delete", type: "button", disabled: y != null, onClick: () => D(V), className: `${T} text-red-300` }, "Delete")
            ])
          ])),
          r("div", { key: "buttons", className: "flex items-center gap-2" }, [
            r("button", {
              key: "add",
              type: "button",
              disabled: y != null,
              onClick: () => s({
                ...a,
                definitions: [...a.definitions, {
                  _clientKey: `new-${++$.current}`,
                  label: "",
                  sortOrder: a.definitions.length,
                  genderHints: [],
                  assignmentCount: 0
                }]
              }),
              className: T
            }, "Add slot"),
            r("button", {
              key: "save",
              type: "button",
              disabled: y != null,
              onClick: G,
              className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
            }, y === "slots" ? "Saving…" : "Save performer slots")
          ])
        ]) : null
      ]) : null,
      N ? r("p", { key: "message", role: "status", className: "text-sm text-secondary" }, N) : null
    ]),
    r(
      "footer",
      { key: "footer", className: "flex items-center justify-end border-t border-border px-5 py-4" },
      r("button", {
        type: "button",
        disabled: y != null,
        onClick: i,
        className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50"
      }, "Close")
    )
  ]));
}
function Ku(e, t, n) {
  if (!(e != null && e.disabled) || !n) return !1;
  const o = (t == null ? void 0 : t.querySelector(`[data-action-id="${n}"]:not(:disabled)`)) || (t == null ? void 0 : t.querySelector("button:not(:disabled)"));
  return o ? (o.focus(), !0) : !1;
}
function _u(e) {
  const { acquireSaveLock: t, activeFilterCount: n, allSwimlanes: o, approvalFacetCounts: i, autoAssignCandidates: a, autoAssignError: s, autoAssignOpen: l, autoAssignPerformers: d, autoAssigning: c, cancelQueuedReviewsForSegments: u, canMoveSelectionToBin: m, captureTrainingExport: p, centerTimelineRef: h, closeEditorFilters: g, closeFirstSegmentTagDialog: y, closeMaterializeDialog: x, closeMergeConfirmation: N, closePublishApprovedDialog: f, closeTagEditing: E, collapsedSegmentGroups: Y, commonActionsRef: W, compatibilityMode: P, configuringTag: L, createSegment: $, creatingSegmentId: S, currentTime: k, deleteRejectedSegments: D, detail: G, detailPanelRef: _, detailWidth: T, duplicateSegment: H, editorFilters: V, editorLayout: j, editorRef: X, exportingExamples: le, filtersButtonRef: ie, filtersOpen: xe, firstSegmentTagOpen: ce, focusRowRef: De, handleSeparatorKeyDown: he, handleSeparatorPointerDown: ae, handleSeparatorPointerMove: ee, hasNextUnreviewed: fe, hasPreviousUnreviewed: ke, hideDerivedSegments: Se, history: U, historyOpen: pe, historySaving: de, horizontalLayoutSize: w, importNativeSegments: F, incorrectExamples: A, incorrectExamplesOpen: I, lineage: b, markerRailWidth: B, materializeButtonRef: O, materializeCancelButtonRef: Q, materializeDerivedSegments: C, materializeError: ue, materializeLoading: Ie, materializeOpen: te, materializePreview: v, materializing: R, mediaStackRef: ne, mergeCancelButtonRef: se, mergeConfirmation: J, mergeSaving: je, mergeSelectedSwimlane: Re, nativeImportState: Te, onDetailChange: Pe, onNavigate: Ue, onReload: gt, onSlotsChanged: Ge, openPublishApprovedDialog: ft, panelSeparatorProps: ot, pendingInitialSeekRef: Le, performerSlots: rt, performerSlotsAvailable: xt, playbackControlsRef: lt, previewDerivedSegments: ht, provenance: Ze, provenanceSources: it, publishApprovedCancelButtonRef: z, publishApprovedDrafts: Z, publishApprovedError: me, publishApprovedOpen: be, quickSearchOpen: ye, railScrollRef: Ae, railToggleRef: Me, recordHistoryAction: Xe, rejectedDeletionPreview: we, removeIncorrectExample: He, removingExampleId: We, restoreHistoryTarget: Ve, runEditorAction: Oe, saveMessage: et, saveTag: Ke, saveTiming: Be, savingSegmentId: Ce, editorHeldByOtherWork: Bt, segmentCreationPending: ze, selectionBusy: vt, seekRef: Dt, segmentGroups: nt, segmentRailLayout: Ee, segments: $e, selectAllVideoSegments: dt, selectSegment: kt, selectSegmentCollection: bt, selectedGroups: qt, selectedPerformerSlots: St, selectedSegment: Ct, selectedSegmentGroupKey: tn, selectedSegmentIds: un, selectedSegments: nn, selectedSlotStatus: zn, setAutoAssignError: Hn, setAutoAssignOpen: Sr, setConfiguringTag: xr, setCurrentTime: qn, setEditorFilters: kr, setEditorLayout: Wn, setFiltersOpen: mn, setHideDerivedSegments: wn, setHistoryOpen: Nn, setIncorrectExamplesOpen: wr, setQuickSearchOpen: Vn, setRailViewport: oo, setRejectedDeletionPreview: Jn, setSaveMessage: Yn, setSelectedSegmentGroupKey: Qn, setSelectedSegmentId: In, setShortcutsOpen: Nr, setTimelineZoom: Ir, shotBoundaries: Xn, shortcutsOpen: gn, slotButtonRef: Zn, splitLayout: Kt, splitSegment: $t, stepVideoFrame: er, tagEditing: tr, tagSearchRef: Cr, timelineDuration: $r, timelineRatioBounds: Cn, timelineZoom: nr, toggleSegmentGroup: Tr, toggleSegmentRail: io, updateTimelineRatio: rr, video: at, videoPerformers: $n, visibleCounts: st, visibleSegmentRailRows: wt, visibleSegments: Rr, wideLayout: fn, workspaceRef: Wt } = e;
  Vd(at ? at.title || `Video ${at.id}` : null);
  const Tt = qe(
    () => $e.filter((q) => Xr(q)),
    [$e]
  ), Er = ul(Po), pn = Tt.length, Tn = ge(null), or = qe(() => () => Nn(!1), [Nn]), Rn = v ? v.createCount + v.linkCount : null, yn = nn.length > 0, En = nn.length === 1, ao = yn && nn.every((q) => q.reviewState === "approved"), so = yn && nn.every((q) => q.reviewState === "rejected"), rn = [
    // Segment edits queue behind saves of other segments; only saves of the selection, or work that
    // holds the whole editor, disable them.
    // A create already waiting would be repeated by a second press, so it waits for that one.
    { id: "marker.create", label: "New segment", disabled: Bt || ze },
    // Retagging several segments at once holds the whole editor, so it waits for every save.
    { id: "marker.editTag", label: "Edit tag", disabled: vt || !yn || nn.length > 1 && Ce != null },
    { id: "marker.setStart", label: "Set start", disabled: vt || !En },
    { id: "marker.setEnd", label: "Set end", disabled: vt || !En },
    { id: "marker.split", label: "Split", disabled: vt || !En },
    ...P ? [
      { id: "navigation.previousUnreviewedGlobal", label: "Previous unreviewed", disabled: !ke, focusWhenDisabled: "navigation.nextUnreviewedGlobal" },
      { id: "marker.confirm", label: ao ? "Unapprove" : "Approve", disabled: vt || !yn, tone: "approve" },
      { id: "marker.reject", label: so ? "Unreject" : "Reject", disabled: vt || !yn, tone: "reject" },
      { id: "navigation.nextUnreviewedGlobal", label: "Next unreviewed", disabled: !fe, focusWhenDisabled: "navigation.previousUnreviewedGlobal" }
    ] : [],
    ...P ? [] : [
      { id: "marker.moveToBin", label: "Move to bin", disabled: Ce != null || !m, tone: "reject" }
    ]
  ];
  function Qt(q) {
    const Je = un.includes(q.id), jt = q.id === (Ct == null ? void 0 : Ct.id), ct = q.endSec == null ? Fe(q.startSec) : `${Fe(q.startSec)} – ${Fe(q.endSec)}`, Rt = `${Ht(q.sourceKey)}${q.confidence != null ? ` · ${Math.round(q.confidence * 100)}%` : ""}`;
    return r("button", {
      key: q.id,
      type: "button",
      onClick: (Et) => kt(q, { additive: Et.metaKey || Et.ctrlKey }),
      "aria-pressed": Je,
      "aria-current": jt ? "true" : void 0,
      "data-selected-segment-shortcut-target": jt ? "true" : void 0,
      "aria-label": P ? `${q.tagName || "Tag segment"}, ${q.reviewState}${q.isDerived ? ", derived segment" : ""}, ${ct}` : `${q.tagName || "Tag segment"}${q.isDerived ? ", derived segment" : ""}, ${ct}`,
      className: "relative mb-1 w-full rounded-md border border-border bg-card px-2 py-1.5 text-left transition-colors hover:bg-muted/40 last:mb-0",
      style: Wa(Je, jt)
    }, [
      r("div", { key: "row", className: "flex min-w-0 items-center gap-1.5" }, [
        P ? r(kn, { key: "review", state: q.reviewState, includeLabel: !1 }) : null,
        q.isDerived ? r(ro, { key: "derived" }) : null,
        r(
          "span",
          { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
          q.tagName || "Tag segment"
        ),
        r("span", { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" }, ct),
        r("span", {
          key: "provenance",
          className: "max-w-24 shrink truncate text-right text-[10px] text-secondary",
          title: Rt
        }, Rt)
      ])
    ]);
  }
  const Mn = "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-secondary hover:bg-muted/40 hover:text-foreground disabled:opacity-50", An = [...U.actions || []].reverse().find((q) => q.sequence <= U.cursorSequence);
  return r("section", {
    ref: X,
    tabIndex: -1,
    "aria-label": "Segment Studio segment editor",
    className: `${Kt ? "min-h-0 flex-1" : ""} flex flex-col gap-2 outline-none`
  }, [
    r("header", { key: "header", className: "relative flex shrink-0 flex-col items-stretch gap-2 rounded-md border border-border bg-surface px-3 py-2" }, [
      r("div", { key: "title-row", className: "flex min-w-0 items-center gap-3" }, [
        r("div", { key: "identity", className: "flex min-w-0 flex-1 items-center gap-1.5" }, [
          r("a", {
            key: "exit",
            href: "/segment-studio",
            onClick: (q) => cs(q, Ue, { page: "segment-studio" }),
            "aria-label": "Go back",
            title: "Go back",
            className: "shrink-0 px-1 text-lg leading-none text-secondary hover:text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          }, "←"),
          r("h1", { key: "title", className: "min-w-0 truncate text-lg font-semibold text-foreground" }, r("a", {
            href: `/video/${at.id}`,
            className: "hover:underline focus:underline focus:outline-none",
            title: at.title || `Video ${at.id}`
          }, at.title || `Video ${at.id}`)),
          ...$n.map((q) => r(yr, {
            key: yt(q),
            performer: { id: yt(q), name: q.name },
            compact: !0,
            tooltip: q.name
          })),
          P ? r(dn, { key: "review-counts", counts: st }) : null
        ]),
        r("div", { key: "actions", className: "flex shrink-0 items-center gap-1.5" }, [
          P ? null : r(gs, { key: "bin", onNavigate: Ue, compact: !0 }),
          r(fs, { key: "settings", onNavigate: Ue, compact: !0 })
        ])
      ]),
      P && G.nativeImportCount > 0 ? r("div", {
        key: "native-import",
        className: "flex flex-wrap items-center gap-2 rounded-md border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-xs"
      }, [
        r(
          "span",
          { key: "message", className: "mr-auto text-amber-100" },
          `${G.nativeImportCount} Cove segment${G.nativeImportCount === 1 ? "" : "s"} ${G.nativeImportCount === 1 ? "is" : "are"} not in Segment Studio.`
        ),
        Te.busy ? r("span", {
          key: "progress",
          role: "status",
          className: "font-medium text-foreground"
        }, Te.reviewState === "approved" ? "Importing as approved…" : "Importing for review…") : [
          r("button", {
            key: "review",
            type: "button",
            onClick: () => F("unreviewed"),
            className: "rounded-md border border-amber-300/60 px-2.5 py-1 font-medium text-foreground hover:bg-amber-500/20"
          }, "Import for review"),
          r("button", {
            key: "approved",
            type: "button",
            onClick: () => F("approved"),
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
          at != null && at.id ? r(zd, {
            key: "extension-actions",
            entityType: "video",
            entityId: at.id,
            pageType: bl,
            renderMode: "toolbar"
          }) : null,
          P ? r("button", {
            key: "auto-assign-performers",
            type: "button",
            disabled: Ce != null || a.length === 0,
            onClick: () => {
              Hn(""), Sr(!0);
            },
            title: "Auto-assign performers to segments with one valid complete slot match",
            className: "rounded-md border border-violet-400/60 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-violet-500/25 disabled:opacity-50"
          }, `Auto-Assign Performers${a.length ? ` (${a.length})` : ""}`) : null,
          P ? r("button", {
            key: "materialize-derived",
            ref: O,
            type: "button",
            disabled: Ce != null || Ie || R || Rn === 0,
            onClick: ht,
            title: "Preview and materialize segments implied by derivation rules",
            className: "rounded-md border border-indigo-400/60 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-indigo-500/25 disabled:opacity-50"
          }, Ie ? "Analyzing…" : `Auto-Materialize${Rn != null ? ` (${Rn})` : ""}`) : null,
          P ? r("button", {
            key: "complete-review",
            type: "button",
            disabled: Ce != null || pn === 0,
            onClick: (q) => ft(q.currentTarget),
            "aria-haspopup": "dialog",
            "aria-expanded": be,
            className: "rounded-md border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-emerald-500/25 disabled:opacity-50"
          }, `Publish approved${pn ? ` (${pn})` : ""}`) : null,
          r("button", {
            key: "feedback",
            type: "button",
            disabled: le || We != null || A.length === 0,
            onClick: () => wr(!0),
            "aria-haspopup": "dialog",
            "aria-expanded": I,
            "aria-label": `Open AI feedback collection, ${A.length} example${A.length === 1 ? "" : "s"}`,
            title: "Manage incorrect examples (Shift+C)",
            className: "rounded-md border border-cyan-400/60 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-cyan-500/25 disabled:opacity-50"
          }, `AI Feedback${A.length ? ` (${A.length})` : ""}`)
        ]),
        r("div", { key: "utilities", className: "ml-auto flex flex-wrap items-center justify-end gap-1.5" }, [
          r("button", {
            key: "filters",
            ref: ie,
            type: "button",
            onClick: () => mn(!0),
            "aria-haspopup": "dialog",
            "aria-expanded": xe,
            className: `${Mn} ${n ? "border-accent bg-accent/20 text-foreground" : ""}`
          }, [
            r(Gr, { key: "icon", name: "filter" }),
            r("span", { key: "label" }, `Filter${n ? ` (${n})` : ""}`)
          ]),
          r("button", {
            key: "shortcuts",
            type: "button",
            onClick: () => Nr(!0),
            className: Mn
          }, [r(Gr, { key: "icon", name: "keyboard" }), r("span", { key: "label" }, "Shortcuts")]),
          r("button", {
            key: "history",
            ref: Tn,
            type: "button",
            disabled: (P ? U.actions.length === 0 : An == null) || Ce != null || de,
            onClick: P ? () => Nn((q) => !q) : () => Ve(
              An.sequence - 1
            ),
            "aria-controls": P ? ps : void 0,
            "aria-expanded": P ? pe : void 0,
            className: Mn
          }, [
            r(Gr, { key: "icon", name: "history" }),
            r("span", { key: "label" }, P ? `History${U.actions.length ? ` (${U.actions.length})` : ""}` : An ? `Undo ${An.label}` : "Undo")
          ]),
          r("button", {
            key: "rail",
            ref: Me,
            type: "button",
            onClick: io,
            "aria-controls": "segment-studio-segment-rail",
            "aria-expanded": j.markerRailOpen,
            className: Mn
          }, [
            r(Gr, { key: "icon", name: "list" }),
            r("span", { key: "label" }, j.markerRailOpen ? "Hide segment rail" : "Show segment rail")
          ])
        ])
      ]),
      P && pe ? r(Tu, {
        key: "history-popover",
        history: U,
        historySaving: de,
        anchorRef: Tn,
        onRestore: Ve,
        onClose: or
      }) : null
    ]),
    xe ? r($u, {
      key: "editor-filters",
      filters: V,
      hideDerivedSegments: Se,
      performers: $n,
      provenanceSources: it,
      reviewCounts: i,
      segments: $e,
      segmentGroups: nt,
      reviewMode: P,
      onChange: kr,
      onHideDerivedChange: wn,
      onClose: g
    }) : null,
    ce ? r(Cu, {
      key: "first-segment-tag-dialog",
      saving: Ce != null,
      error: et,
      onSelect: (q, Je) => $(q, Je),
      onClose: y
    }) : null,
    ye ? r(Mu, {
      key: "quick-search-dialog",
      segments: Kd(o),
      onSelect: (q) => {
        Vn(!1), kt(q, { focusEditor: !0, seekToSegment: !1 });
      },
      onClose: () => {
        Vn(!1), requestAnimationFrame(() => {
          var q;
          return (q = X.current) == null ? void 0 : q.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    l ? r(Ou, {
      key: "auto-assign-dialog",
      candidates: a,
      processing: c,
      error: s,
      onConfirm: d,
      onClose: () => Sr(!1)
    }) : null,
    J ? r(Lu, {
      key: "merge-selection-dialog",
      merge: J,
      processing: je,
      undoable: !P,
      cancelButtonRef: se,
      onConfirm: (q) => Re(!0, q, J),
      onClose: N
    }) : null,
    te ? r(Fu, {
      key: "materialize-derived-dialog",
      preview: v,
      loading: Ie,
      processing: R,
      error: ue,
      cancelButtonRef: Q,
      onConfirm: C,
      onClose: () => {
        R || x();
      }
    }) : null,
    r("div", {
      key: "workspace",
      ref: Wt,
      className: `${Kt ? "min-h-0 flex-1" : ""} relative grid gap-2`
    }, [
      j.markerRailOpen ? r("aside", {
        key: "segment-rail",
        id: "segment-studio-segment-rail",
        "aria-label": "Segment rail",
        className: "order-2 flex min-h-[24rem] flex-col overflow-hidden rounded-md border border-border bg-surface lg:min-h-0",
        style: fn ? { position: "absolute", top: 0, right: 0, width: B, height: w.focusRowHeight || "16rem", zIndex: 1 } : { height: "32rem" }
      }, [
        $e.length === 0 ? r("p", { key: "empty", className: "p-4 text-sm text-secondary" }, "This video has no ordinary tag segments.") : Rr.length === 0 ? r(
          "p",
          { key: "filtered-empty", className: "p-4 text-sm text-secondary" },
          "No segments match the current editor filters."
        ) : r("div", {
          key: "segments",
          ref: Ae,
          onScroll: (q) => oo({
            scrollTop: q.currentTarget.scrollTop,
            height: q.currentTarget.clientHeight
          }),
          className: "min-h-0 flex-1 overflow-y-auto p-2"
        }, r("div", {
          className: "relative",
          style: { height: Ee.height }
        }, wt.map((q) => {
          var jt;
          let Je;
          if (q.kind === "group") {
            const ct = Y.includes(q.group.key), Rt = q.group.lanes.reduce((Et, tt) => Et + tt.markers.length, 0);
            Je = r("button", {
              type: "button",
              onClick: () => {
                Qn(q.group.key), Tr(q.group.key);
              },
              "aria-expanded": !ct,
              "aria-current": tn === q.group.key ? "true" : void 0,
              "data-segment-rail-group": q.group.key,
              className: `flex w-full items-center gap-2 rounded-md border px-2 py-1.5 text-left text-xs font-semibold text-foreground hover:bg-muted/50 ${tn === q.group.key ? "border-accent bg-accent/15" : "border-border bg-muted/30"}`
            }, [
              r("span", { key: "toggle", "aria-hidden": "true", className: "w-3 shrink-0 text-center" }, ct ? "▸" : "▾"),
              r("span", { key: "name", className: "min-w-0 flex-1 truncate", title: q.group.name }, q.group.name),
              r("span", { key: "count", className: "shrink-0 tabular-nums text-secondary" }, Rt),
              P && ct ? r(dn, { key: "states", counts: q.group.counts }) : null
            ]);
          } else q.kind === "lane" ? Je = r("div", {
            className: "flex min-w-0 items-center gap-2 rounded-md border border-border bg-muted/30 px-2 py-1.5",
            title: pr(q.lane),
            "aria-label": pr(q.lane)
          }, [
            r("span", { key: "name", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" }, q.lane.label),
            (jt = q.lane.performers) != null && jt.length ? r(to, {
              key: "performers",
              performers: q.lane.performers,
              performerAssignments: q.lane.performerAssignments
            }) : null,
            P ? r(dn, { key: "states", counts: q.lane.counts }) : null
          ]) : Je = Qt(q.segment);
          return r("div", {
            key: q.key,
            className: "absolute left-0 right-0",
            style: { top: q.top, height: q.height }
          }, Je);
        })))
      ]) : null,
      r("div", { key: "review-pane", className: `${Kt ? "min-h-0" : ""} order-1 flex min-w-0 flex-col gap-2 lg:order-1` }, [
        r("div", {
          key: "media-stack",
          ref: ne,
          className: `${Kt ? "min-h-0 flex-1" : ""} grid`,
          style: Kt ? {
            gridTemplateRows: `minmax(16rem, ${(1 - j.timelineRatio) * 100}fr) auto 0.5rem minmax(14rem, ${j.timelineRatio * 100}fr)`
          } : { rowGap: "0.5rem" }
        }, [
          r("div", {
            key: "focus-row",
            ref: De,
            className: "grid min-h-0 gap-2",
            style: fn ? {
              gridTemplateColumns: j.markerRailOpen ? `${T}px 0.5rem minmax(0,1fr) 0.5rem ${B}px` : `${T}px 0.5rem minmax(0,1fr)`
            } : void 0
          }, [
            r(Gu, {
              key: "tools",
              compatibilityMode: P,
              selectedSegment: Ct,
              selectedSegments: nn,
              selectedGroups: qt,
              saveMessage: et,
              savingSegmentId: Ce,
              selectionBusy: vt,
              creatingSegmentId: S,
              acquireSaveLock: t,
              setSaveMessage: Yn,
              saveTag: Ke,
              slotStatus: zn,
              performerSlotsAvailable: xt,
              selectedPerformerSlots: St,
              performerSlots: rt,
              detail: G,
              onDetailChange: Pe,
              onCancelQueuedReview: u,
              video: at,
              slotButtonRef: Zn,
              tagSearchRef: Cr,
              tagEditing: tr,
              onCancelTagEditing: E,
              detailPanelRef: _,
              onReduceSelection: (q) => {
                kt(q), requestAnimationFrame(() => {
                  var Je;
                  return (Je = _.current) == null ? void 0 : Je.focus({ preventScroll: !0 });
                });
              },
              saveTiming: Be,
              onSlotsChanged: Ge,
              onRecordHistory: Xe,
              splitSegment: $t,
              duplicateSegment: H,
              provenance: Ze,
              lineage: b,
              onNavigateLineageItem: (q) => {
                const Je = $e.find((jt) => jt.itemId === q);
                Je && In(Je.id);
              }
            }),
            fn ? r(
              "div",
              { key: "detail-separator", ...ot("detailWidth", "Resize segment details") },
              r("span", { className: "h-16 w-1 rounded-full bg-border" })
            ) : null,
            at.videoFile ? r(
              "div",
              { key: "player", "data-segment-player": "true", className: "flex min-h-0 items-center overflow-hidden rounded-md border border-border bg-black", style: { minHeight: "16rem" } },
              r("div", { className: "h-full min-h-0 w-full" }, r(aa, {
                streamUrl: `/api/stream/video/${at.id}`,
                posterUrl: `/api/stream/video/${at.id}/screenshot?v=${encodeURIComponent(at.updatedAt || "")}`,
                format: at.videoFile.format,
                audioCodec: at.videoFile.audioCodec,
                duration: at.videoFile.duration,
                videoId: at.id,
                trackingEnabled: !1,
                onSeekRegister: (q) => {
                  Dt.current = q, jd(Le.current, $e, q) && (Le.current = null);
                },
                onPlaybackControlRegister: (q) => {
                  lt.current = q;
                },
                onTimeUpdate: qn
              }))
            ) : r("p", { key: "no-player", className: "flex min-h-0 items-center justify-center rounded-md border border-dashed border-border p-4 text-sm text-secondary", style: { minHeight: "16rem" } }, "This video has no playable file."),
            fn && j.markerRailOpen ? r(
              "div",
              { key: "rail-separator", ...ot("markerRailWidth", "Resize segment rail") },
              r("span", { className: "h-16 w-1 rounded-full bg-border" })
            ) : null,
            fn && j.markerRailOpen ? r("div", { key: "rail-placeholder", "aria-hidden": "true" }) : null
          ]),
          r("div", {
            key: "common-actions",
            ref: W,
            role: "toolbar",
            "aria-label": "Common segment actions",
            className: "flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1.5"
          }, [
            ...rn.map((q) => {
              var ct;
              const Je = (ct = Er[q.id]) == null ? void 0 : ct[0], jt = q.tone === "approve" ? "border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/20" : q.tone === "reject" ? "border-red-500/50 bg-red-500/10 hover:bg-red-500/20" : "border-border bg-card hover:bg-muted/50";
              return r("button", {
                key: q.id,
                type: "button",
                disabled: q.disabled,
                "data-action-id": q.id,
                onClick: (Rt) => {
                  const Et = Rt.currentTarget;
                  Oe(q.id, { target: Et, preserveFocus: !0 }), q.focusWhenDisabled && requestAnimationFrame(() => {
                    Ku(Et, W.current, q.focusWhenDisabled);
                  });
                },
                title: Je ? `${q.label} (${Je})` : q.label,
                className: `inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-40 ${jt}`
              }, [
                r("span", { key: "label" }, q.label),
                Je ? r("kbd", {
                  key: "shortcut",
                  className: "rounded border border-border/70 bg-background/70 px-1 py-0.5 font-mono text-[10px] leading-none text-secondary"
                }, Je) : null
              ]);
            }),
            r("div", { key: "frame-actions", className: "ml-auto flex items-center gap-1" }, [
              r("button", {
                key: "previous-frame",
                type: "button",
                disabled: !at.videoFile,
                onClick: () => er(-1),
                title: "Previous frame",
                "aria-label": "Previous frame",
                className: "inline-flex rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
              }, r(fl, { className: "h-4 w-4", "aria-hidden": !0 })),
              r("button", {
                key: "next-frame",
                type: "button",
                disabled: !at.videoFile,
                onClick: () => er(1),
                title: "Next frame",
                "aria-label": "Next frame",
                className: "inline-flex rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
              }, r(pl, { className: "h-4 w-4", "aria-hidden": !0 }))
            ])
          ]),
          Kt ? r("div", {
            key: "separator",
            role: "separator",
            tabIndex: 0,
            "aria-label": "Resize player and swimlanes",
            "aria-orientation": "horizontal",
            "aria-valuemin": Math.round(Cn.minimum * 100),
            "aria-valuemax": Math.round(Cn.maximum * 100),
            "aria-valuenow": Math.round(j.timelineRatio * 100),
            "aria-valuetext": `Swimlanes use ${Math.round(j.timelineRatio * 100)} percent of the media area`,
            title: "Drag or use Up/Down to resize · Shift for larger steps · double-click to reset",
            onPointerDown: ae,
            onPointerMove: ee,
            onKeyDown: he,
            onDoubleClick: () => rr(Ot.timelineRatio),
            className: "flex items-center justify-center rounded-sm hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent",
            style: { touchAction: "none", cursor: "row-resize" }
          }, r("span", { className: "h-1 w-16 rounded-full bg-border" })) : null,
          r("div", { key: "timeline", className: "min-h-0", style: Kt ? void 0 : { height: "20rem" } }, r(Bu, {
            segments: Rr,
            shotBoundaries: Xn,
            segmentGroups: nt,
            performerSlots: rt,
            collapsedGroupKeys: Y,
            selectedGroupKey: tn,
            selectedSegmentId: Ct == null ? void 0 : Ct.id,
            selectedSegmentIds: un,
            duration: $r,
            currentTime: k,
            zoom: nr,
            onZoomChange: Ir,
            onSelectGroup: Qn,
            onToggleGroup: Tr,
            onSelect: (q, Je) => kt(q, Je),
            onSelectSegments: bt,
            onSelectAll: dt,
            onConfigureTag: (q) => xr(q),
            onSeekTime: (q) => {
              var Je;
              return (Je = Dt.current) == null ? void 0 : Je.call(Dt, q, !1);
            },
            centerRef: h,
            showReviewState: P,
            swimlaneTitleWidth: j.swimlaneTitleWidth,
            onSwimlaneTitleWidthChange: (q) => Wn((Je) => ({ ...Je, swimlaneTitleWidth: q }))
          }))
        ])
      ])
    ]),
    L ? r(Yo, {
      key: `configure-tag:${L.tagId}`,
      tagId: L.tagId,
      tagName: L.tagName,
      performerSlotsEnabled: P,
      onSaved: gt,
      onClose: () => {
        const q = L.trigger;
        xr(null), requestAnimationFrame(() => {
          var Je;
          q != null && q.isConnected ? q.focus({ preventScroll: !0 }) : (Je = X.current) == null || Je.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    be ? r(Du, {
      key: "publish-approved-dialog",
      drafts: Tt,
      processing: Ce === -1,
      error: me,
      cancelButtonRef: z,
      onConfirm: Z,
      onClose: f
    }) : null,
    we ? r(Pu, {
      key: "rejected-deletion-dialog",
      preview: we,
      onConfirm: () => {
        D(we), requestAnimationFrame(() => {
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
    gn ? r(Ru, {
      key: "shortcuts-dialog",
      reviewMode: P,
      bindings: Er,
      onClose: () => Nr(!1)
    }) : null,
    I ? r(Eu, {
      key: "incorrect-examples-dialog",
      examples: A,
      exporting: le,
      removingExampleId: We,
      onExport: p,
      onRemove: He,
      onClose: () => wr(!1)
    }) : null
  ]);
}
function Uu(e) {
  const { allSwimlanes: t, editorRef: n, performerSlots: o, seekRef: i, segmentGroups: a, segments: s, selectedSegmentId: l, selectedSegmentIds: d, selectionAnchorIdRef: c, selectionRangeBaseIdsRef: u, setCollapsedSegmentGroups: m, setEditorFilters: p, setHideDerivedSegments: h, setSaveMessage: g, setSelectedSegmentGroupKey: y, setSelectedSegmentId: x, setSelectedSegmentIds: N } = e;
  function f(L) {
    const $ = Ut(t, L);
    $ && m((S) => ts(S, $));
  }
  function E(L) {
    x(L), N(L == null ? [] : [L]), c.current = L, u.current = [];
  }
  function Y(L, {
    focusEditor: $ = !1,
    seekToSegment: S = !1,
    additive: k = !1,
    rangeSegmentIds: D = null
  } = {}) {
    var _, T;
    const G = zl({
      selectedSegmentIds: d,
      activeSegmentId: l,
      anchorSegmentId: c.current,
      rangeBaseSegmentIds: u.current
    }, L.id, D, k);
    N(G.selectedSegmentIds), x(G.activeSegmentId), c.current = G.anchorSegmentId, u.current = G.rangeBaseSegmentIds, G.activeSegmentId != null && y(Ut(t, G.activeSegmentId)), f(L.id), $ && ((_ = n.current) == null || _.focus({ preventScroll: !0 })), S && ((T = i.current) == null || T.call(i, L.startSec, !1));
  }
  function W(L) {
    const $ = _l(
      d,
      l,
      L
    );
    N($.selectedSegmentIds), x($.activeSegmentId), c.current = $.activeSegmentId, u.current = [], $.activeSegmentId != null && (y(Ut(t, $.activeSegmentId)), f($.activeSegmentId));
  }
  function P() {
    var S;
    const L = ql(s), $ = L.includes(l) ? l : L[0] ?? null;
    p(Gt({})), h(!1), N(L), x($), c.current = $, u.current = [], $ != null && y(Ut(
      Sn(s, a, o),
      $
    )), g(L.length === 0 ? "There are no segments to select." : `${L.length} segments selected. Collapsed Segment groups keep their selected segments.`), (S = n.current) == null || S.focus({ preventScroll: !0 });
  }
  return { revealSegmentGroupForSelection: f, replaceSegmentSelection: E, selectSegment: Y, selectSegmentCollection: W, selectAllVideoSegments: P };
}
function zu(e) {
  const { acceptHistory: t, acquireSaveLock: n, compatibilityMode: o, detail: i, detailPanelRef: a, dispatchPendingChanges: s, enqueueSave: l, getSaveQueueSnapshot: d, pendingChanges: c, stableSaveIdentity: u, historyRef: m, onConflict: p, onDetailChange: h, onReload: g, recordHistoryAction: y, revealSegmentGroupForSelection: x, savingSegmentId: N, selectedGroups: f, selectedSegment: E, selectedSegmentIdRef: Y, selectedSegments: W, selectionAnchorIdRef: P, selectionRangeBaseIdsRef: L, setMergeConfirmation: $, setSaveMessage: S, setSelectedSegmentId: k, setSelectedSegmentIds: D, video: G } = e;
  function _() {
    $(null), requestAnimationFrame(() => {
      var j;
      return (j = a.current) == null ? void 0 : j.focus({ preventScroll: !0 });
    });
  }
  async function T(j = !1, X = !1, le = null) {
    if (N != null) return;
    const ie = le || Za(
      f,
      { nativeOnly: !o }
    );
    if (!ie) {
      S("Select at least two segments from one swimlane.");
      return;
    }
    if (!j && Sa()) {
      $(ie);
      return;
    }
    X && xa(!1);
    const xe = ie.endSec == null ? "open end" : Fe(ie.endSec);
    let ce = ie.segments[0];
    const De = o ? null : Ft(ie.segments, !1), he = o ? null : Jt(), ae = ie.segments.map((U) => U.id), ee = Bc(i, ie.segments).segments.find((U) => U.id === ce.id), fe = {
      startSec: ee.startSec,
      endSec: ee.endSec,
      sourceKey: ee.sourceKey,
      sourceRunId: ee.sourceRunId,
      confidence: ee.confidence,
      isDerived: ee.isDerived
    }, ke = n("merge", ie.segments[0].id);
    if (!ke) return;
    _();
    const Se = Mt();
    s({
      type: "add",
      entry: { id: Se, op: "merge", targets: ie.segments.map(pt), values: fe }
    }), D([ce.id]), k(ce.id), P.current = ce.id, L.current = [];
    try {
      const U = ie.segments.slice(1);
      if (!o || ce.nativeSegmentId != null) {
        const pe = U.map((w) => {
          const F = `merge-native-selection:${G.id}:${ce.id}:${w.id}:${ce.updatedAt}:${w.updatedAt}`;
          return { key: F, operationId: Ye(F), segmentId: w.id, expectedUpdatedAt: w.updatedAt };
        }), de = await re(`/videos/${G.id}/segments/merge-selection`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            survivorSegmentId: ce.id,
            expectedSurvivorUpdatedAt: ce.updatedAt,
            consumedSegments: pe.map(({ key: w, ...F }) => F),
            historyReceiptId: he
          })
        });
        ce = de.survivor, h((w) => Wi(w, de), G.id), s({ type: "confirm", key: Se, applied: !0 }), pe.forEach(({ key: w }) => Qe(w));
      } else {
        const pe = U.map((w) => {
          const F = `merge-draft-selection:${G.id}:${ce.itemId}:${w.itemId}:${ce.revision}:${w.revision}`;
          return { key: F, operationId: Ye(F), itemId: w.itemId, expectedRevision: w.revision };
        }), de = await re(`/videos/${G.id}/drafts/merge-selection`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            survivorItemId: ce.itemId,
            expectedSurvivorRevision: ce.revision,
            consumedDrafts: pe.map(({ key: w, ...F }) => F)
          })
        });
        ce = de.survivor, h((w) => Wi(w, de), G.id), s({ type: "confirm", key: Se, applied: !0 }), pe.forEach(({ key: w }) => Qe(w));
      }
      D([ce.id]), k(ce.id), P.current = ce.id, L.current = [], o ? t(Zt) : await y(
        "segments.merge",
        `Merged ${ie.segments.length} segments`,
        De,
        Ft([ce], !1),
        he
      ), x(ce.id), S(`${ie.segments.length} segments merged into ${Fe(ie.startSec)} – ${xe}.`);
    } catch (U) {
      s({ type: "discard", key: Se }), D(ae), k((E == null ? void 0 : E.id) ?? ae[0] ?? null), P.current = (E == null ? void 0 : E.id) ?? ae[0] ?? null, L.current = [], U.status === 409 ? await p() : S(U.message || "Unable to merge selected segments.");
    } finally {
      ke();
    }
  }
  function H(j, X = W, le = E) {
    if (X.length === 0) return Promise.resolve(null);
    const ie = rd(j, X, le), xe = Math.max(0, ie.identities.indexOf(ie.activeIdentity)), ce = d(), De = rs(ce) != null || ce.queued.some((U) => no(U.targets, ie.identities.map(u))), he = Vo(X, (c || []).filter((U) => U.op !== "insert")), ae = Pi(he, j), ee = he.filter((U) => U.reviewState !== ae).map(pt), fe = ee.length > 0 ? Mt() : null;
    fe && s({
      type: "add",
      entry: { id: fe, op: "patch", targets: ee, values: { reviewState: ae } }
    });
    const ke = () => {
      fe && s({ type: "discard", key: fe });
    }, Se = l({
      kind: "review",
      lockId: ie.activeIdentity.id,
      targets: ie.identities,
      whenBusy: "enqueue",
      // The queue may retarget identities (a created segment receiving its saved id), so read them when the task runs.
      run: (U) => (ke(), V(U, {
        ...ie,
        identities: U.targets,
        activeIdentity: U.targets[xe]
      }))
    });
    return Se ? (De && S(`${j === "approved" ? "Approval" : "Rejection"} queued…`), Se.done.then((U) => (U.status !== "fulfilled" && ke(), U))) : (ke(), S("Wait for the history restore to finish."), Promise.resolve(null));
  }
  async function V({ detail: j, segments: X, onConflict: le, onReload: ie }, xe) {
    var de;
    const ce = od(xe, X);
    if (!ce) {
      S("The queued review could not find its segment after refreshing.");
      return;
    }
    const { requestedState: De, selectedSegments: he, selectedSegment: ae } = ce, ee = Pi(he, De), fe = he.filter((w) => w.reviewState !== ee);
    if (fe.length === 0) return;
    const ke = he.map((w) => ({
      id: w.id,
      itemId: w.itemId,
      nativeSegmentId: w.nativeSegmentId
    })), Se = ke.find((w) => w.id === (ae == null ? void 0 : ae.id)) || ke[0], U = (w, F = !1) => {
      if (!(w != null && w.segments) || !F && !No(Y.current, Se.id))
        return;
      const A = ke.map((b) => mt(w == null ? void 0 : w.segments, b)).filter(Boolean), I = mt(w == null ? void 0 : w.segments, Se) || A[0] || null;
      D(A.map((b) => b.id)), k((I == null ? void 0 : I.id) ?? null), P.current = (I == null ? void 0 : I.id) ?? null, L.current = [];
    };
    S(`Updating ${fe.length} selected segment${fe.length === 1 ? "" : "s"}…`);
    const pe = Mt();
    s({
      type: "add",
      entry: { id: pe, op: "patch", targets: fe.map(pt), values: { reviewState: ee } }
    });
    try {
      const w = await re(`/videos/${G.id}/segments/review-state`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Jt(),
          expectedHistoryRevision: m.current.revision,
          reviewState: ee,
          segments: he.map((b) => b.published ? {
            nativeSegmentId: b.nativeSegmentId,
            expectedUpdatedAt: b.updatedAt
          } : {
            itemId: b.itemId,
            expectedRevision: b.revision
          })
        })
      }), F = new Map((w.items || []).map((b) => [
        b.requestedNativeSegmentId != null ? `native:${b.requestedNativeSegmentId}` : `item:${b.requestedItemId}`,
        b
      ]));
      if (ke.forEach((b) => {
        const B = F.get(b.nativeSegmentId != null ? `native:${b.nativeSegmentId}` : `item:${b.itemId}`);
        B && (b.nativeSegmentId = B.nativeSegmentId, b.itemId = B.itemId);
      }), w.history && t(w.history), ee === "rejected" && !w.editorDelta || (w.items || []).some((b) => b.requestedNativeSegmentId != null && b.nativeSegmentId !== b.requestedNativeSegmentId)) {
        const b = await ie();
        s({ type: "confirm", key: pe, applied: b != null }), U(b), S(`${w.updatedCount} selected segment${w.updatedCount === 1 ? "" : "s"} ${ee === "rejected" ? "rejected" : "reset to unreviewed"}.`);
        return;
      }
      const I = w.editorDelta ? (b) => ln(b, w.editorDelta) : (b) => ({
        ...b,
        approvedSetVersion: w.approvedSetVersion || b.approvedSetVersion,
        segments: (b.segments || []).map((B) => {
          const O = F.get(B.nativeSegmentId != null ? `native:${B.nativeSegmentId}` : `item:${B.itemId}`);
          return O ? {
            ...B,
            id: O.nativeSegmentId != null ? O.nativeSegmentId : -O.itemId,
            itemId: O.itemId,
            nativeSegmentId: O.nativeSegmentId,
            published: O.nativeSegmentId != null,
            reviewState: ee,
            revision: O.nativeSegmentId != null ? B.revision : O.revision,
            updatedAt: O.updatedAt
          } : B;
        })
      });
      h(I, G.id), s({ type: "confirm", key: pe, applied: !0 }), U(I(j)), S(`${w.updatedCount} selected segment${w.updatedCount === 1 ? "" : "s"} ${ee === "approved" ? "approved" : ee === "rejected" ? "rejected" : "reset to unreviewed"}.`);
    } catch (w) {
      s({ type: "discard", key: pe }), w.status === 409 && ((de = w.payload) != null && de.currentHistory) && t(w.payload.currentHistory);
      const F = w.status === 409 ? await le() : j;
      U(F, !0), S(w.message || "Unable to update the selected segments.");
    }
  }
  return { closeMergeConfirmation: _, mergeSelectedSwimlane: T, saveSelectedReviewState: H };
}
function Hu(e) {
  const { acceptHistory: t, acquireSaveLock: n, allSwimlanes: o, autoAssignCandidates: i, autoAssigning: a, binEmptyingRef: s, canMoveSelectionToBin: l, closeTagEditing: d, compatibilityMode: c, creatingSegmentId: u, detail: m, displayedSelectedSegment: p, editorFilters: h, editorRef: g, cancelSaveTasks: y, dispatchPendingChanges: x, enqueueSave: N, stableSaveIdentity: f, exportingExamples: E, hideDerivedSegments: Y, incorrectExamples: W, lineage: P, materializeButtonRef: L, materializePreview: $, materializeRestoreFocusRef: S, materializing: k, mutateSegment: D, runSegmentMutation: G, pendingChanges: _, onConflict: T, onDetailChange: H, onReload: V, performerSlots: j, recordHistoryAction: X, refreshMaterializationPreview: le, removingExampleId: ie, revealSegmentGroupForSelection: xe, savingSegmentId: ce, segmentGroups: De, segments: he, selectedSegment: ae, selectedSegmentIdRef: ee, selectedSegments: fe, selectionAnchorIdRef: ke, selectionRangeBaseIdsRef: Se, setAutoAssignError: U, setAutoAssignOpen: pe, setAutoAssigning: de, setEditorFilters: w, setExportingExamples: F, setHideDerivedSegments: A, setIncorrectExamples: I, setMaterializeError: b, setMaterializeLoading: B, setMaterializeOpen: O, setMaterializePreview: Q, setMaterializing: C, setRejectedDeletionPreview: ue, setRemovingExampleId: Ie, setSaveMessage: te, setSelectedSegmentGroupKey: v, setSelectedSegmentId: R, setSelectedSegmentIds: ne, swimlanes: se, video: J } = e;
  async function je() {
    var Ve, Oe, et;
    if (fe.length === 0 || !ae || ce != null) return;
    const z = Oc(fe, W), Z = z.segments;
    if (Z.length === 0) return;
    const me = fe.map((Ke) => ({
      id: Ke.id,
      itemId: Ke.itemId,
      nativeSegmentId: Ke.nativeSegmentId
    })), be = me.find((Ke) => Ke.id === ae.id) || me[0], ye = [], Ae = [];
    let Me = !1, Xe = m, we = !1;
    const He = [], We = n("feedback", be.id);
    if (We) {
      te(z.action === "remove" ? `Removing ${Z.length} selected incorrect example${Z.length === 1 ? "" : "s"}…` : `Collecting ${Z.length} selected segment${Z.length === 1 ? "" : "s"} as incorrect AI feedback…`);
      try {
        const Ke = async (Ee, $e) => {
          const dt = Ee.nativeSegmentId != null, kt = z.action === "remove" ? `incorrect-example-remove:${J.id}:${$e == null ? void 0 : $e.id}:${$e == null ? void 0 : $e.revision}:${$e == null ? void 0 : $e.representationRevision}` : `incorrect-example-collect:${J.id}:${dt ? `native:${Ee.nativeSegmentId}:${Ee.updatedAt}` : `item:${Ee.itemId}:${Ee.revision}`}`;
          if (z.action === "remove" && !$e)
            throw new Error("The incorrect-example collection changed. Reload and try again.");
          let bt;
          try {
            bt = z.action === "remove" ? await re(
              `/videos/${J.id}/incorrect-examples/${$e.id}/remove`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  operationId: Ye(kt),
                  expectedExampleRevision: $e.revision,
                  expectedRepresentationRevision: $e.representationRevision
                })
              }
            ) : await re(`/videos/${J.id}/incorrect-examples/collect`, {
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
          } catch (qt) {
            throw qt.operationKey = kt, qt;
          }
          if (!Pc(z.action, bt))
            throw new Error("The server returned an unexpected incorrect-example state. Reload and try again.");
          return Qe(kt), bt;
        };
        for (const Ee of Z) {
          const $e = z.action === "remove" ? W.find((dt) => dt.itemId != null && dt.itemId === Ee.itemId) : null;
          try {
            const dt = me.find((St) => St.id === Ee.id);
            let kt = mt(
              Xe == null ? void 0 : Xe.segments,
              dt
            ) || Ee, bt;
            try {
              bt = await Ke(kt, $e);
            } catch (St) {
              if (St.status === 409 && ((Oe = (Ve = St.payload) == null ? void 0 : Ve.result) == null ? void 0 : Oe.code) === "OPERATION_REPLAYED")
                Xe = await re(
                  `/videos/${J.id}/editor`
                ), we = !0, He.length = 0, Qe(St.operationKey), bt = St.payload.result;
              else {
                if (z.action !== "collect" || St.status !== 409) throw St;
                const Ct = await re(
                  `/videos/${J.id}/editor`
                );
                Xe = Ct, we = !0, He.length = 0;
                const tn = mt(
                  Ct == null ? void 0 : Ct.segments,
                  dt
                );
                if (!tn) throw St;
                kt = tn, bt = await Ke(kt, null);
              }
            }
            dt && bt.itemId != null && (dt.itemId = bt.itemId), Xe = ln(
              Xe,
              bt.editorDelta
            ), He.push(bt.editorDelta);
            const qt = { segment: Ee, result: bt, example: $e };
            ye.push(qt);
          } catch (dt) {
            if (Ae.push(dt), ![400, 404, 409].includes(dt.status)) break;
          }
        }
        if (c && ye.length > 0) {
          const Ee = z.action === "remove", $e = ye.length;
          await X(
            Ee ? "feedback.remove" : "feedback.collect",
            Ee ? `Removed ${$e} incorrect AI example${$e === 1 ? "" : "s"}` : `Collected ${$e} incorrect AI example${$e === 1 ? "" : "s"}`,
            Lr(ye, Ee),
            Lr(ye, !Ee)
          ) || (Me = !0);
        }
        ye.some(({ result: Ee }) => Ee.representation === "basicNativeBin") && ur();
        const Be = No(
          ee.current,
          be.id
        ), Ce = z.action === "collect" && ye.some(({ segment: Ee }) => Ee.id === be.id), Bt = ye.map(({ segment: Ee }) => Ee.id), ze = Ce ? _r(
          se,
          Kr(o, be.id),
          { removedIds: Bt }
        ) : null, vt = Ce ? (ze == null ? void 0 : ze.id) ?? null : be.id;
        Be && Ce && (ne(ze ? [ze.id] : []), R((ze == null ? void 0 : ze.id) ?? jn), ke.current = (ze == null ? void 0 : ze.id) ?? null, Se.current = []);
        const Dt = await re(`/videos/${J.id}/incorrect-examples`);
        I(Dt);
        const nt = Xe;
        if (H(we ? nt : (Ee) => He.reduce(ln, Ee), J.id), Be && No(
          ee.current,
          vt
        )) {
          let Ee, $e;
          Ce ? ($e = ze ? mt(nt == null ? void 0 : nt.segments, {
            id: ze.id,
            itemId: ze.itemId,
            nativeSegmentId: ze.nativeSegmentId
          }) : null, Ee = $e ? [$e] : []) : (Ee = me.map((dt) => mt(nt == null ? void 0 : nt.segments, dt)).filter(Boolean), $e = mt(nt == null ? void 0 : nt.segments, be) || Ee[0] || null), ne(Ee.map((dt) => dt.id)), R(($e == null ? void 0 : $e.id) ?? (Ce ? jn : null)), ke.current = ($e == null ? void 0 : $e.id) ?? null, Se.current = [], v($e ? Ut(o, $e.id) : null), $e && xe($e.id);
        }
        if (Ae.length > 0) {
          const Ee = ((et = Ae[0]) == null ? void 0 : et.message) || "Only segments with registered AI provenance can be collected.";
          ye.length === 0 ? te(Ee) : z.action === "remove" ? te(
            `Partially removed ${ye.length} of ${Z.length} selected incorrect examples. ${Ee}`
          ) : te(
            `Partially collected ${ye.length} of ${Z.length} selected segments. ${Ee}`
          );
        } else if (z.action === "remove")
          te(
            `${ye.length} incorrect example${ye.length === 1 ? "" : "s"} removed and ${ye.length === 1 ? "segment returned" : "segments returned"} to unreviewed.`
          );
        else {
          const Ee = ye.filter(({ result: $e }) => $e.representation === "basicNativeBin").length;
          te(Ee === ye.length ? `${ye.length} incorrect AI example${ye.length === 1 ? "" : "s"} collected and moved to the recycling bin.` : `${ye.length} incorrect AI example${ye.length === 1 ? "" : "s"} collected and ${ye.length === 1 ? "segment rejected" : "segments rejected"}.`);
        }
        Me && te("The change saved, but editor history could not be updated.");
      } catch (Ke) {
        te(Ke.message || "Unable to update the selected incorrect examples.");
      } finally {
        We();
      }
    }
  }
  async function Re(z) {
    if (!z || ie != null || E) return;
    const Z = n("feedback", -1);
    if (!Z) {
      te("Wait for the current save to finish before removing the incorrect example.");
      return;
    }
    try {
      await Te(z);
    } finally {
      Z();
    }
  }
  async function Te(z) {
    var me, be;
    Ie(z.id);
    const Z = `incorrect-example-remove:${J.id}:${z.id}:${z.revision}:${z.representationRevision}`;
    try {
      let ye, Ae = !1;
      try {
        ye = await re(
          `/videos/${J.id}/incorrect-examples/${z.id}/remove`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(Z),
              expectedExampleRevision: z.revision,
              expectedRepresentationRevision: z.representationRevision
            })
          }
        );
      } catch (we) {
        if (we.status !== 409 || ((be = (me = we.payload) == null ? void 0 : me.result) == null ? void 0 : be.code) !== "OPERATION_REPLAYED")
          throw we;
        ye = we.payload.result, Ae = !0;
      }
      Qe(Z);
      let Me = !0;
      if (c) {
        const He = [{ segment: mt(m.segments, {
          itemId: z.itemId
        }) || {
          id: z.itemId == null ? null : -z.itemId,
          itemId: z.itemId,
          nativeSegmentId: null,
          published: !1,
          revision: z.representationRevision
        }, result: ye, example: z }];
        Me = await X(
          "feedback.remove",
          "Removed 1 incorrect AI example",
          Lr(He, !0),
          Lr(He, !1)
        );
      }
      const Xe = await re(
        `/videos/${J.id}/incorrect-examples`
      );
      I(Xe), Ae ? await V() : H(
        (we) => ln(we, ye.editorDelta),
        J.id
      ), z.representation === "basicNativeBin" && ur(), te(Me ? Ae ? c ? "Incorrect example removal was already applied and added to history." : "Incorrect example removal was already applied." : z.representation === "basicNativeBin" ? "Incorrect example removed and its native segment restored." : "Incorrect example removed and segment returned to unreviewed." : "The change saved, but editor history could not be updated.");
    } catch (ye) {
      ye.status === 409 && await T(), te(ye.message || "Unable to remove the incorrect example.");
    } finally {
      Ie(null);
    }
  }
  async function Pe() {
    if (E || ie != null || W.length === 0) return;
    F(!0);
    const z = `incorrect-example-export:${J.id}:${W.map((Z) => `${Z.id}:${Z.revision}:${Z.representationRevision}`).join(",")}`;
    try {
      const Z = await jc(
        J.id,
        W
      ), me = new FormData();
      me.append("metadata", JSON.stringify({
        operationId: Ye(z),
        examples: Z.captures
      }));
      for (const we of Z.files)
        me.append(we.fieldName, we.file);
      const be = await re(
        `/videos/${J.id}/incorrect-examples/export`,
        { method: "POST", body: me }
      ), ye = await Zd(be.downloadUrl), Ae = URL.createObjectURL(ye.blob), Me = document.createElement("a");
      Me.href = Ae, Me.download = ye.fileName, Me.click(), setTimeout(() => URL.revokeObjectURL(Ae), 1e3);
      const Xe = await re(
        `/training-exports/${be.id}/complete`,
        { method: "POST" }
      );
      Qe(z), I(await re(
        `/videos/${J.id}/incorrect-examples`
      )), te(
        `Downloaded ${be.exampleCount} incorrect example${be.exampleCount === 1 ? "" : "s"} in an AI Feedback ZIP and cleared ${Xe.clearedExampleCount} from the working collection.`
      );
    } catch (Z) {
      te(Z.message || "Unable to capture and download the training export. The working collection was kept.");
    } finally {
      F(!1);
    }
  }
  async function Ue(z = null) {
    const Z = he.filter((Oe) => Oe.reviewState === "rejected"), me = Z.length, be = W.some((Oe) => Oe.representation === "fullItem");
    if (z == null && me === 0 && !be) {
      te("There are no rejected segments to delete.");
      return;
    }
    if (z == null) {
      const Oe = n("delete-rejected", -1);
      if (!Oe) return;
      te("Preparing deletion summary…");
      try {
        const et = await re(`/videos/${J.id}/rejected/deletion/preview`, { method: "POST" }), Ke = Number(et.deletedSegmentCount) || 0, Be = Number(et.deferredRejectedSegmentCount) || 0, Ce = Number(et.protectedIncorrectExampleCount) || 0;
        if (Ke === 0) {
          Be > 0 ? te(
            `${Be} feedback-protected rejected segment${Be === 1 ? "" : "s"} kept. ${Ce} AI feedback example${Ce === 1 ? "" : "s"} must be exported before ${Be === 1 ? "this segment can" : "these segments can"} be deleted.`
          ) : te("There are no rejected segments to delete.");
          return;
        }
        if (!Ua(et, te)) return;
        ue(et), te("");
      } catch (et) {
        te(et.message || "Unable to prepare rejected segment deletion.");
      } finally {
        Oe();
      }
      return;
    }
    const ye = z, Ae = Number(ye.deferredRejectedSegmentCount) || 0, Me = ee.current, Xe = Z.map((Oe) => Oe.id), we = Ae === 0 && Xe.includes(Me), He = we ? _r(
      se,
      Kr(o, Me),
      { removedIds: Xe }
    ) : null, We = n("delete-rejected", -1);
    if (!We) return;
    ue(null), te("Deleting rejected segments…");
    const Ve = Ae === 0 ? Mt() : null;
    Ve && x({
      type: "add",
      entry: { id: Ve, op: "remove", targets: Z.map(pt) }
    }), we && (ne(He ? [He.id] : []), R((He == null ? void 0 : He.id) ?? jn), ke.current = (He == null ? void 0 : He.id) ?? null, Se.current = []);
    try {
      const Oe = `rejected-dependency-delete:${J.id}:${ye.fingerprint}`, et = await re(`/videos/${J.id}/rejected/deletion/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(Oe),
          fingerprint: ye.fingerprint
        })
      });
      Qe(Oe);
      const Ke = await V();
      Ve && x({ type: "confirm", key: Ve, applied: Ke != null }), et.deletedSegmentCount > 0 && t(Zt);
      const Be = Ae > 0 ? ` ${Ae} feedback-protected rejected segment${Ae === 1 ? " was" : "s were"} kept for a later post-export batch.` : "";
      te(`${et.deletedSegmentCount} segment${et.deletedSegmentCount === 1 ? "" : "s"} permanently deleted.${Be}`);
    } catch (Oe) {
      Ve && x({ type: "discard", key: Ve }), we && (ne(Me == null ? [] : [Me]), R(Me), ke.current = Me, Se.current = []), te(Oe.message || "Unable to delete rejected segments.");
    } finally {
      We();
    }
  }
  async function gt(z = i) {
    if (a || z.length === 0) return;
    const Z = n("auto-assign", -1);
    if (!Z) {
      U("Wait for the current save to finish before assigning performers.");
      return;
    }
    try {
      await Ge(z);
    } finally {
      Z();
    }
  }
  async function Ge(z) {
    de(!0), U("");
    try {
      const Z = await re(`/videos/${J.id}/segments/auto-assign-performer-slots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nativeSegmentIds: z.flatMap((me) => me.nativeSegmentId == null ? [] : [me.nativeSegmentId]),
          itemIds: z.flatMap((me) => me.published || me.itemId == null ? [] : [me.itemId])
        })
      });
      pe(!1), await V(), te(`${Z.assignedSegmentCount} segment${Z.assignedSegmentCount === 1 ? "" : "s"} received ${Z.assignedSlotCount} performer-slot assignment${Z.assignedSlotCount === 1 ? "" : "s"}.`);
    } catch (Z) {
      U(Z.message || "Unable to auto-assign performers.");
    } finally {
      de(!1);
    }
  }
  async function ft() {
    O(!0), b(""), !$ && (B(!0), le());
  }
  function ot() {
    S.current = !0, O(!1), requestAnimationFrame(() => {
      var z;
      return (z = L.current) == null ? void 0 : z.focus({ preventScroll: !0 });
    });
  }
  async function Le() {
    if (!$ || k || $.createCount + $.linkCount === 0)
      return;
    const z = n("materialize", -1);
    if (!z) {
      b("Wait for the current save to finish before materializing derived segments.");
      return;
    }
    try {
      await rt();
    } finally {
      z();
    }
  }
  async function rt() {
    C(!0), b("");
    let z;
    try {
      const Z = `materialize-derived:${J.id}:${$.fingerprint}`;
      z = await re(`/videos/${J.id}/derived-segments/materialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(Z),
          fingerprint: $.fingerprint,
          maxDepth: 3
        })
      }), Qe(Z);
    } catch (Z) {
      Z.status === 409 && Q(null), b(Z.message || "Unable to materialize derived segments."), C(!1);
      return;
    }
    Q((Z) => Z && { ...Z, createCount: 0, linkCount: 0 });
    try {
      await V(), ot(), Q(null);
      const Z = z.createdCount + z.linkedCount;
      te(`${z.createdCount} derived segment${z.createdCount === 1 ? "" : "s"} created and ${z.linkedCount} existing segment${z.linkedCount === 1 ? "" : "s"} linked.`), Z === 0 && te("Every applicable derivation was already materialized.");
    } catch {
      b("Derived segments were materialized, but the editor could not refresh. Close this dialog and reload Segment Studio.");
    }
    C(!1);
  }
  async function xt(z, Z = null) {
    var Me, Xe, we, He;
    const me = {
      tagId: z,
      ...Z ? { tagName: Z } : {},
      // The previous tag's sort name would misplace the destination lane until the reload.
      tagSortName: null
    };
    if (fe.length > 1) {
      const We = fe.filter((Ce) => Ce.tagId !== z);
      if (We.length === 0) {
        d();
        return;
      }
      const Ve = fe.map((Ce) => ({
        id: Ce.id,
        itemId: Ce.itemId,
        nativeSegmentId: Ce.nativeSegmentId
      })), Oe = fe.map((Ce) => !c || Ce.nativeSegmentId != null ? `native:${Ce.nativeSegmentId}:${Ce.updatedAt}` : `item:${Ce.itemId}:${Ce.revision}`).sort().join(","), et = `bulk-tag:${J.id}:${z}:${Oe}`, Ke = n("tag", (ae == null ? void 0 : ae.id) ?? We[0].id);
      if (!Ke) return;
      te(`Changing tag for ${We.length} selected segment${We.length === 1 ? "" : "s"}…`);
      const Be = Mt();
      x({
        type: "add",
        entry: { id: Be, op: "patch", targets: We.map(pt), values: me }
      }), d();
      try {
        const Ce = c ? null : Jt();
        await re(`/videos/${J.id}/segments/tag`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(et),
            tagId: z,
            historyReceiptId: Ce,
            segments: fe.map((nt) => {
              const Ee = !c || nt.nativeSegmentId != null;
              return {
                nativeSegmentId: Ee ? nt.nativeSegmentId : null,
                itemId: Ee ? null : nt.itemId,
                expectedUpdatedAt: Ee ? nt.updatedAt : null,
                expectedRevision: Ee ? null : nt.revision
              };
            })
          })
        }), Qe(et);
        const Bt = Ft(
          fe,
          c
        ), ze = await V();
        x({ type: "confirm", key: Be, applied: ze != null });
        const vt = Ve.map((nt) => mt(ze == null ? void 0 : ze.segments, nt)).filter(Boolean);
        await X(
          "segments.tag",
          `Changed tag for ${We.length} segment${We.length === 1 ? "" : "s"}`,
          Bt,
          Ft(vt, c),
          Ce
        );
        const Dt = Ve.map((nt) => mt(ze == null ? void 0 : ze.segments, nt)).filter(Boolean);
        ne(Dt.map((nt) => nt.id)), R(((Me = Dt.find((nt) => nt.id === (ae == null ? void 0 : ae.id))) == null ? void 0 : Me.id) ?? ((Xe = Dt[0]) == null ? void 0 : Xe.id) ?? null), d(), te(`${We.length} selected segment${We.length === 1 ? "" : "s"} retagged.`);
      } catch (Ce) {
        x({ type: "discard", key: Be });
        const Bt = Ve.map((vt) => mt(m.segments, vt)).filter(Boolean), ze = mt(m.segments, {
          id: ae == null ? void 0 : ae.id,
          itemId: ae == null ? void 0 : ae.itemId,
          nativeSegmentId: ae == null ? void 0 : ae.nativeSegmentId
        }) || Bt[0] || null;
        ne(Bt.map((vt) => vt.id)), R((ze == null ? void 0 : ze.id) ?? null), ke.current = (ze == null ? void 0 : ze.id) ?? null, Se.current = [], Ce.status === 409 && await T(), te(Ce.message || "Unable to change the selected segment tags.");
      } finally {
        Ke();
      }
      return;
    }
    if (fe.length !== 1 || !ae) return;
    const be = os(_, ae);
    if (ae.id === u || be) {
      const We = be ? { segmentId: ae.id, tagId: be.values.tagId, tagName: be.meta.tagName } : null, Ve = dd(We, ae, z, Z);
      if (Ve && !lt(ae, Ve)) {
        d();
        return;
      }
      if (be && (y((Oe) => {
        var et;
        return ((et = Oe.meta) == null ? void 0 : et.pendingChangeId) === be.id;
      }), x({ type: "discard", key: be.id })), Ve) {
        const Oe = ka(
          { ...ae, tagId: Ve.tagId },
          j,
          h,
          Y,
          De
        );
        w(Oe.filters), A(Oe.hideDerivedSegments), te("Tag change queued…");
      } else be && te("");
      d();
      return;
    }
    if (z === ae.tagId) {
      d();
      return;
    }
    let ye = ((we = P.data) == null ? void 0 : we.children) ?? null;
    if (ye == null && P.loading && ae.itemId != null) {
      d();
      try {
        const We = await re(`/videos/${J.id}/items/${ae.itemId}/metadata`);
        ye = ((He = We == null ? void 0 : We.lineage) == null ? void 0 : He.children) ?? null;
      } catch {
      }
    }
    if (ae.itemId != null && (ye == null ? void 0 : ye.length) > 0) {
      const We = n("lineage-tag", ae.id);
      if (!We) {
        te("Wait for the current save to finish, then choose the tag again.");
        return;
      }
      te("Checking lineage impact…");
      let Ve = null;
      try {
        const Oe = await re(`/items/${ae.itemId}/tag-change/preview`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expectedRevision: ae.revision, tagId: z })
        }), et = Oe.deletedItemIds.length > 0 || Oe.removedEdgeIds.length > 0;
        if (et && !window.confirm(
          `Changing this tag removes ${Oe.removedEdgeIds.length} lineage edge${Oe.removedEdgeIds.length === 1 ? "" : "s"} and permanently deletes ${Oe.deletedItemIds.length} derived segment${Oe.deletedItemIds.length === 1 ? "" : "s"}. Continue?`
        )) {
          te("Tag change canceled.");
          return;
        }
        Ve = Mt(), x({
          type: "add",
          entry: { id: Ve, op: "patch", targets: [pt(ae)], values: me }
        }), d();
        const Ke = `tag-change:${ae.itemId}:${ae.revision}:${Oe.componentFingerprint}:${z}`;
        await re(`/items/${ae.itemId}/tag-change/execute`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(Ke),
            expectedRevision: ae.revision,
            componentFingerprint: Oe.componentFingerprint,
            tagId: z
          })
        }), Qe(Ke);
        const Be = await V();
        x({ type: "confirm", key: Ve, applied: Be != null }), d(), te(et ? "Tag changed and lineage reconciled." : "Tag changed.");
      } catch (Oe) {
        Ve && x({ type: "discard", key: Ve }), ne([ae.id]), R(ae.id), ke.current = ae.id, Se.current = [], Oe.status === 409 ? (te("Lineage changed — loading the latest segments…"), await T()) : te(Oe.message || "Unable to reconcile the lineage.");
      } finally {
        We();
      }
      return;
    }
    d();
    const Ae = (p == null ? void 0 : p.id) === ae.id ? p : ae;
    await D(ae, {
      startSec: Ae.startSec,
      endSec: Ae.endSec,
      tagId: z
    }, !0, null, !0, me);
  }
  function lt(z, Z) {
    const me = Mt(), be = f(pt(z));
    x({
      type: "add",
      entry: {
        id: me,
        op: "patch",
        targets: [be],
        values: { tagId: Z.tagId, tagName: Z.tagName || "Tag segment", tagSortName: null },
        meta: { kind: "held-tag", tagName: Z.tagName }
      }
    });
    const ye = _.find((Me) => Me.op === "insert" && Me.segment.id === z.id);
    return N({
      kind: "held-tag",
      whenBusy: "enqueue",
      targets: [be],
      dependsOn: (ye == null ? void 0 : ye.taskId) ?? null,
      meta: { pendingChangeId: me },
      ready: (Me, Xe) => {
        const we = ns(Me.segments, Xe.targets[0]);
        return !we || cd(Me, we.id);
      },
      run: (Me) => ht(Me, me, Z)
    }) ? !0 : (x({ type: "discard", key: me }), te("Wait for the history restore to finish."), !1);
  }
  async function ht(z, Z, me) {
    const [be] = z.resolveTargets();
    if (!be) {
      x({ type: "discard", key: Z }), te(`The new segment was not retagged${me.tagName ? ` to ${me.tagName}` : ""}. Choose its tag again.`);
      return;
    }
    if (be.tagId === me.tagId) {
      x({ type: "discard", key: Z });
      return;
    }
    await G(be, {
      startSec: be.startSec,
      endSec: be.endSec,
      tagId: me.tagId
    }, {
      pendingChangeId: Z,
      restoreSelectionOnFailure: !1,
      onReload: z.onReload,
      onConflict: z.onConflict
    }) || te(`The new segment was not retagged${me.tagName ? ` to ${me.tagName}` : ""}. Choose its tag again.`);
  }
  async function Ze() {
    var ye, Ae, Me, Xe;
    if (!l || !ae || ce != null) return;
    const z = [...fe].sort((we, He) => Number(we.nativeSegmentId ?? we.id) - Number(He.nativeSegmentId ?? He.id)), Z = new Set(z.map((we) => we.id)), me = z.map((we) => `${we.nativeSegmentId ?? we.id}:${we.updatedAt}`).join("|"), be = n("bin", ae.id);
    if (be) {
      te(`Moving ${z.length} segment${z.length === 1 ? "" : "s"} to recycling bin…`);
      try {
        const we = `bulk-move:${J.id}:${me}`, He = Ye(we), We = c ? null : Jt(), Ve = (Be = !1) => re(`/videos/${J.id}/segments/move-to-bin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: He,
            segments: z.map((Ce) => ({
              segmentId: Ce.nativeSegmentId ?? Ce.id,
              expectedUpdatedAt: Ce.updatedAt
            })),
            discardMissingImage: Be,
            ...c ? { reviewState: "rejected" } : {},
            historyReceiptId: We
          })
        });
        let Oe;
        try {
          Oe = await Ve(
            Bo(we)
          );
        } catch (Be) {
          if (((ye = Be.payload) == null ? void 0 : ye.code) !== "missing-image" || !window.confirm(`${Be.message}

Continue and discard the missing image reference?`)) throw Be;
          Ko(we), Oe = await Ve(!0);
        }
        Qe(we), ur();
        const et = new Map((Oe.items || []).map((Be) => [
          Number(Be.segmentId),
          Be
        ]));
        await X(
          "segments.moveToBin",
          `Moved ${z.length} segment${z.length === 1 ? "" : "s"} to recycling bin`,
          Ft(z, !1),
          Ft(z.map((Be) => {
            const Ce = et.get(
              Number(Be.nativeSegmentId ?? Be.id)
            );
            return {
              ...Be,
              recycleBinItemId: (Ce == null ? void 0 : Ce.itemId) ?? null,
              nativeSegmentId: null,
              published: !1,
              revision: (Ce == null ? void 0 : Ce.revision) ?? null
            };
          }), !1),
          We
        );
        const Ke = _r(
          se,
          Kr(o, ae.id),
          { removedIds: [...Z] }
        );
        H((Be) => ({
          ...Be,
          segments: (Be.segments || []).filter((Ce) => !Z.has(Ce.id))
        }), J.id), ne(Ke ? [Ke.id] : []), R((Ke == null ? void 0 : Ke.id) ?? jn), ke.current = (Ke == null ? void 0 : Ke.id) ?? null, Se.current = [], Ke && (v(Ut(o, Ke.id)), xe(Ke.id)), requestAnimationFrame(() => {
          var Be;
          return (Be = g.current) == null ? void 0 : Be.focus({ preventScroll: !0 });
        }), te(`Moved ${z.length} segment${z.length === 1 ? "" : "s"} to recycling bin.`);
      } catch (we) {
        const He = ((Ae = we.payload) == null ? void 0 : Ae.code) || ((Xe = (Me = we.payload) == null ? void 0 : Me.result) == null ? void 0 : Xe.code);
        we.status === 409 && He === "CANONICAL_SEGMENT_CHANGED" ? await T() : te(we.message || "Unable to move the selected segments to the recycling bin.");
      } finally {
        be();
      }
    }
  }
  async function it() {
    if (!(c || s.current || ce != null)) {
      s.current = !0, te("Checking the recycling bin…");
      try {
        const z = await re("/bin"), Z = await Ha(z, () => te("Emptying the recycling bin…"));
        if (Z.status === "empty") {
          te("The recycling bin is empty.");
          return;
        }
        if (Z.status === "canceled") {
          te("The recycling bin was not emptied.");
          return;
        }
        te(`${Z.segmentCount} segment${Z.segmentCount === 1 ? "" : "s"} from ${Z.sceneCount} scene${Z.sceneCount === 1 ? "" : "s"} permanently deleted.`);
      } catch (z) {
        te(z.message || "Unable to empty the recycling bin.");
      } finally {
        s.current = !1;
      }
    }
  }
  return { toggleIncorrectExample: je, removeIncorrectExample: Re, captureTrainingExport: Pe, deleteRejectedSegments: Ue, autoAssignPerformers: gt, previewDerivedSegments: ft, closeMaterializeDialog: ot, materializeDerivedSegments: Le, saveTag: xt, moveToBin: Ze, emptyRecyclingBin: it };
}
function qu(e) {
  const { acceptHistory: t, acquireSaveLock: n, enqueueSave: o, getSaveQueueSnapshot: i, commonActionsRef: a, compatibilityMode: s, currentTime: l, detail: d, editorLayout: c, focusRowRef: u, history: m, historyRef: p, historySaving: h, horizontalLayoutSize: g, mediaStackHeight: y, mediaStackRef: x, onDetailChange: N, onReload: f, railToggleRef: E, recordHistoryAction: Y, savingSegmentId: W, setCollapsedSegmentGroups: P, setEditorLayout: L, setHistorySaving: $, setIncorrectExamples: S, setSaveMessage: k, shotBoundaries: D, timelineDuration: G, video: _, workspaceRef: T } = e;
  async function H(F, A, I) {
    var Q, C, ue, Ie;
    const b = F.type === "segment" ? [F] : F.segments || [], B = (A == null ? void 0 : A.type) === "segment" ? [A] : (A == null ? void 0 : A.segments) || [];
    let O = I;
    for (const [te, v] of b.entries()) {
      const R = B[te], ne = ((Q = v.identity) == null ? void 0 : Q.nativeSegmentId) != null || ((C = v.identity) == null ? void 0 : C.published) === !0, se = ((ue = R == null ? void 0 : R.identity) == null ? void 0 : ue.recycleBinItemId) ?? ((Ie = R == null ? void 0 : R.identity) == null ? void 0 : Ie.itemId);
      let J = mt(O.segments, R == null ? void 0 : R.identity) || mt(O.segments, v.identity);
      if (!J && ne && se != null && R.identity.revision != null) {
        const Te = `history-restore:${_.id}:${se}:${R.identity.revision}`;
        await re(`/bin/${se}/restore`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(Te),
            expectedRevision: R.identity.revision
          })
        }), Qe(Te), O = await f(), J = O.segments.find((Pe) => Pe.tagId === v.values.tagId && Pe.startSec === v.values.startSec && Pe.endSec === v.values.endSec);
      }
      if (!J)
        throw new Error("A segment in this history state no longer exists.");
      if ((J.nativeSegmentId != null || J.published === !0) !== ne) {
        if (ne) {
          const Te = J.recycleBinItemId ?? J.itemId ?? se;
          if (Te == null)
            throw new Error("This recycled segment can no longer be restored.");
          const Pe = `history-restore:${_.id}:${Te}:${J.revision}:${v.values.reviewState ?? "native"}`;
          await re(`/bin/${Te}/restore`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(Pe),
              expectedRevision: J.revision
            })
          }), Qe(Pe);
        } else {
          const Te = `history-bin:${_.id}:${J.nativeSegmentId}:${J.updatedAt}:${v.values.reviewState}`;
          await re(`/videos/${_.id}/segments/${J.nativeSegmentId}/move-to-bin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(Te),
              expectedUpdatedAt: J.updatedAt,
              reviewState: v.values.reviewState
            })
          }), Qe(Te);
        }
        if (O = await f(), !ne)
          continue;
        if (J = mt(O.segments, v.identity) || O.segments.find((Te) => Te.tagId === v.values.tagId && Te.startSec === v.values.startSec && Te.endSec === v.values.endSec), !J)
          throw new Error("The restored segment could not be found.");
      }
      const Re = v.values;
      if (J.nativeSegmentId == null && J.itemId != null) {
        const Te = `history-draft-update:${_.id}:${J.itemId}:${J.revision}:${Re.tagId}:${Re.startSec}:${Re.endSec ?? "open"}:${Re.reviewState}`;
        await re(`/videos/${_.id}/drafts/${J.itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(Te),
            expectedRevision: J.revision,
            ...Re
          })
        }), Qe(Te);
      } else
        await re(`/videos/${_.id}/segments/${J.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...Re, expectedUpdatedAt: J.updatedAt })
        });
      O = await f();
    }
    return O;
  }
  async function V(F, A) {
    var I;
    for (const b of F.targets || []) {
      const B = mt(A.segments, b.identity);
      if (!B)
        throw new Error("A segment in this performer-assignment history no longer exists.");
      const O = (I = A.performerSlotRevisions) == null ? void 0 : I[B.id];
      await re(B.published ? `/videos/${_.id}/segments/${B.nativeSegmentId}/slots` : `/videos/${_.id}/drafts/${B.itemId}/slots`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: O,
          assignments: b.assignments
        })
      }), A = await f();
    }
    return A;
  }
  async function j(F, A, I) {
    if (!s)
      throw new Error("AI feedback history is only available in Full mode.");
    let b = A, B = await re(`/videos/${_.id}/incorrect-examples`);
    const O = (Q) => B.find((C) => {
      var ue;
      return C.id === Q.exampleId || ((ue = Q.collectedIdentity) == null ? void 0 : ue.itemId) != null && C.itemId === Q.collectedIdentity.itemId;
    });
    for (const [Q, C] of (F.entries || []).entries()) {
      const ue = `history-feedback:${_.id}:${I.action.sequence}:${I.direction}:${Q}`, Ie = O(C);
      if (F.collected && Ie) {
        Qe(ue);
        continue;
      }
      let te;
      if (F.collected) {
        const v = mt(
          b.segments,
          C.collectedIdentity
        ) || mt(
          b.segments,
          C.originalIdentity
        );
        if (!v)
          throw new Error("A segment in this AI feedback history no longer exists.");
        const R = v.nativeSegmentId != null;
        te = await re(`/videos/${_.id}/incorrect-examples/collect`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(ue),
            nativeSegmentId: R ? v.nativeSegmentId : null,
            itemId: R ? null : v.itemId,
            expectedUpdatedAt: R ? v.updatedAt : null,
            expectedRevision: R ? null : v.revision
          })
        });
      } else {
        if (!Ie) {
          Qe(ue);
          continue;
        }
        te = await re(
          `/videos/${_.id}/incorrect-examples/${Ie.id}/remove`,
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
      Qe(ue), b = ln(
        b,
        te.editorDelta
      ), B = await re(
        `/videos/${_.id}/incorrect-examples`
      );
    }
    return S(B), b;
  }
  async function X(F, A, I = []) {
    const b = F.state;
    if (!s && ((b == null ? void 0 : b.type) === "segment" || (b == null ? void 0 : b.type) === "segments")) {
      const O = `basic-history:${_.id}:${p.current.revision}:${F.action.sequence}:${F.direction}`, Q = await re(`/videos/${_.id}/history/native-state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(O),
          expectedHistoryRevision: p.current.revision,
          actionSequence: F.action.sequence,
          direction: F.direction
        })
      });
      return t(Q.history), I.push(O), f();
    }
    const B = F.direction === "backward" ? F.action.afterState : F.action.beforeState;
    if ((b == null ? void 0 : b.type) === "composite") {
      let O = A;
      const Q = (B == null ? void 0 : B.type) === "composite" ? B.states || [] : [];
      for (const [C, ue] of (b.states || []).entries()) {
        const Ie = Q[C];
        O = await X({
          ...F,
          state: ue,
          action: {
            ...F.action,
            beforeState: F.direction === "backward" ? ue : Ie,
            afterState: F.direction === "backward" ? Ie : ue
          }
        }, O, I);
      }
      return O;
    }
    if ((b == null ? void 0 : b.type) === "segment" || (b == null ? void 0 : b.type) === "segments")
      return H(
        b,
        B,
        A
      );
    if ((b == null ? void 0 : b.type) === "performerSlots")
      return V(b, A);
    if ((b == null ? void 0 : b.type) === "incorrectExamples")
      return j(b, A, F);
    if ((b == null ? void 0 : b.type) === "shots") {
      const O = yo(A.shotBoundaries || []), Q = await re(`/videos/${_.id}/shot-boundaries/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(`history-shots:${_.id}:${O}:${b.fingerprint}`),
          expectedFingerprint: O,
          boundaries: b.boundaries
        })
      });
      return { ...A, shotBoundaries: Q };
    }
    throw new Error("This history action cannot be restored.");
  }
  async function le(F) {
    if (h || F === m.cursorSequence) return;
    if (W != null) {
      k("Finish the pending saves before restoring history.");
      return;
    }
    if (Hi(m, F).length === 0) return;
    const I = o({
      kind: "history",
      lockId: -1,
      exclusive: !0,
      run: (b) => ie(b.detail, F)
    });
    if (!I) {
      k("Finish the pending saves before restoring history.");
      return;
    }
    await I.done;
  }
  async function ie(F, A) {
    var b;
    const I = Hi(p.current, A);
    if (I.length !== 0) {
      $(!0), k(`Restoring ${I.length} history ${I.length === 1 ? "action" : "actions"}…`);
      try {
        let B = F;
        const O = [];
        for (const C of I)
          B = await X(
            C,
            B,
            O
          );
        const Q = s ? await re(`/videos/${_.id}/history/cursor`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Jt(),
            expectedRevision: p.current.revision,
            targetSequence: A
          })
        }) : p.current;
        O.forEach(Qe), t(Q), await f(), k("History restored.");
      } catch (B) {
        B.status === 409 && ((b = B.payload) != null && b.current) && t(B.payload.current), await f(), k(B.message || "Unable to restore editor history.");
      } finally {
        $(!1);
      }
    }
  }
  function xe(F) {
    L((A) => ({ ...A, timelineRatio: Fo(F, y) }));
  }
  function ce(F) {
    var b, B;
    const A = (b = x.current) == null ? void 0 : b.getBoundingClientRect();
    if (!A) return;
    const I = ((B = a.current) == null ? void 0 : B.offsetHeight) || 0;
    xe(Ml(
      F.clientY,
      A.top + I,
      Math.max(0, A.height - I)
    ));
  }
  function De(F) {
    F.currentTarget.setPointerCapture(F.pointerId), ce(F);
  }
  function he(F) {
    F.currentTarget.hasPointerCapture(F.pointerId) && ce(F);
  }
  function ae(F) {
    const A = F.shiftKey ? 0.1 : 0.05;
    let I = null;
    F.key === "ArrowUp" && (I = c.timelineRatio + A), F.key === "ArrowDown" && (I = c.timelineRatio - A);
    const b = jo(y);
    F.key === "Home" && (I = b.minimum), F.key === "End" && (I = b.maximum), I != null && (F.preventDefault(), F.stopPropagation(), xe(I));
  }
  function ee(F) {
    const A = F === "detailWidth" ? g.focusRow : g.workspace, I = g.workspace > 0 ? xo(g.workspace, 600) : 560, b = hn(c.markerRailWidth, I), B = F === "detailWidth" ? 344 + (c.markerRailOpen ? b + 24 : 0) : 600;
    return A > 0 ? xo(A, B) : 560;
  }
  function fe(F, A) {
    L((I) => ({ ...I, [F]: hn(A, ee(F)) }));
  }
  function ke(F, A) {
    var b, B;
    const I = A === "detailWidth" ? (b = u.current) == null ? void 0 : b.getBoundingClientRect() : (B = T.current) == null ? void 0 : B.getBoundingClientRect();
    I && fe(A, A === "detailWidth" ? F.clientX - I.left : I.right - F.clientX);
  }
  function Se(F, A) {
    const I = ee(F), b = hn(c[F], I);
    return {
      role: "separator",
      tabIndex: 0,
      "aria-label": A,
      "aria-orientation": "vertical",
      "aria-valuemin": 240,
      "aria-valuemax": Math.round(I),
      "aria-valuenow": Math.round(b),
      "aria-valuetext": `${Math.round(b)} pixels wide`,
      title: "Drag or use Left/Right to resize · Shift for larger steps · double-click to reset",
      onPointerDown: (B) => {
        B.currentTarget.setPointerCapture(B.pointerId), ke(B, F);
      },
      onPointerMove: (B) => {
        B.currentTarget.hasPointerCapture(B.pointerId) && ke(B, F);
      },
      onKeyDown: (B) => {
        const O = B.shiftKey ? 40 : 16;
        let Q = null;
        B.key === "ArrowLeft" && (Q = F === "detailWidth" ? -O : O), B.key === "ArrowRight" && (Q = F === "detailWidth" ? O : -O);
        let C = Q == null ? null : b + Q;
        B.key === "Home" && (C = 240), B.key === "End" && (C = I), C != null && (B.preventDefault(), B.stopPropagation(), fe(F, C));
      },
      onDoubleClick: () => fe(F, Ot[F]),
      className: "hidden items-center justify-center rounded-sm hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent lg:flex",
      style: { touchAction: "none", cursor: "col-resize" }
    };
  }
  function U() {
    L((F) => ({ ...F, markerRailOpen: !F.markerRailOpen })), requestAnimationFrame(() => {
      var F;
      return (F = E.current) == null ? void 0 : F.focus({ preventScroll: !0 });
    });
  }
  function pe(F) {
    P((A) => A.includes(F) ? A.filter((I) => I !== F) : cn([...A, F]));
  }
  function de(F, A = !0, I = l) {
    const b = i().running != null, B = o({
      kind: "shots",
      lockId: -1,
      whenBusy: "enqueue",
      run: (O) => w(O.detail, F, A, I)
    });
    return B ? (b && k(F === "split" ? "Shot boundary queued…" : "Shot merge queued…"), B.done.then((O) => O.value ?? null)) : (k("Wait for the history restore to finish."), Promise.resolve(null));
  }
  async function w(F, A, I, b) {
    var ue;
    const B = (F == null ? void 0 : F.shotBoundaries) || [], O = Number((ue = _.videoFile) == null ? void 0 : ue.duration) || G, Q = yo(B), C = `shot-${A}:${_.id}:${b.toFixed(3)}:${O.toFixed(3)}:${Q}`;
    k(A === "split" ? "Adding shot boundary…" : "Merging shots…");
    try {
      const Ie = await re(`/videos/${_.id}/shot-boundaries/${A}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: Ye(C), timeSec: b })
      });
      return Qe(C), N((te) => ({ ...te, shotBoundaries: Ie }), _.id), I && await Y(
        "shots.update",
        A === "split" ? "Added shot boundary" : "Merged shots",
        {
          type: "shots",
          boundaries: B,
          fingerprint: Q
        },
        {
          type: "shots",
          boundaries: Ie,
          fingerprint: yo(Ie)
        }
      ), k(A === "split" ? "Shot boundary added." : "Shots merged."), Ie;
    } catch (Ie) {
      return k(Ie.message || "Unable to edit shot boundaries."), null;
    }
  }
  return { applySegmentHistoryState: H, applyPerformerSlotHistoryState: V, applyHistoryState: X, restoreHistoryTarget: le, updateTimelineRatio: xe, updateTimelineRatioFromPointer: ce, handleSeparatorPointerDown: De, handleSeparatorPointerMove: he, handleSeparatorKeyDown: ae, panelWidthMaximum: ee, updatePanelWidth: fe, handlePanelSeparatorPointer: ke, panelSeparatorProps: Se, toggleSegmentRail: U, toggleSegmentGroup: pe, mutateShotBoundary: de };
}
function Wu(e) {
  const { allSwimlanes: t, applyShortcutTiming: n, centerTimelineRef: o, compatibilityMode: i, createSegment: a, currentTime: s, deleteRejectedSegments: l, displayedSelectedSegment: d, duplicateSegment: c, editorLayout: u, editorRef: m, emptyRecyclingBin: p, lineage: h, mediaDuration: g, mergeSelectedSwimlane: y, moveToBin: x, mutateShotBoundary: N, openPublishApprovedDialog: f, playbackControlsRef: E, playbackShortcutConfig: Y, saveSelectedReviewState: W, seekRef: P, segmentGroupKeys: L, selectSegment: $, selectedSegment: S, selectedSegmentGroupForSegment: k, selectedSegmentGroupKey: D, selectedSegments: G, setCollapsedSegmentGroups: _, setIncorrectExamplesOpen: T, setQuickSearchOpen: H, setSaveMessage: V, setSelectedSegmentGroupKey: j, setTagEditing: X, setTimelineZoom: le, shotBoundaries: ie, slotButtonRef: xe, splitSegment: ce, swimlanes: De, timelineDuration: he, toggleIncorrectExample: ae, toggleSegmentGroup: ee, updateTimelineRatio: fe, videoFrameRate: ke, visibleSegments: Se } = e;
  function U(w) {
    var F, A;
    (F = E.current) == null || F.pause(), (A = E.current) == null || A.seekBy(gd(w, ke));
  }
  function pe(w, F) {
    if (G.length > 1 && Xl(w.id))
      return;
    let A = null;
    w.id === "video.playPause" && (A = () => {
      var b;
      return (b = E.current) == null ? void 0 : b.toggle();
    }), w.id === "video.seekSmallBackward" && (A = () => {
      var b;
      return (b = E.current) == null ? void 0 : b.seekBy(-Y.smallSeekTime);
    }), w.id === "video.seekSmallForward" && (A = () => {
      var b;
      return (b = E.current) == null ? void 0 : b.seekBy(Y.smallSeekTime);
    }), w.id === "video.seekMediumBackward" && (A = () => {
      var b;
      return (b = E.current) == null ? void 0 : b.seekBy(-Y.mediumSeekTime);
    }), w.id === "video.seekMediumForward" && (A = () => {
      var b;
      return (b = E.current) == null ? void 0 : b.seekBy(Y.mediumSeekTime);
    }), w.id === "video.seekLongBackward" && (A = () => {
      var b;
      return (b = E.current) == null ? void 0 : b.seekBy(-Y.longSeekTime);
    }), w.id === "video.seekLongForward" && (A = () => {
      var b;
      return (b = E.current) == null ? void 0 : b.seekBy(Y.longSeekTime);
    }), w.id === "video.playSelected" && S && (A = () => {
      var b;
      (b = P.current) == null || b.call(P, S.startSec, !0), requestAnimationFrame(() => {
        var B;
        return (B = m.current) == null ? void 0 : B.focus({ preventScroll: !0 });
      });
    }), (w.id === "video.playPreviousSegment" || w.id === "video.playNextSegment") && (A = () => {
      var B;
      const b = To(
        De,
        S == null ? void 0 : S.id,
        w.id === "video.playPreviousSegment" ? "left" : "right"
      );
      !b || b.id === (S == null ? void 0 : S.id) || ($(b, { focusEditor: !0, seekToSegment: !1 }), (B = P.current) == null || B.call(P, b.startSec, !0));
    }), w.id.startsWith("video.seekPercent") && (A = () => {
      var B;
      const b = Number(w.id.slice(17)) / 10;
      (B = P.current) == null || B.call(P, Vl(g ?? he, b), !1);
    }), w.id === "video.jumpToSegmentStart" && S && (A = () => {
      var b;
      return (b = P.current) == null ? void 0 : b.call(P, S.startSec, !1);
    }), w.id === "video.jumpToSegmentEnd" && S && (A = () => {
      var b;
      return (b = P.current) == null ? void 0 : b.call(P, S.endSec ?? S.startSec, !1);
    }), w.id === "video.jumpToVideoStart" && (A = () => {
      var b;
      return (b = P.current) == null ? void 0 : b.call(P, 0, !1);
    }), w.id === "video.jumpToVideoEnd" && (A = () => {
      var b;
      return (b = P.current) == null ? void 0 : b.call(P, he, !1);
    }), w.id.startsWith("video.frame") && (A = () => {
      const b = w.id.includes("Small") ? "small" : w.id.includes("Medium") ? "medium" : "long", B = Y[`${b}FrameStep`] * (w.id.endsWith("Backward") ? -1 : 1);
      U(B);
    }), w.id.startsWith("navigation.swimlane") && (A = () => {
      const b = w.id.slice(19).toLowerCase(), B = To(De, S == null ? void 0 : S.id, b, s);
      B && $(B, { focusEditor: !0, seekToSegment: !1 });
    }), (w.id === "navigation.extendSwimlaneLeft" || w.id === "navigation.extendSwimlaneRight") && (A = () => {
      const b = Ec(
        t,
        S == null ? void 0 : S.id,
        w.id.endsWith("Left") ? "left" : "right"
      );
      b && $(b.segment, {
        focusEditor: !0,
        seekToSegment: !1,
        rangeSegmentIds: b.segmentIds
      });
    }), (w.id === "navigation.segmentGroupUp" || w.id === "navigation.segmentGroupDown") && (A = () => {
      const b = Mc(
        L,
        D ?? k,
        w.id.endsWith("Up") ? -1 : 1
      );
      b && j(b);
    }), (w.id === "navigation.previousAtPlayhead" || w.id === "navigation.nextAtPlayhead") && (A = () => {
      const b = Al(Se, s, w.id === "navigation.previousAtPlayhead" ? -1 : 1, S == null ? void 0 : S.id);
      b && $(b, { focusEditor: !0, seekToSegment: !1 });
    }), w.id === "navigation.nearestInCurrentSwimlane" && (A = () => {
      const b = xl(
        De,
        S == null ? void 0 : S.id,
        s
      );
      b && $(b, { focusEditor: !0, seekToSegment: !1 });
    }), w.id.includes("Unreviewed") && (A = () => {
      const b = Hr(
        De,
        S == null ? void 0 : S.id,
        w.id.startsWith("navigation.previous") ? -1 : 1,
        w.id.endsWith("Global")
      );
      b && $(b, { focusEditor: !F.preserveFocus, seekToSegment: !1 });
    }), (w.id === "navigation.nextTouchingPlayhead" || w.id === "navigation.previousTouchingPlayhead") && (A = () => {
      const b = Sl(De, s, w.id === "navigation.previousTouchingPlayhead" ? -1 : 1, S == null ? void 0 : S.id);
      b && $(b, { focusEditor: !0, seekToSegment: !1 });
    }), w.id === "navigation.quickSearch" && (A = () => H(!0)), (w.id === "navigation.previousShot" || w.id === "navigation.nextShot") && (A = () => {
      var B;
      const b = md(ie, s, w.id === "navigation.previousShot" ? -1 : 1);
      b && ((B = P.current) == null || B.call(P, b.startSec, !1));
    }), w.id === "shot.split" && (A = () => N("split")), w.id === "shot.merge" && (A = () => N("merge")), w.id === "marker.create" && (A = () => a()), w.id === "marker.duplicate" && (A = () => c(!1)), w.id === "marker.duplicateAtPlayhead" && (A = () => c(!0)), w.id === "marker.split" && (A = () => ce()), w.id === "marker.editTag" && (A = () => {
      if (G.length > 1 && G.some((b) => b.isDerived)) {
        V("Derived segments cannot be retagged because their tags are set by derivation rules.");
        return;
      }
      if (h.data ? h.data.tagReadOnly : S != null && S.isDerived) {
        V("This tag is read-only because it is set by a derivation rule.");
        return;
      }
      X(!0);
    });
    const I = (d == null ? void 0 : d.id) === (S == null ? void 0 : S.id) ? d : S;
    w.id === "marker.setStart" && S && (A = () => n(s, I.endSec)), w.id === "marker.setEnd" && S && (A = () => n(I.startSec, s)), w.id === "marker.copyTiming" && S && (A = () => {
      V(au(S) ? "Segment timing copied." : "Unable to copy segment timing.");
    }), w.id === "marker.pasteTiming" && S && (A = () => {
      const b = iu();
      if (!b) {
        V("No copied segment timing is available.");
        return;
      }
      n(b.startSec, b.endSec);
    }), w.id === "marker.mergeSelection" && (A = () => y()), w.id === "marker.moveToBin" && (A = () => x()), w.id === "marker.toggleIncorrectExample" && S && (A = () => ae()), w.id === "marker.openIncorrectExamples" && (A = () => T(!0)), w.id === "markerGroup.toggleCollapse" && D && (A = () => ee(D)), w.id === "markerGroup.toggleAll" && (A = () => _((b) => Rc(b, L))), w.id === "marker.assignSlots" && (A = () => {
      var b;
      return (b = xe.current) == null ? void 0 : b.click();
    }), w.id === "navigation.zoomIn" && (A = () => le((b) => qr(b + 0.5))), w.id === "navigation.zoomOut" && (A = () => le((b) => qr(b - 0.5))), w.id === "navigation.resetZoom" && (A = () => le(1)), w.id === "navigation.centerPlayhead" && (A = () => {
      var b;
      return (b = o.current) == null ? void 0 : b.call(o);
    }), w.id === "layout.growSwimlanes" && (A = () => fe(u.timelineRatio + 0.05)), w.id === "layout.shrinkSwimlanes" && (A = () => fe(u.timelineRatio - 0.05)), w.id === "marker.confirm" && S && (A = () => W("approved")), w.id === "system.publishApproved" && (A = () => f(F.target)), w.id === "marker.reject" && S && (A = () => W("rejected")), w.id === "system.emptyBin" && (A = () => p()), w.id === "system.deleteRejected" && (A = () => l()), A && A();
  }
  function de(w, F) {
    const A = br.find((I) => I.id === w);
    A && Kn(A, i) && pe(A, F);
  }
  return {
    executeShortcutById: de,
    stepVideoFrame: (w) => U(w < 0 ? -1 : 1)
  };
}
const Vu = 3e4;
function Ju(e) {
  return e === !0;
}
function Yu() {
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
function Qu({
  fetchRuns: e,
  onCompletedRun: t,
  windowTarget: n,
  documentTarget: o,
  intervalMs: i = Vu
}) {
  const a = Yu();
  let s = null, l = !1, d = null;
  const c = () => o.visibilityState !== "hidden";
  async function u() {
    if (!(l || !a.isActive())) {
      l = !0;
      try {
        const g = await e(a.signal);
        if (!a.isActive()) return;
        const y = (Array.isArray(g) ? g : []).filter((N) => (N == null ? void 0 : N.status) === "completed" && N.id != null).map((N) => String(N.id));
        if (s === null) {
          s = new Set(y);
          return;
        }
        const x = y.filter((N) => !s.has(N));
        if (x.length === 0) return;
        x.forEach((N) => s.add(N)), await t();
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
  function p() {
    u();
  }
  function h() {
    c() ? (u(), m()) : (clearTimeout(d), d = null);
  }
  return u(), m(), n.addEventListener("focus", p), o.addEventListener("visibilitychange", h), function() {
    a.dispose(), clearTimeout(d), d = null, n.removeEventListener("focus", p), o.removeEventListener("visibilitychange", h);
  };
}
function Xu(e, t, n, o = !1, i = () => () => {
}) {
  const [a, s] = K({
    busy: !1,
    reviewState: null,
    error: ""
  }), l = ge(n);
  ve(() => {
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
        body: JSON.stringify({ operationId: $o(), reviewState: c })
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
  return ve(() => {
    if (Ju(o))
      return Qu({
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
const lr = Object.freeze([]);
function Zu(e, t) {
  var o;
  const n = e != null && e.isConnected && e.disabled !== !0 && e.tagName !== "BODY" && typeof e.focus == "function" ? e : t;
  (o = n == null ? void 0 : n.focus) == null || o.call(n, { preventScroll: !0 });
}
function em({ detail: e, onDetailChange: t, onConflict: n, onReload: o, onAnalysisCompleted: i, onSlotsChanged: a, splitLayout: s, initialSegmentId: l, compatibilityMode: d = !1, profile: c, onNavigate: u }) {
  var hi, vi, Si, xi, ki;
  const m = ge(null), p = ge(/* @__PURE__ */ new Map()), [h, g] = K(0), y = ge(null);
  y.current = { onReloadProjection: o, onConflictProjection: n };
  const [{ onReload: x, onConflict: N }] = K(() => {
    const M = () => {
      p.current.clear(), g((oe) => oe + 1);
    };
    return {
      onReload: (...oe) => (M(), y.current.onReloadProjection(...oe)),
      onConflict: (...oe) => (M(), y.current.onConflictProjection(...oe))
    };
  }), [f, E] = K(null), [Y, W] = K([]), P = ge(null), L = ge(null), $ = ge([]), S = ge(null), [k, D] = K(() => Gt({})), [G, _] = K(!1), [T, H] = K(Jl), [V, j] = K(0), X = ge(null), [le] = K(() => zc({
    getContext: () => X.current,
    drainAfterSettle: !1
  })), ie = qd(le.subscribe, le.getSnapshot), xe = rs(ie), ce = (M, oe) => le.acquire({ kind: M, lockId: oe }), De = (M) => le.enqueue(M), he = (M) => le.stableIdentity(M), ae = ge(!1);
  ve(() => (ae.current = !0, () => {
    ae.current = !1, queueMicrotask(() => {
      ae.current || le.dispose();
    });
  }), []);
  const ee = (M) => le.cancel(M), fe = (M, oe) => le.retarget(M, oe), ke = le.getSnapshot, [Se, U] = Hd(Qc, []), [pe, de] = K(""), [w, F] = K(""), [A, I] = K(""), [b, B] = K(1), [O, Q] = K(tu), [C, ue] = K(0), [Ie, te] = K({ workspace: 0, focusRow: 0, focusRowHeight: 0 }), [v, R] = K(Zt), ne = ge(Zt), [se, J] = K(!1), [je, Re] = K(!1), [Te, Pe] = K(!1), Ue = ge(!1);
  Ue.current = Te;
  const [gt, Ge] = K(null), [ft, ot] = K(!1), [Le, rt] = K(null), [xt, lt] = K(null), ht = ge(null), [Ze, it] = K(!1), [z, Z] = K(""), me = ge(null), be = ge(null), ye = ge(!1), [Ae, Me] = K(nu), [Xe, we] = K(null), [He, We] = K(!1), [Ve, Oe] = K(!1), [et, Ke] = K(!1), [Be, Ce] = K(!1), [Bt, ze] = K(!1), [vt, Dt] = K(""), {
    importNativeSegments: nt,
    nativeImportState: Ee
  } = Xu(
    e.video.id,
    x,
    i,
    d,
    (M, oe) => le.acquire({ kind: M, lockId: oe })
  ), [$e, dt] = K(!1), [kt, bt] = K(null), [qt, St] = K(d), [Ct, tn] = K(0), [un, nn] = K(!1), [zn, Hn] = K(""), [Sr, xr] = K(null), qn = ge(null), kr = ge(null), Wn = ge(!1), [mn, wn] = K([]), [Nn, wr] = K(!1), [Vn, oo] = K(null), Jn = Zc(), Yn = ge(null), Qn = ge(null), In = ge(null), Nr = ge(l), Ir = ge(null), Xn = ge(null), gn = ge(null), Zn = ge(null), Kt = ge(null), $t = ge(null), er = ge(null), tr = ge(null), Cr = ge(null), $r = ge(null), Cn = ge(null), nr = ge(null), Tr = ge(-1e12), io = ge(null), rr = ge(null), [at, $n] = K({ scrollTop: 0, height: 512 });
  ve(() => {
    if (!$e || un || !zn) return;
    const M = requestAnimationFrame(() => {
      var oe;
      return (oe = kr.current) == null ? void 0 : oe.focus({ preventScroll: !0 });
    });
    return () => cancelAnimationFrame(M);
  }, [$e, un, zn]), ve(() => {
    if (!Wn.current || $e || qt) return;
    const M = requestAnimationFrame(() => {
      var oe;
      (oe = qn.current) == null || oe.focus({ preventScroll: !0 }), Wn.current = !1;
    });
    return () => cancelAnimationFrame(M);
  }, [$e, qt]);
  const st = e.video, wt = e.segments || lr, Rr = qe(() => JSON.stringify({
    segments: wt.map((M) => [
      M.id,
      M.itemId,
      M.nativeSegmentId,
      M.tagId,
      M.startSec,
      M.endSec,
      M.reviewState,
      M.published,
      M.sourceKey,
      M.sourceRunId,
      M.confidence,
      M.revision,
      M.updatedAt
    ]),
    performerSlots: (e.performerSlots || lr).map((M) => [
      M.segmentId,
      M.slotDefinitionId,
      M.performerId,
      M.sortOrder
    ])
  }), [wt, e.performerSlots]);
  ve(() => {
    if (!d) {
      bt(null), St(!1);
      return;
    }
    if (xe != null) {
      St(!0);
      return;
    }
    let M = !0;
    St(!0);
    const oe = setTimeout(() => {
      re(`/videos/${st.id}/derived-segments/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxDepth: 3 })
      }).then((_e) => {
        M && (bt(_e), Hn(""));
      }).catch((_e) => {
        M && (bt(null), Hn(_e.message || "Unable to preview derived segments."));
      }).finally(() => {
        M && St(!1);
      });
    }, 150);
    return () => {
      M = !1, clearTimeout(oe);
    };
  }, [d, st.id, Rr, Ct, xe]);
  const fn = () => tn((M) => M + 1), Wt = e.segmentGroups || lr, Tt = e.performerSlots || lr, Er = d && e.performerSlotsAvailable !== !1, pn = qe(
    () => (e.performerCandidates || []).filter((M) => M.isVideoPerformer),
    [e.performerCandidates]
  ), Tn = e.shotBoundaries || lr, or = qe(
    () => Ya(Tt),
    [Tt]
  ), Rn = qe(
    () => wt.map((M) => {
      const oe = or.get(M.id) || [];
      return {
        ...M,
        slots: oe,
        assignment: oe.every((_e) => _e.performerId == null) ? Fd(oe, pn) : null
      };
    }).filter((M) => M.slots.length > 0 && M.assignment != null),
    [wt, or, pn]
  ), yn = Number((hi = st.videoFile) == null ? void 0 : hi.frameRate) > 0 ? Number(st.videoFile.frameRate) : 30;
  function En() {
    const M = Ue.current;
    Pe(!1), M && requestAnimationFrame(() => {
      var oe;
      return (oe = $t.current) == null ? void 0 : oe.focus({ preventScroll: !0 });
    });
  }
  function ao() {
    xe == null && (nr.current = null, ot(!1), de(""), requestAnimationFrame(() => {
      var M;
      return (M = $t.current) == null ? void 0 : M.focus({ preventScroll: !0 });
    }));
  }
  function so() {
    _(!1), requestAnimationFrame(() => {
      var M, oe;
      (M = tr.current) != null && M.isConnected ? tr.current.focus({ preventScroll: !0 }) : (oe = $t.current) == null || oe.focus({ preventScroll: !0 });
    });
  }
  ve(() => {
    Cn.current === f ? (Cn.current = null, Pe(!0)) : Pe(!1);
  }, [f]), ve(() => {
    var oe;
    if (!Te) return;
    const M = (oe = $r.current) == null ? void 0 : oe.querySelector("input");
    document.activeElement !== M && (M == null || M.focus({ preventScroll: !0 }), M == null || M.select());
  }, [Te, f]), ve(() => {
    var oe;
    if (Te) return;
    const M = (oe = $t.current) == null ? void 0 : oe.ownerDocument;
    M && M.activeElement === M.body && $t.current.focus({ preventScroll: !0 });
  }, [Te]), ve(() => {
    var _e, ut, Nt;
    const M = Sn(
      fo(
        e.segments,
        e.performerSlots || [],
        Gt({}),
        d && T,
        e.segmentGroups || []
      ),
      e.segmentGroups || [],
      e.performerSlots || []
    ), oe = ((_e = e.segments.find((Pn) => Pn.id === l)) == null ? void 0 : _e.id) ?? ((ut = ha(M)) == null ? void 0 : ut.id) ?? null;
    E(oe), W(oe == null ? [] : [oe]), L.current = oe, $.current = [], we(Ut(M, oe)), D(Gt({})), _(!1), nr.current = null, ot(!1), B(1), de(""), R(Zt), ne.current = Zt, J(!1), (Nt = $t.current) == null || Nt.focus({ preventScroll: !0 });
  }, [st.id, l]), ve(() => {
    const M = new AbortController();
    return re(`/videos/${st.id}/incorrect-examples`, { signal: M.signal }).then(wn).catch((oe) => {
      oe.name !== "AbortError" && wn([]);
    }), () => M.abort();
  }, [st.id, c == null ? void 0 : c.effectiveMode]), ve(() => {
    const M = new AbortController();
    return re(`/videos/${st.id}/history`, { signal: M.signal }).then((oe) => {
      const _e = oe || Zt;
      ne.current = _e, R(_e);
    }).catch((oe) => {
      oe.name !== "AbortError" && de(oe.message || "Unable to load editor history.");
    }), () => M.abort();
  }, [st.id]), ve(() => {
    ou(O);
  }, [O.timelineRatio, O.markerRailOpen, O.detailWidth, O.markerRailWidth, O.swimlaneTitleWidth]), ve(() => {
    ru(Ae);
  }, [Ae]), ve(() => {
    Yl(T);
  }, [T]), ve(() => {
    const M = Xn.current;
    if (!s || !M || typeof ResizeObserver > "u") return;
    const oe = () => {
      var Nt;
      const ut = Math.max(0, M.clientHeight - (((Nt = gn.current) == null ? void 0 : Nt.offsetHeight) || 0));
      ue(ut), Q((Pn) => {
        const wi = Fo(Pn.timelineRatio, ut);
        return wi === Pn.timelineRatio ? Pn : { ...Pn, timelineRatio: wi };
      });
    }, _e = new ResizeObserver(oe);
    return _e.observe(M), gn.current && _e.observe(gn.current), oe(), () => _e.disconnect();
  }, [s]), ve(() => {
    if (!Jn || typeof ResizeObserver > "u") return;
    const M = Kt.current, oe = Zn.current;
    if (!M || !oe) return;
    const _e = () => te({
      workspace: M.clientWidth,
      focusRow: oe.clientWidth,
      focusRowHeight: oe.clientHeight
    }), ut = new ResizeObserver(_e);
    return ut.observe(M), ut.observe(oe), _e(), () => ut.disconnect();
  }, [Jn, O.markerRailOpen]);
  const rn = qe(
    () => Vo(wt, Se),
    [wt, Se]
  );
  Ui(() => {
    ls(Se, e) !== Se && U({ type: "prune", detail: e });
  }, [e, Se]);
  const Qt = qe(
    () => Ji(
      fo(
        rn,
        Tt,
        k,
        d && T,
        Wt
      ),
      mn,
      !0
    ),
    [
      rn,
      Tt,
      k,
      T,
      Wt,
      d,
      mn
    ]
  ), Mn = Object.fromEntries(At.map((M) => [M, Qt.filter((oe) => oe.reviewState === M).length])), An = Ji(
    fo(
      rn,
      Tt,
      { ...k, reviewStates: At },
      d && T,
      Wt
    ),
    mn,
    !0
  ), q = Object.fromEntries(At.map((M) => [M, An.filter((oe) => oe.reviewState === M).length])), Je = [...new Set(rn.map((M) => M.sourceKey).filter(Boolean))].sort((M, oe) => Ht(M).localeCompare(Ht(oe))), jt = jl(
    k,
    d && T
  ), ct = qe(
    () => Sn(Qt, Wt, Tt),
    [Qt, Wt, Tt]
  ), Rt = qe(
    () => Tc(ct, Ae),
    [ct, Ae]
  ), Et = ((vi = m.current) == null ? void 0 : vi.videoId) === st.id ? m.current : null, tt = Bl(
    ct,
    f,
    l,
    {
      visibleLanes: Rt,
      reference: (Et == null ? void 0 : Et.reference) ?? null,
      referenceLanes: (Et == null ? void 0 : Et.lanes) ?? null
    }
  );
  ve(() => {
    const M = Kr(ct, tt == null ? void 0 : tt.id);
    M && (m.current = { videoId: st.id, reference: M, lanes: Rt });
  }, [st.id, tt == null ? void 0 : tt.id, ct, Rt]);
  const Qo = qe(() => {
    const M = Vc(Se);
    return M.length === 0 ? wt : [...wt, ...M];
  }, [wt, Se]), Ne = tt == null ? null : Qo.find((M) => M.id === tt.id) || tt, on = Ai(Qo, Ai(Qt, Y).map((M) => M.id)), bs = Uc(ie, on), hs = Fn(ie), vs = Ro(ie), Xo = !d && on.length > 0 && on.every((M) => M.nativeSegmentId != null), Zo = Qt.map((M) => M.id), Ss = Zo.join("|");
  P.current = (Ne == null ? void 0 : Ne.id) ?? null;
  const ei = ge(null);
  ei.current = f;
  const ti = or.get(Ne == null ? void 0 : Ne.id) || [], xs = Ho(ti), ni = qe(
    () => Cc(ct, Y),
    [ct, Y]
  ), Mr = qe(() => qo(ct), [ct]), ir = qe(
    () => Nc(Mr, Ae),
    [Mr, Ae]
  ), ks = qe(
    () => Xa(
      ir.rows,
      at.scrollTop,
      at.height
    ),
    [ir, at]
  ), ws = Hr(Rt, Ne == null ? void 0 : Ne.id, -1, !0) != null, Ns = Hr(Rt, Ne == null ? void 0 : Ne.id, 1, !0) != null, Dn = Ne ? Ut(ct, Ne.id) : null, lo = Qa(Mr) ? Mr.map((M) => M.key) : [], Is = lo.join("|"), Ar = Math.max(
    0,
    Number((Si = st.videoFile) == null ? void 0 : Si.duration) || 0,
    ...rn.map((M) => Number(M.endSec ?? M.startSec) || 0)
  ), ri = Number((xi = st.videoFile) == null ? void 0 : xi.duration) > 0 ? Number(st.videoFile.duration) : null;
  v.actions;
  const Cs = $a();
  ve(() => {
    const M = f === jn ? f : (Ne == null ? void 0 : Ne.id) ?? null;
    M !== f && E(M);
  }, [Ne, f]), ve(() => {
    W((M) => {
      const oe = Hl(
        M,
        Zo,
        (Ne == null ? void 0 : Ne.id) ?? null
      );
      return oe.length === M.length && oe.every((_e, ut) => _e === M[ut]) ? M : oe;
    });
  }, [Ss, Ne == null ? void 0 : Ne.id]);
  const ar = e.itemMetadataAvailable ? (Ne == null ? void 0 : Ne.itemId) ?? null : null, oi = ar == null ? null : ((ki = e.itemMetadata) == null ? void 0 : ki[ar]) || null, Xt = ar == null || oi ? null : `${h}:${ar}:${Ne.revision}:${Ne.updatedAt}`, [co, uo] = K({ key: null, value: null, error: null });
  ve(() => {
    if (Xt == null) return;
    const M = p.current.get(Xt);
    if (M) {
      uo({ key: Xt, value: M, error: null });
      return;
    }
    const oe = new AbortController(), _e = setTimeout(() => {
      re(`/videos/${st.id}/items/${ar}/metadata`, { signal: oe.signal }).then((ut) => {
        const Nt = p.current;
        Nt.size >= 500 && Nt.delete(Nt.keys().next().value), Nt.set(Xt, ut), uo({ key: Xt, value: ut, error: null });
      }).catch((ut) => {
        oe.signal.aborted || uo({ key: Xt, value: null, error: ut.message || "Unable to load provenance." });
      });
    }, 100);
    return () => {
      clearTimeout(_e), oe.abort();
    };
  }, [Xt, st.id]);
  const sr = Xt == null ? { loading: !1, error: null, value: oi } : co.key === Xt ? { loading: !1, error: co.error, value: co.value } : { loading: !0, error: null, value: null }, On = sr.value, $s = {
    key: (Ne == null ? void 0 : Ne.itemId) != null ? `item:${Ne.itemId}` : (Ne == null ? void 0 : Ne.nativeSegmentId) != null ? `native:${Ne.nativeSegmentId}` : null,
    loading: sr.loading,
    error: e.itemMetadataAvailable === !1 ? "Provenance is unavailable." : sr.error,
    items: e.itemMetadataAvailable ? (On == null ? void 0 : On.provenance) || (Ne == null ? void 0 : Ne.fieldProvenance) || [] : []
  }, mo = (Ne == null ? void 0 : Ne.itemId) != null ? {
    loading: sr.loading,
    error: e.lineageMetadataAvailable === !1 ? "Lineage is unavailable." : sr.error,
    data: e.lineageMetadataAvailable && (On == null ? void 0 : On.lineage) || null
  } : {
    loading: !1,
    error: "Lineage is available in Full mode.",
    data: null
  };
  ve(() => {
    F(tt == null ? "" : String(tt.startSec)), I((tt == null ? void 0 : tt.endSec) == null ? "" : String(tt.endSec));
  }, [tt == null ? void 0 : tt.id, tt == null ? void 0 : tt.startSec, tt == null ? void 0 : tt.endSec]), ve(() => {
    Dn && Me((M) => ts(M, Dn));
  }, [st.id, l, Dn]), ve(() => {
    we((M) => Ac(lo, M, Dn));
  }, [st.id, Is, Dn]), ve(() => {
    if (!O.markerRailOpen || (Ne == null ? void 0 : Ne.id) == null) return;
    const M = rr.current, oe = ir.rows.find((Nt) => Nt.kind === "segment" && Nt.segment.id === Ne.id);
    if (!M || !oe) return;
    const _e = oe.top + oe.height;
    let ut = M.scrollTop;
    oe.top < M.scrollTop ? ut = oe.top : _e > M.scrollTop + M.clientHeight && (ut = Math.max(0, _e - M.clientHeight)), ut !== M.scrollTop && (M.scrollTop = ut), $n({ scrollTop: ut, height: M.clientHeight });
  }, [Ne == null ? void 0 : Ne.id, ir, O.markerRailOpen]), ve(() => {
    const M = rr.current;
    if (!O.markerRailOpen || !M) return;
    const oe = () => $n({
      scrollTop: M.scrollTop,
      height: M.clientHeight
    });
    if (typeof ResizeObserver > "u") {
      oe();
      return;
    }
    const _e = new ResizeObserver(oe);
    return _e.observe(M), oe(), () => _e.disconnect();
  }, [O.markerRailOpen]);
  const { revealSegmentGroupForSelection: ii, replaceSegmentSelection: Ts, selectSegment: ai, selectSegmentCollection: Rs, selectAllVideoSegments: Es } = Uu({
    allSwimlanes: ct,
    editorRef: $t,
    performerSlots: Tt,
    seekRef: Yn,
    segmentGroups: Wt,
    segments: wt,
    selectedSegmentId: f,
    selectedSegmentIds: Y,
    selectionAnchorIdRef: L,
    selectionRangeBaseIdsRef: $,
    setCollapsedSegmentGroups: Me,
    setEditorFilters: D,
    setHideDerivedSegments: H,
    setSaveMessage: de,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: E,
    setSelectedSegmentIds: W
  }), { acceptHistory: go, recordHistoryAction: Dr, mutateSegment: Ms, runSegmentMutation: As, completeReview: Ds, createSegment: si, splitSegment: li, duplicateSegment: di, saveTiming: Os, applyShortcutTiming: Ps } = Xc({
    compatibilityMode: d,
    getRequestedSelectionId: () => ei.current,
    displayedSelectedSegment: tt,
    getSaveQueueSnapshot: ke,
    currentTime: V,
    detail: e,
    editorFilters: k,
    endInput: A,
    hideDerivedSegments: T,
    historyRef: ne,
    mediaDuration: ri,
    onConflict: N,
    onDetailChange: t,
    onReload: x,
    optimisticSegmentIdRef: Tr,
    pendingDuplicateRef: io,
    pendingFirstSegmentStartSecRef: nr,
    pendingTagEditSegmentIdRef: Cn,
    performerSlots: Tt,
    enqueueSave: De,
    pendingChanges: Se,
    retargetSaveTasks: fe,
    replaceSegmentSelection: Ts,
    savingSegmentId: xe,
    segments: wt,
    selectedSegment: Ne,
    selectedSegmentIdRef: P,
    selectedSegments: on,
    selectionAnchorIdRef: L,
    selectionRangeBaseIdsRef: $,
    setCreatingSegmentId: Ge,
    setEditorFilters: D,
    setFirstSegmentTagOpen: ot,
    setHideDerivedSegments: H,
    setHistory: R,
    setHistoryOpen: J,
    setPublishApprovedError: Z,
    setSaveMessage: de,
    acquireSaveLock: ce,
    dispatchPendingChanges: U,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: E,
    setSelectedSegmentIds: W,
    setTagEditing: Pe,
    startInput: w,
    tagEditingRef: Ue,
    timelineDuration: Ar,
    video: st
  });
  function ci(M = null) {
    var ut;
    if (!d || xe != null || !wt.some((Nt) => Xr(Nt))) return;
    const oe = ((ut = $t.current) == null ? void 0 : ut.ownerDocument) ?? document, _e = oe.activeElement === oe.body ? null : oe.activeElement;
    be.current = M != null && M.isConnected && M !== oe.body ? M : _e, Z(""), it(!0);
  }
  function ui() {
    xe == null && (it(!1), Z(""), requestAnimationFrame(() => {
      Zu(
        be.current,
        $t.current
      ), be.current = null;
    }));
  }
  async function Ls() {
    await Ds() && ui();
  }
  const { closeMergeConfirmation: js, mergeSelectedSwimlane: mi, saveSelectedReviewState: Fs } = zu({
    acceptHistory: go,
    pendingChanges: Se,
    compatibilityMode: d,
    detail: e,
    detailPanelRef: S,
    getSaveQueueSnapshot: ke,
    historyRef: ne,
    onConflict: N,
    onDetailChange: t,
    onReload: x,
    recordHistoryAction: Dr,
    revealSegmentGroupForSelection: ii,
    savingSegmentId: xe,
    selectedGroups: ni,
    selectedSegment: Ne,
    selectedSegmentIdRef: P,
    selectedSegments: on,
    selectionAnchorIdRef: L,
    selectionRangeBaseIdsRef: $,
    setMergeConfirmation: rt,
    setSaveMessage: de,
    acquireSaveLock: ce,
    dispatchPendingChanges: U,
    enqueueSave: De,
    stableSaveIdentity: he,
    setSelectedSegmentId: E,
    setSelectedSegmentIds: W,
    video: st
  }), Gs = (M) => {
    const oe = (M || []).map(pt);
    le.cancel((_e) => _e.kind === "review" && no(_e.targets, oe));
  }, Bs = le.settledCount();
  Ui(() => {
    le.markCommitted(Bs), X.current = {
      detail: e,
      segments: wt,
      onConflict: N,
      onDetailChange: t,
      onReload: x,
      tagEditing: Te,
      selectedSegmentIds: Y,
      activeSegmentId: (Ne == null ? void 0 : Ne.id) ?? null
    };
  }), ve(() => {
    le.poke();
  });
  const { toggleIncorrectExample: Ks, removeIncorrectExample: _s, captureTrainingExport: Us, deleteRejectedSegments: gi, autoAssignPerformers: zs, previewDerivedSegments: Hs, closeMaterializeDialog: qs, materializeDerivedSegments: Ws, saveTag: Vs, moveToBin: Js, emptyRecyclingBin: Ys } = Hu({
    acceptHistory: go,
    displayedSelectedSegment: tt,
    allSwimlanes: ct,
    autoAssignCandidates: Rn,
    autoAssigning: Bt,
    binEmptyingRef: ye,
    canMoveSelectionToBin: Xo,
    closeTagEditing: En,
    compatibilityMode: d,
    creatingSegmentId: gt,
    detail: e,
    editorFilters: k,
    editorRef: $t,
    exportingExamples: Nn,
    hideDerivedSegments: T,
    incorrectExamples: mn,
    lineage: mo,
    materializeButtonRef: qn,
    materializePreview: kt,
    materializeRestoreFocusRef: Wn,
    materializing: un,
    mutateSegment: Ms,
    onConflict: N,
    onDetailChange: t,
    onReload: x,
    performerSlots: Tt,
    cancelSaveTasks: ee,
    dispatchPendingChanges: U,
    enqueueSave: De,
    stableSaveIdentity: he,
    pendingChanges: Se,
    runSegmentMutation: As,
    recordHistoryAction: Dr,
    refreshMaterializationPreview: fn,
    removingExampleId: Vn,
    revealSegmentGroupForSelection: ii,
    savingSegmentId: xe,
    segmentGroups: Wt,
    segments: wt,
    selectedSegment: Ne,
    selectedSegmentIdRef: P,
    selectedSegments: on,
    selectionAnchorIdRef: L,
    selectionRangeBaseIdsRef: $,
    setAutoAssignError: Dt,
    setAutoAssignOpen: Ce,
    setAutoAssigning: ze,
    setEditorFilters: D,
    setExportingExamples: wr,
    setHideDerivedSegments: H,
    setIncorrectExamples: wn,
    setMaterializeError: Hn,
    setMaterializeLoading: St,
    setMaterializeOpen: dt,
    setMaterializePreview: bt,
    setMaterializing: nn,
    setRemovingExampleId: oo,
    setRejectedDeletionPreview: lt,
    setSaveMessage: de,
    acquireSaveLock: ce,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: E,
    setSelectedSegmentIds: W,
    swimlanes: Rt,
    video: st
  }), { restoreHistoryTarget: Qs, updateTimelineRatio: fi, handleSeparatorPointerDown: Xs, handleSeparatorPointerMove: Zs, handleSeparatorKeyDown: el, panelWidthMaximum: pi, panelSeparatorProps: tl, toggleSegmentRail: nl, toggleSegmentGroup: yi, mutateShotBoundary: rl } = qu({
    acceptHistory: go,
    compatibilityMode: d,
    currentTime: V,
    detail: e,
    editorLayout: O,
    focusRowRef: Zn,
    history: v,
    historyRef: ne,
    historySaving: je,
    horizontalLayoutSize: Ie,
    mediaStackHeight: C,
    mediaStackRef: Xn,
    commonActionsRef: gn,
    onDetailChange: t,
    onReload: x,
    railToggleRef: er,
    recordHistoryAction: Dr,
    savingSegmentId: xe,
    setCollapsedSegmentGroups: Me,
    setEditorLayout: Q,
    setHistorySaving: Re,
    setIncorrectExamples: wn,
    setSaveMessage: de,
    acquireSaveLock: ce,
    enqueueSave: De,
    getSaveQueueSnapshot: ke,
    shotBoundaries: Tn,
    timelineDuration: Ar,
    video: st,
    workspaceRef: Kt
  }), { executeShortcutById: bi, stepVideoFrame: ol } = Wu({
    allSwimlanes: ct,
    displayedSelectedSegment: tt,
    applyShortcutTiming: Ps,
    centerTimelineRef: Ir,
    compatibilityMode: d,
    createSegment: si,
    currentTime: V,
    deleteRejectedSegments: gi,
    duplicateSegment: di,
    editorLayout: O,
    editorRef: $t,
    emptyRecyclingBin: Ys,
    lineage: mo,
    mediaDuration: ri,
    mergeSelectedSwimlane: mi,
    moveToBin: Js,
    mutateShotBoundary: rl,
    openPublishApprovedDialog: ci,
    playbackControlsRef: Qn,
    playbackShortcutConfig: Cs,
    saveSelectedReviewState: Fs,
    seekRef: Yn,
    segmentGroupKeys: lo,
    selectSegment: ai,
    selectedSegment: Ne,
    selectedSegmentGroupForSegment: Dn,
    selectedSegmentGroupKey: Xe,
    selectedSegments: on,
    setCollapsedSegmentGroups: Me,
    setIncorrectExamplesOpen: Ke,
    setQuickSearchOpen: Oe,
    setSaveMessage: de,
    setSelectedSegmentGroupKey: we,
    setTagEditing: Pe,
    setTimelineZoom: B,
    shotBoundaries: Tn,
    slotButtonRef: Cr,
    splitSegment: li,
    swimlanes: Rt,
    timelineDuration: Ar,
    toggleIncorrectExample: Ks,
    toggleSegmentGroup: yi,
    updateTimelineRatio: fi,
    videoFrameRate: yn,
    visibleSegments: Qt
  });
  In.current = bi;
  const il = qe(() => br.map((M) => ({
    id: M.id,
    enabled: Kn(M, d),
    surface: "local",
    action: (oe) => {
      var _e;
      return (_e = In.current) == null ? void 0 : _e.call(In, M.id, oe);
    }
  })), [d]);
  sa(Po, il);
  const al = jo(C), sl = hn(O.markerRailWidth, pi("markerRailWidth")), ll = hn(O.detailWidth, pi("detailWidth"));
  return r(_u, {
    activeFilterCount: jt,
    allSwimlanes: ct,
    approvalFacetCounts: q,
    autoAssignCandidates: Rn,
    autoAssignError: vt,
    autoAssignOpen: Be,
    autoAssignPerformers: zs,
    autoAssigning: Bt,
    canMoveSelectionToBin: Xo,
    captureTrainingExport: Us,
    cancelQueuedReviewsForSegments: Gs,
    removeIncorrectExample: _s,
    rejectedDeletionPreview: xt,
    centerTimelineRef: Ir,
    closeEditorFilters: so,
    closeFirstSegmentTagDialog: ao,
    closeMaterializeDialog: qs,
    closeMergeConfirmation: js,
    closePublishApprovedDialog: ui,
    closeTagEditing: En,
    collapsedSegmentGroups: Ae,
    commonActionsRef: gn,
    compatibilityMode: d,
    configuringTag: Sr,
    createSegment: si,
    currentTime: V,
    deleteRejectedSegments: gi,
    detail: e,
    detailPanelRef: S,
    detailWidth: ll,
    duplicateSegment: di,
    editorFilters: k,
    editorLayout: O,
    editorRef: $t,
    exportingExamples: Nn,
    filtersButtonRef: tr,
    filtersOpen: G,
    firstSegmentTagOpen: ft,
    focusRowRef: Zn,
    handleSeparatorKeyDown: el,
    handleSeparatorPointerDown: Xs,
    handleSeparatorPointerMove: Zs,
    hideDerivedSegments: T,
    history: v,
    historyOpen: se,
    historySaving: je,
    hasNextUnreviewed: Ns,
    hasPreviousUnreviewed: ws,
    horizontalLayoutSize: Ie,
    importNativeSegments: nt,
    incorrectExamples: mn,
    incorrectExamplesOpen: et,
    removingExampleId: Vn,
    lineage: mo,
    markerRailWidth: sl,
    materializeButtonRef: qn,
    materializeCancelButtonRef: kr,
    materializeDerivedSegments: Ws,
    materializeError: zn,
    materializeLoading: qt,
    materializeOpen: $e,
    materializePreview: kt,
    materializing: un,
    mediaStackRef: Xn,
    mergeCancelButtonRef: ht,
    mergeConfirmation: Le,
    mergeSaving: Kc(ie, "merge"),
    mergeSelectedSwimlane: mi,
    nativeImportState: Ee,
    onNavigate: u,
    onDetailChange: t,
    openPublishApprovedDialog: ci,
    onReload: x,
    onSlotsChanged: a,
    panelSeparatorProps: tl,
    pendingInitialSeekRef: Nr,
    performerSlots: Tt,
    performerSlotsAvailable: Er,
    playbackControlsRef: Qn,
    previewDerivedSegments: Hs,
    provenance: $s,
    provenanceSources: Je,
    publishApprovedCancelButtonRef: me,
    publishApprovedDrafts: Ls,
    publishApprovedError: z,
    publishApprovedOpen: Ze,
    quickSearchOpen: Ve,
    railScrollRef: rr,
    railToggleRef: er,
    recordHistoryAction: Dr,
    restoreHistoryTarget: Qs,
    runEditorAction: bi,
    stepVideoFrame: ol,
    saveMessage: pe,
    setSaveMessage: de,
    saveTag: Vs,
    saveTiming: Os,
    savingSegmentId: xe,
    selectionBusy: bs,
    editorHeldByOtherWork: hs,
    segmentCreationPending: vs,
    acquireSaveLock: ce,
    seekRef: Yn,
    segmentGroups: Wt,
    segmentRailLayout: ir,
    segments: rn,
    selectAllVideoSegments: Es,
    selectSegment: ai,
    selectSegmentCollection: Rs,
    selectedGroups: ni,
    selectedPerformerSlots: ti,
    selectedSegment: tt,
    selectedSegmentGroupKey: Xe,
    selectedSegmentIds: Y,
    selectedSegments: on,
    selectedSlotStatus: xs,
    setAutoAssignError: Dt,
    setAutoAssignOpen: Ce,
    setConfiguringTag: xr,
    setCurrentTime: j,
    setEditorFilters: D,
    setEditorLayout: Q,
    setFiltersOpen: _,
    setHideDerivedSegments: H,
    setHistoryOpen: J,
    setIncorrectExamplesOpen: Ke,
    setQuickSearchOpen: Oe,
    setRejectedDeletionPreview: lt,
    setRailViewport: $n,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: E,
    setShortcutsOpen: We,
    setTimelineZoom: B,
    shotBoundaries: Tn,
    shortcutsOpen: He,
    slotButtonRef: Cr,
    splitLayout: s,
    splitSegment: li,
    tagEditing: Te,
    creatingSegmentId: gt,
    tagSearchRef: $r,
    timelineDuration: Ar,
    timelineRatioBounds: al,
    timelineZoom: b,
    toggleSegmentGroup: yi,
    toggleSegmentRail: nl,
    updateTimelineRatio: fi,
    video: st,
    videoPerformers: pn,
    visibleCounts: Mn,
    visibleSegmentRailRows: ks,
    visibleSegments: Qt,
    wideLayout: Jn,
    workspaceRef: Kt
  });
}
function tm(e = [], t = []) {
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
function nm(e = [], t = "", n = "all") {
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
function It(e, t) {
  return String(e || "").localeCompare(String(t || ""), void 0, {
    numeric: !0,
    sensitivity: "base"
  });
}
function rm(e = [], t = []) {
  var h;
  const n = /* @__PURE__ */ new Map();
  [...t].sort((g, y) => (g.sortOrder ?? 0) - (y.sortOrder ?? 0) || Number(g.id) - Number(y.id)).forEach((g, y) => {
    [...g.tags || []].sort((x, N) => (x.sortOrder ?? 0) - (N.sortOrder ?? 0) || Number(x.tagId) - Number(N.tagId)).forEach((x, N) => n.set(Number(x.tagId), {
      key: `group:${g.id}`,
      id: g.id,
      name: g.name,
      sortOrder: g.sortOrder ?? y,
      tagSortOrder: x.sortOrder ?? N
    }));
  });
  const o = /* @__PURE__ */ new Map();
  function i(g, y) {
    const x = Number(g);
    if (!o.has(x)) {
      const N = n.get(x);
      o.set(x, {
        tagId: x,
        name: y || `Tag ${x}`,
        incomingRuleCount: 0,
        outgoingRuleCount: 0,
        segmentGroupKey: (N == null ? void 0 : N.key) || "ungrouped",
        segmentGroupId: (N == null ? void 0 : N.id) ?? null,
        segmentGroupName: (N == null ? void 0 : N.name) || "Ungrouped",
        segmentGroupSortOrder: (N == null ? void 0 : N.sortOrder) ?? Number.MAX_SAFE_INTEGER,
        segmentGroupTagSortOrder: (N == null ? void 0 : N.tagSortOrder) ?? Number.MAX_SAFE_INTEGER
      });
    }
    return o.get(x);
  }
  const a = /* @__PURE__ */ new Map();
  e.forEach((g) => {
    const y = i(g.sourceTagId, g.sourceTagName), x = i(g.derivedTagId, g.derivedTagName);
    y.outgoingRuleCount++, x.incomingRuleCount++;
    const N = `${y.tagId}:${x.tagId}`;
    a.has(N) || a.set(N, {
      id: N,
      sourceTagId: y.tagId,
      derivedTagId: x.tagId,
      rules: [],
      edgeCount: 0
    });
    const f = a.get(N);
    f.rules.push(g), f.edgeCount += Number(g.edgeCount) || 0;
  });
  const s = [...o.values()], l = [...a.values()], d = new Map(s.map((g) => [g.tagId, /* @__PURE__ */ new Set()]));
  l.forEach((g) => {
    var y, x;
    (y = d.get(g.sourceTagId)) == null || y.add(g.derivedTagId), (x = d.get(g.derivedTagId)) == null || x.add(g.sourceTagId);
  });
  const c = /* @__PURE__ */ new Set(), u = [];
  for (const g of s) {
    if (c.has(g.tagId)) continue;
    const y = [g.tagId], x = [];
    for (c.add(g.tagId); y.length > 0; ) {
      const L = y.shift();
      x.push(L);
      for (const $ of d.get(L) || [])
        c.has($) || (c.add($), y.push($));
    }
    const N = new Set(x), f = x.map((L) => o.get(L)), E = l.filter((L) => N.has(L.sourceTagId) && N.has(L.derivedTagId)), Y = E.flatMap((L) => L.rules), W = f.filter((L) => L.outgoingRuleCount === 0).sort((L, $) => It(L.name, $.name)), P = W.length > 0 ? W : [...f].sort((L, $) => It(L.name, $.name));
    u.push({
      id: [...x].sort((L, $) => L - $).join(":"),
      label: P.length > 1 ? `${P[0].name} + ${P.length - 1}` : ((h = P[0]) == null ? void 0 : h.name) || "Derivation component",
      nodes: f,
      connections: E,
      rules: Y,
      segmentGroupKeys: [...new Set(f.map((L) => L.segmentGroupKey))],
      materializedEdgeCount: Y.reduce(
        (L, $) => L + (Number($.edgeCount) || 0),
        0
      )
    });
  }
  u.sort((g, y) => y.rules.length - g.rules.length || It(g.label, y.label));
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
    g.nodes.forEach((y) => {
      var x;
      return (x = m.get(y.segmentGroupKey)) == null ? void 0 : x.componentIds.add(g.id);
    }), g.rules.forEach((y) => {
      var x, N;
      (x = m.get(o.get(Number(y.sourceTagId)).segmentGroupKey)) == null || x.ruleIds.add(y.id), (N = m.get(o.get(Number(y.derivedTagId)).segmentGroupKey)) == null || N.ruleIds.add(y.id);
    });
  });
  const p = [...m.values()].sort((g, y) => g.sortOrder - y.sortOrder || It(g.name, y.name)).map((g) => ({
    ...g,
    ruleCount: g.ruleIds.size,
    componentCount: g.componentIds.size
  }));
  return {
    nodes: s,
    connections: l,
    components: u,
    segmentGroups: p
  };
}
function om(e, {
  minimumWidth: t = 720,
  minimumHeight: n = 420
} = {}) {
  if (!e || e.nodes.length === 0)
    return { width: 720, height: 420, nodes: [], connections: [], groups: [] };
  const u = new Map(e.nodes.map((S) => [S.tagId, /* @__PURE__ */ new Set()])), m = new Map(e.nodes.map((S) => [S.tagId, /* @__PURE__ */ new Set()]));
  e.connections.forEach((S) => {
    var k, D;
    (k = u.get(S.sourceTagId)) == null || k.add(S.derivedTagId), (D = m.get(S.derivedTagId)) == null || D.add(S.sourceTagId);
  });
  const p = new Map(e.nodes.map((S) => {
    var k;
    return [
      S.tagId,
      ((k = m.get(S.tagId)) == null ? void 0 : k.size) || 0
    ];
  })), h = new Map(e.nodes.map((S) => [S.tagId, 0])), g = e.nodes.filter((S) => p.get(S.tagId) === 0).sort((S, k) => It(S.name, k.name)).map((S) => S.tagId), y = /* @__PURE__ */ new Set();
  for (; g.length > 0; ) {
    const S = g.shift();
    if (!y.has(S)) {
      y.add(S);
      for (const k of u.get(S) || [])
        h.set(k, Math.max(h.get(k) || 0, (h.get(S) || 0) + 1)), p.set(k, p.get(k) - 1), p.get(k) === 0 && g.push(k);
    }
  }
  y.size !== e.nodes.length && e.nodes.filter((S) => !y.has(S.tagId)).sort((S, k) => It(S.name, k.name)).forEach((S) => h.set(S.tagId, 0));
  const x = Math.max(0, ...h.values()), N = Math.max(
    t,
    240 + x * 296
  ), f = /* @__PURE__ */ new Map();
  e.nodes.forEach((S) => {
    f.has(S.segmentGroupKey) || f.set(S.segmentGroupKey, {
      key: S.segmentGroupKey,
      id: S.segmentGroupId,
      name: S.segmentGroupName,
      sortOrder: S.segmentGroupSortOrder,
      nodes: []
    }), f.get(S.segmentGroupKey).nodes.push(S);
  });
  const E = [...f.values()].sort((S, k) => S.sortOrder - k.sortOrder || It(S.name, k.name));
  let Y = 28;
  const W = [], P = E.map((S) => {
    const k = /* @__PURE__ */ new Map();
    S.nodes.forEach((H) => {
      const V = h.get(H.tagId) || 0;
      k.has(V) || k.set(V, []), k.get(V).push(H);
    });
    for (const H of k.values())
      H.sort((V, j) => V.segmentGroupTagSortOrder - j.segmentGroupTagSortOrder || It(V.name, j.name));
    const D = Math.max(1, ...[...k.values()].map((H) => H.length)), G = D * 58 + (D - 1) * 18, _ = 70 + G, T = {
      ...S,
      x: 12,
      y: Y,
      width: N - 24,
      height: _
    };
    for (const [H, V] of k.entries()) {
      const j = V.length * 58 + Math.max(0, V.length - 1) * 18, X = (G - j) / 2;
      V.forEach((le, ie) => W.push({
        ...le,
        rank: H,
        x: 28 + H * 296,
        y: Y + 34 + 18 + X + ie * 76,
        width: 184,
        height: 58
      }));
    }
    return Y += _ + 16, T;
  }), L = new Map(W.map((S) => [S.tagId, S])), $ = e.connections.map((S) => {
    const k = L.get(S.sourceTagId), D = L.get(S.derivedTagId), G = k.x + k.width, _ = k.y + k.height / 2, T = D.x, H = D.y + D.height / 2, V = Math.max(48, (T - G) * 0.48);
    return {
      ...S,
      path: `M ${G} ${_} C ${G + V} ${_}, ${T - V} ${H}, ${T} ${H}`
    };
  });
  return {
    width: N,
    height: Math.max(n, Y - 16 + 28),
    nodes: W,
    connections: $,
    groups: P
  };
}
function im(e) {
  if (!e || e.length === 0)
    return { width: 720, height: 420, nodes: [], connections: [], groups: [] };
  let o = 20, i = 0;
  const a = [], s = [], l = [];
  return e.forEach((d) => {
    const c = om(d, {
      minimumWidth: 0,
      minimumHeight: 0
    }), u = 20, m = o, p = c.nodes.map((g) => ({
      ...g,
      x: g.x + u,
      y: g.y + m
    })), h = new Map(p.map((g) => [g.tagId, g]));
    a.push(...p), l.push(...c.groups.map((g) => ({
      ...g,
      componentId: d.id,
      x: g.x + u,
      y: g.y + m
    }))), s.push(...c.connections.map((g) => {
      const y = h.get(g.sourceTagId), x = h.get(g.derivedTagId), N = y.x + y.width, f = y.y + y.height / 2, E = x.x, Y = x.y + x.height / 2, W = Math.max(48, (E - N) * 0.48);
      return {
        ...g,
        componentId: d.id,
        path: `M ${N} ${f} C ${N + W} ${f}, ${E - W} ${Y}, ${E} ${Y}`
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
function na(e, t = []) {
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
function am(e, t, n) {
  return (e == null ? void 0 : e.type) === "rule" ? t.find((o) => o.id === e.id) || null : e == null && !n && t[0] || null;
}
function ys(e) {
  const t = e == null ? void 0 : e.saved;
  return t != null && Number(e.sourceTagId) === Number(t.sourceTagId) && Number(e.derivedTagId) === Number(t.derivedTagId);
}
function sm(e, t, n, o = "") {
  const i = {
    ...e,
    [`${t}TagId`]: n == null ? null : Number(n),
    [`${t}TagName`]: o || "",
    slotMappings: []
  };
  return ys(i) ? { ...i, slotMappings: i.saved.slotMappings } : i;
}
function Qr(e) {
  return !!(e != null && e.sourceSlotMissing || e != null && e.derivedSlotMissing);
}
function lm(e = []) {
  return e.filter((t) => (t.slotMappings || []).some(Qr)).sort((t, n) => It(
    `${t.sourceTagName} ${t.derivedTagName}`,
    `${n.sourceTagName} ${n.derivedTagName}`
  ));
}
function dm(e) {
  const { arrowMarkerId: t, busy: n, buttonClass: o, configuringTag: i, deleteRule: a, derivedSlots: s, derivedSlotsLoading: l, draft: d, draftIssue: c, editRule: u, editorRef: m, emptyDraft: p, graph: h, layout: g, listSort: y, materializationOffer: x, materializeOutgoingRules: N, materializeRule: f, message: E, normalizedQuery: Y, query: W, refreshConfiguredTag: P, removeMissingSlotMappings: L, revealEditor: $, rules: S, rulesWithMissingSlots: k, save: D, segmentGroupKey: G, selectedNode: _, selectedRule: T, selection: H, setConfiguringTag: V, setDraft: j, setListSort: X, setMaterializationOffer: le, setQuery: ie, setSegmentGroupKey: xe, setSelection: ce, setView: De, sortedVisibleRules: he, sourceSlots: ae, sourceSlotsLoading: ee, updateMapping: fe, updateTag: ke, view: Se, visibleComponents: U, visibleRules: pe } = e;
  function de(O) {
    const Q = h.nodes.find((ue) => ue.tagId === Number(O.sourceTagId)), C = h.nodes.find((ue) => ue.tagId === Number(O.derivedTagId));
    return (Q == null ? void 0 : Q.segmentGroupKey) === (C == null ? void 0 : C.segmentGroupKey) ? Q.segmentGroupKey : "cross-group";
  }
  function w() {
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
          onClick: () => j(null),
          className: "rounded-md px-2 py-1 text-secondary hover:bg-muted/40 hover:text-foreground",
          "aria-label": "Close rule editor"
        }, "×")
      ]),
      r("div", { key: "tags", className: "space-y-3" }, [
        r("div", { key: "source", className: "space-y-2" }, [
          r("label", { key: "field", className: "space-y-1 text-xs text-secondary" }, [
            r("span", { key: "label" }, "Source tag (specific)"),
            r(gr, {
              key: "selector",
              entityType: "tag",
              value: d.sourceTagId,
              selectedDisplay: "input",
              selectedLabel: d.sourceTagName || void 0,
              onChange: (O, Q) => ke("source", O, Q == null ? void 0 : Q.label),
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
              onClick: (O) => V({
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
            r(gr, {
              key: "selector",
              entityType: "tag",
              value: d.derivedTagId,
              selectedDisplay: "input",
              selectedLabel: d.derivedTagName || void 0,
              onChange: (O, Q) => ke("derived", O, Q == null ? void 0 : Q.label),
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
              onClick: (O) => V({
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
            disabled: n || d.slotMappings.some((O) => !O.sourceSlotDefinitionId || !O.derivedSlotDefinitionId) || jr(ae, d.slotMappings, -1, "sourceSlotDefinitionId").length === 0 || jr(s, d.slotMappings, -1, "derivedSlotDefinitionId").length === 0,
            onClick: () => j((O) => ({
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
          ...d.slotMappings.map((O, Q) => r("div", { key: Q, className: "flex items-center gap-2" }, [
            r("select", {
              key: "source",
              value: O.sourceSlotDefinitionId,
              disabled: n,
              onChange: (C) => fe(Q, "sourceSlotDefinitionId", C.target.value),
              className: "min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-sm",
              "aria-label": `Source slot mapping ${Q + 1}`
            }, [r("option", { key: "none", value: "" }, "Source slot…"), ...jr(ae, d.slotMappings, Q, "sourceSlotDefinitionId").map((C) => r("option", { key: C.id, value: C.id }, Lt(C)))]),
            r("span", { key: "arrow", className: "self-center text-secondary" }, "→"),
            r("select", {
              key: "derived",
              value: O.derivedSlotDefinitionId,
              disabled: n,
              onChange: (C) => fe(Q, "derivedSlotDefinitionId", C.target.value),
              className: "min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-sm",
              "aria-label": `Derived slot mapping ${Q + 1}`
            }, [r("option", { key: "none", value: "" }, "Derived slot…"), ...jr(s, d.slotMappings, Q, "derivedSlotDefinitionId").map((C) => r("option", { key: C.id, value: C.id }, Lt(C)))]),
            r("button", {
              key: "remove",
              type: "button",
              disabled: n,
              onClick: () => j((C) => ({
                ...C,
                slotMappings: C.slotMappings.filter((ue, Ie) => Ie !== Q)
              })),
              className: `${o} shrink-0 text-red-300`,
              "aria-label": `Remove performer slot mapping ${Q + 1}`,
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
          onClick: D,
          className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        }, "Save rule"),
        r("button", { key: "cancel", type: "button", disabled: n, onClick: () => j(null), className: o }, "Cancel")
      ])
    ]);
  }
  function F(O, Q, C) {
    const ue = C ? "Deleted slot" : Q || "Unnamed slot";
    return r("span", { key: O, className: `truncate ${C ? "italic text-amber-300" : "text-foreground"}`, title: ue }, ue);
  }
  function A() {
    if (k.length === 0) return null;
    const O = k.length;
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
          onClick: L,
          className: o
        }, "Remove missing mappings")
      ]),
      r(
        "ul",
        { key: "rules", className: "flex flex-wrap gap-2", "aria-label": "Rules with deleted performer slots" },
        k.map((Q) => r("li", { key: Q.id }, r("button", {
          type: "button",
          disabled: d != null,
          onClick: () => {
            ie(""), xe("all"), De("list"), ce({ type: "rule", id: Q.id });
          },
          className: "rounded-full border border-amber-500/40 px-2.5 py-0.5 text-xs text-foreground hover:bg-amber-500/15 disabled:opacity-50"
        }, [
          `${Q.sourceTagName} → ${Q.derivedTagName}`,
          r(
            "span",
            { key: "count", className: "ml-1.5 text-secondary" },
            `· ${Q.slotMappings.filter(Qr).length} missing`
          )
        ])))
      )
    ]);
  }
  function I() {
    if (_) {
      const C = pe.filter((te) => Number(te.derivedTagId) === _.tagId), ue = pe.filter((te) => Number(te.sourceTagId) === _.tagId), Ie = (te, v, R) => r("div", {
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
          R ? r("button", {
            key: "materialize",
            type: "button",
            disabled: n || d != null,
            onClick: () => f(te),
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
          r("div", { key: "group", className: "text-xs font-medium text-accent" }, _.segmentGroupName),
          r("h3", { key: "name", className: "mt-1 text-lg font-semibold text-foreground" }, _.name),
          r(
            "p",
            { key: "counts", className: "mt-1 text-xs text-secondary" },
            `${_.incomingRuleCount} incoming · ${_.outgoingRuleCount} outgoing`
          )
        ]),
        r("button", {
          key: "configure-tag",
          type: "button",
          disabled: n || d != null,
          onClick: (te) => V({
            tagId: _.tagId,
            tagName: _.name,
            trigger: te.currentTarget
          }),
          className: "w-full rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:border-accent/60 hover:bg-muted/40 disabled:opacity-50"
        }, "Configure tag"),
        ue.length ? r("button", {
          key: "materialize-outgoing",
          type: "button",
          disabled: n || d != null,
          onClick: () => N(_, ue),
          className: "w-full rounded-md border border-accent bg-accent/15 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
        }, `Materialize outgoing (${ue.length})`) : null,
        ue.length ? r("div", { key: "outgoing", className: "space-y-2" }, [
          r("h4", { key: "title", className: "text-xs font-semibold uppercase tracking-wide text-secondary" }, "Outgoing rules"),
          ...ue.map((te) => Ie(te, "Derives", !0))
        ]) : null,
        C.length ? r("details", {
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
              C.length
            )
          ]),
          r(
            "div",
            { key: "rules", className: "space-y-2 border-t border-border p-2" },
            C.map((te) => Ie(te, "Derived by", !1))
          )
        ]) : null
      ]);
    }
    if (!T)
      return r(
        "div",
        { key: "empty-details", className: "p-5 text-sm text-secondary" },
        "Select a tag or relationship to inspect it."
      );
    const O = h.nodes.find((C) => C.tagId === Number(T.sourceTagId)), Q = h.nodes.find((C) => C.tagId === Number(T.derivedTagId));
    return r("div", { key: "rule-details", className: "space-y-4 p-4" }, [
      r("div", { key: "identity" }, [
        r("div", { key: "groups", className: "flex flex-wrap items-center gap-1 text-xs text-accent" }, [
          r("span", { key: "source" }, (O == null ? void 0 : O.segmentGroupName) || "Ungrouped"),
          (O == null ? void 0 : O.segmentGroupKey) !== (Q == null ? void 0 : Q.segmentGroupKey) ? r("span", { key: "derived" }, `→ ${(Q == null ? void 0 : Q.segmentGroupName) || "Ungrouped"}`) : null
        ]),
        r(
          "h3",
          { key: "name", className: "mt-1 text-lg font-semibold leading-snug text-foreground" },
          `${T.sourceTagName} → ${T.derivedTagName}`
        ),
        r(
          "p",
          { key: "edges", className: "mt-2 text-sm text-secondary" },
          `${T.edgeCount} materialized lineage edge${T.edgeCount === 1 ? "" : "s"}`
        )
      ]),
      (x == null ? void 0 : x.ruleId) === T.id ? r("div", { key: "offer", className: "space-y-2 rounded-md border border-accent/40 bg-accent/10 p-3" }, [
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
            onClick: () => f(T, x),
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
        T.slotMappings.length === 0 ? r("p", { key: "empty", className: "text-xs text-secondary" }, "No performer slots are copied.") : T.slotMappings.map((C, ue) => r("div", {
          key: `${C.sourceSlotDefinitionId}:${C.derivedSlotDefinitionId}`,
          className: "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-md border border-border bg-card p-2 text-xs"
        }, [
          F("source", C.sourceSlotLabel, C.sourceSlotMissing),
          r("span", { key: "arrow", className: "text-secondary" }, "→"),
          F("derived", C.derivedSlotLabel, C.derivedSlotMissing)
        ]))
      ]),
      r("dl", { key: "metadata", className: "grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t border-border pt-3 text-xs" }, [
        r("dt", { key: "created-label", className: "text-secondary" }, "Created"),
        r(
          "dd",
          { key: "created", className: "text-right text-foreground" },
          T.createdAt ? new Date(T.createdAt).toLocaleDateString() : "Unknown"
        ),
        r("dt", { key: "updated-label", className: "text-secondary" }, "Updated"),
        r(
          "dd",
          { key: "updated", className: "text-right text-foreground" },
          T.updatedAt ? new Date(T.updatedAt).toLocaleDateString() : "Unknown"
        )
      ]),
      r("div", { key: "actions", className: "flex flex-wrap gap-2" }, [
        r("button", {
          key: "materialize",
          type: "button",
          disabled: n || d != null,
          onClick: () => f(T),
          className: o
        }, "Materialize pending"),
        r("button", {
          key: "edit",
          type: "button",
          disabled: n || d != null,
          onClick: () => u(T),
          className: "rounded-md border border-accent bg-accent/15 px-3 py-1.5 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
        }, "Edit rule"),
        r("button", {
          key: "delete",
          type: "button",
          disabled: n,
          onClick: () => a(T),
          className: `${o} text-red-300`
        }, "Delete")
      ])
    ]);
  }
  function b() {
    if (U.length === 0)
      return r("p", {
        className: "grid min-h-[26rem] place-items-center p-8 text-center text-sm text-secondary",
        role: "status"
      }, Y ? "No derivation relationships match your search." : "No derivation rules.");
    const O = _ == null ? void 0 : _.tagId, Q = /* @__PURE__ */ new Set();
    return _ && (Q.add(_.tagId), g.connections.forEach((C) => {
      (C.sourceTagId === _.tagId || C.derivedTagId === _.tagId) && (Q.add(C.sourceTagId), Q.add(C.derivedTagId));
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
        ...g.groups.map((C) => r("div", {
          key: `group:${C.componentId}:${C.key}`,
          className: `absolute rounded-xl border ${G === C.key ? "border-accent/60 bg-accent/5" : "border-border bg-surface/75"}`,
          style: {
            left: `${C.x}px`,
            top: `${C.y}px`,
            width: `${C.width}px`,
            height: `${C.height}px`
          }
        }, r("div", {
          className: "absolute left-3 top-2 max-w-[16rem] truncate text-[11px] font-semibold uppercase tracking-wide text-secondary",
          title: C.name
        }, C.name))),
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
          ...g.connections.map((C) => {
            const ue = O === C.sourceTagId || O === C.derivedTagId, Ie = _ != null, te = ue ? "var(--color-accent)" : "var(--color-secondary)";
            return r("path", {
              key: `${C.id}:visible`,
              d: C.path,
              fill: "none",
              stroke: te,
              strokeWidth: ue ? 2.5 : 1.5,
              opacity: Ie && !ue ? 0.2 : 0.7,
              markerEnd: `url(#${t})`
            });
          })
        ]),
        ...g.nodes.map((C) => {
          const ue = !Y || C.name.toLocaleLowerCase().includes(Y), Ie = _ != null, te = Q.has(C.tagId), v = (_ == null ? void 0 : _.tagId) === C.tagId;
          return r("button", {
            key: `node:${C.tagId}`,
            type: "button",
            onClick: () => ce({ type: "node", id: C.tagId }),
            className: `absolute z-20 overflow-hidden rounded-lg border px-3 py-2 text-left shadow-sm transition ${v ? "border-accent bg-accent/15 ring-2 ring-accent/25" : te ? "border-accent/70 bg-card" : "border-border bg-card hover:border-accent/60 hover:bg-muted/30"}`,
            style: {
              left: `${C.x}px`,
              top: `${C.y}px`,
              width: `${C.width}px`,
              height: `${C.height}px`,
              opacity: !ue || Ie && !te ? 0.62 : 1
            },
            title: `${C.name} — ${C.segmentGroupName}`,
            "aria-label": `${C.name}, ${C.incomingRuleCount} incoming and ${C.outgoingRuleCount} outgoing derivation rules`
          }, [
            r("span", { key: "name", className: "block truncate text-sm font-medium text-foreground" }, C.name),
            r("span", { key: "counts", className: "mt-1 flex items-center gap-2 text-[11px] text-secondary" }, [
              r("span", { key: "in" }, `${C.incomingRuleCount} in`),
              r("span", { key: "arrow", "aria-hidden": "true" }, "→"),
              r("span", { key: "out" }, `${C.outgoingRuleCount} out`)
            ])
          ]);
        }),
        ...g.connections.filter((C) => C.rules.length > 1).map((C) => {
          const ue = g.nodes.find((te) => te.tagId === C.sourceTagId), Ie = g.nodes.find((te) => te.tagId === C.derivedTagId);
          return r("div", {
            key: `bundle:${C.id}`,
            className: "pointer-events-none absolute z-20 rounded-full border border-amber-500/40 bg-surface px-2 py-0.5 text-[10px] font-medium text-amber-200 shadow",
            style: {
              left: `${(ue.x + ue.width + Ie.x) / 2 - 24}px`,
              top: `${(ue.y + ue.height / 2 + Ie.y + Ie.height / 2) / 2 - 10}px`
            },
            "aria-label": `${C.rules.length} rules connect ${C.rules[0].sourceTagName} to ${C.rules[0].derivedTagName}`
          }, `${C.rules.length} rules`);
        })
      ])
    ]);
  }
  function B() {
    if (U.length === 0)
      return r(
        "p",
        { className: "p-8 text-center text-sm text-secondary", role: "status" },
        Y ? "No derivation relationships match your search." : "No derivation rules."
      );
    const O = /* @__PURE__ */ new Map();
    he.forEach((C) => {
      const ue = de(C);
      O.has(ue) || O.set(ue, []), O.get(ue).push(C);
    });
    const Q = [
      ...h.segmentGroups.map((C) => C.key),
      "cross-group"
    ].filter((C) => O.has(C));
    return r("div", { className: "overflow-auto", style: { maxHeight: "42rem" } }, Q.map((C) => {
      const ue = h.segmentGroups.find((v) => v.key === C), Ie = C === "cross-group" ? "Cross-group relationships" : (ue == null ? void 0 : ue.name) || "Ungrouped", te = O.get(C);
      return r("section", { key: C, "aria-label": Ie }, [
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
            className: `grid w-full gap-3 border-b border-border px-3 py-3 text-left text-sm hover:bg-muted/30 ${(T == null ? void 0 : T.id) === v.id ? "bg-accent/10" : ""}`,
            style: { gridTemplateColumns: "minmax(15rem, 1fr) 7rem 7rem" }
          }, [
            r(
              "span",
              { key: "relationship", role: "cell", className: "min-w-0 truncate font-medium text-foreground", title: `${v.sourceTagName} → ${v.derivedTagName}` },
              `${v.sourceTagName} → ${v.derivedTagName}`
            ),
            r("span", { key: "mappings", role: "cell", className: "text-secondary" }, [
              String(v.slotMappings.length),
              v.slotMappings.some(Qr) ? r("span", { key: "missing", className: "ml-1.5 text-amber-300", title: "Maps a deleted performer slot" }, "⚠") : null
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
          `${S.length} rules · ${h.nodes.length} tags`
        )
      ]),
      r("button", {
        key: "add",
        type: "button",
        disabled: n || d != null,
        onClick: () => {
          j(p()), ce(null), $();
        },
        className: "rounded-md border border-accent bg-accent/15 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
      }, "Add rule")
    ]),
    A(),
    r("div", { key: "toolbar", className: "flex flex-wrap items-end gap-3 border-b border-border bg-card/40 p-3" }, [
      r("label", { key: "search", className: "min-w-[13rem] flex-1 space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Search"),
        r("input", {
          key: "input",
          type: "search",
          value: W,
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
          value: G,
          disabled: d != null,
          onChange: (O) => {
            xe(O.target.value), ce(null), j(null);
          },
          "aria-label": "Segment group",
          className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground disabled:opacity-50"
        }, [
          r("option", { key: "all", value: "all" }, "All Segment groups"),
          ...h.segmentGroups.map((O) => r("option", { key: O.key, value: O.key }, O.name))
        ])
      ]),
      Se === "list" ? r("label", { key: "sort", className: "min-w-[10rem] space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Sort"),
        r("select", {
          key: "select",
          value: y,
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
        ].map(([O, Q]) => r("button", {
          key: O,
          type: "button",
          onClick: () => {
            De(O), O === "graph" && (H == null ? void 0 : H.type) === "rule" && ce(null);
          },
          "aria-pressed": Se === O,
          className: `rounded px-3 py-1.5 text-sm font-medium ${Se === O ? "bg-accent/20 text-foreground" : "text-secondary hover:text-foreground"}`
        }, Q))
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
        Se === "graph" ? b() : B()
      ),
      r("aside", {
        key: "details",
        className: "min-w-0 overflow-auto bg-surface",
        style: { maxHeight: "42rem" },
        "aria-label": "Rule details"
      }, [
        r("div", { key: "heading", className: "border-b border-border px-4 py-3 text-sm font-semibold text-foreground" }, "Rule details"),
        d ? w() : I()
      ])
    ])),
    r("div", { key: "footer", className: "flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3" }, [
      E ? r("p", { key: "message", role: "status", className: "text-sm text-secondary" }, E) : null
    ]),
    i ? r(Yo, {
      key: `derivation-configure-tag:${i.tagId}`,
      tagId: i.tagId,
      tagName: i.tagName,
      onSaved: () => P(i),
      onClose: () => {
        const O = i.trigger;
        V(null), requestAnimationFrame(() => {
          O != null && O.isConnected && O.focus();
        });
      }
    }) : null
  ]);
}
function cm({ segmentGroups: e = [], onSegmentGroupsChanged: t }) {
  const n = () => ({
    ruleId: null,
    sourceTagId: null,
    sourceTagName: "",
    derivedTagId: null,
    derivedTagName: "",
    slotMappings: []
  }), [o, i] = K([]), [a, s] = K(null), [l, d] = K([]), [c, u] = K([]), [m, p] = K(!1), [h, g] = K(!1), [y, x] = K(!1), [N, f] = K(""), [E, Y] = K(""), [W, P] = K("graph"), [L, $] = K("all"), [S, k] = K(null), [D, G] = K("relationship"), [_, T] = K(null), [H, V] = K(null), j = ge(null), X = ge(null), le = Ka().replace(/:/g, "");
  function ie() {
    requestAnimationFrame(() => {
      var v;
      return (v = j.current) == null ? void 0 : v.scrollIntoView({ block: "nearest" });
    });
  }
  async function xe(v) {
    const R = await re("/derivation-rules", v ? { signal: v } : void 0);
    i(R || []);
  }
  ve(() => {
    const v = new AbortController();
    return xe(v.signal).catch((R) => {
      R.name !== "AbortError" && f(R.message || "Unable to load derived segment rules.");
    }), () => v.abort();
  }, []), ve(() => {
    const v = new AbortController();
    return a != null && a.sourceTagId ? (p(!0), re(`/slot-definitions/${a.sourceTagId}`, { signal: v.signal }).then((R) => d(R.definitions || [])).catch((R) => {
      R.name !== "AbortError" && d([]);
    }).finally(() => {
      v.signal.aborted || p(!1);
    })) : (d([]), p(!1)), a != null && a.derivedTagId ? (g(!0), re(`/slot-definitions/${a.derivedTagId}`, { signal: v.signal }).then((R) => u(R.definitions || [])).catch((R) => {
      R.name !== "AbortError" && u([]);
    }).finally(() => {
      v.signal.aborted || g(!1);
    })) : (u([]), g(!1)), () => v.abort();
  }, [a == null ? void 0 : a.sourceTagId, a == null ? void 0 : a.derivedTagId]), ve(() => {
    if (!(a != null && a.sourceTagId) || !(a != null && a.derivedTagId) || ys(a) || m || h)
      return;
    const v = `${a.sourceTagId}:${a.derivedTagId}`;
    X.current !== v && (X.current = v, s((R) => !R || Number(R.sourceTagId) !== Number(a.sourceTagId) || Number(R.derivedTagId) !== Number(a.derivedTagId) ? R : vc(R, l, c)));
  }, [
    a == null ? void 0 : a.saved,
    a == null ? void 0 : a.sourceTagId,
    a == null ? void 0 : a.derivedTagId,
    l,
    c,
    m,
    h
  ]);
  function ce(v, R = !1) {
    R || k({ type: "rule", id: v.id }), X.current = null, d([]), u([]), p(!0), g(!0);
    const ne = v.slotMappings.filter((se) => !Qr(se)).map((se) => ({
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
    }), f(""), ie();
  }
  function De(v, R, ne = "") {
    X.current = null, v === "source" ? (d([]), p(R != null)) : (u([]), g(R != null)), s((se) => sm(se, v, R, ne));
  }
  async function he(v) {
    X.current = null;
    const R = [xe(), t == null ? void 0 : t()];
    return v.draftKind === "source" ? (p(!0), R.push(re(`/slot-definitions/${v.tagId}`).then((ne) => d(ne.definitions || [])).finally(() => p(!1)))) : v.draftKind === "derived" && (g(!0), R.push(re(`/slot-definitions/${v.tagId}`).then((ne) => u(ne.definitions || [])).finally(() => g(!1)))), Promise.all(R);
  }
  function ae(v, R, ne) {
    s((se) => ({
      ...se,
      slotMappings: se.slotMappings.map((J, je) => je === v ? { ...J, [R]: ne } : J)
    }));
  }
  async function ee() {
    if (!(a != null && a.sourceTagId) || !(a != null && a.derivedTagId)) return;
    const v = na(a, o);
    if (v) {
      f(v.message);
      return;
    }
    if (a.slotMappings.some((R) => !R.sourceSlotDefinitionId || !R.derivedSlotDefinitionId)) {
      f("Complete or remove every performer slot mapping before saving.");
      return;
    }
    x(!0), f(a.ruleId == null ? "Saving derived segment rule…" : "Previewing materializations that must be removed…");
    try {
      let R = null;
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
        R = se.fingerprint;
      }
      f("Saving derived segment rule…");
      const ne = await re("/derivation-rules", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ruleId: a.ruleId,
          sourceTagId: a.sourceTagId,
          derivedTagId: a.derivedTagId,
          slotMappings: a.slotMappings,
          cleanupFingerprint: R
        })
      });
      if (await xe(), k(W === "graph" ? { type: "node", id: Number(ne.sourceTagId) } : { type: "rule", id: ne.id }), s(null), a.ruleId == null)
        try {
          const se = await re(
            `/derivation-rules/${ne.id}/materialization/preview`,
            { method: "POST" }
          );
          T(
            se.createCount + se.linkCount > 0 ? se : null
          ), f(se.createCount + se.linkCount > 0 ? "Rule saved. Its pending derivations can be materialized now or later." : "Derived segment rule saved; every applicable derivation is already materialized.");
        } catch {
          T(null), f("Rule saved. Pending derivations can be materialized from the rule later.");
        }
      else
        T(null), f("Derived segment rule saved. Previous materializations were removed.");
    } catch (R) {
      f(R.message || "Unable to save derived segment rule.");
    } finally {
      x(!1);
    }
  }
  async function fe() {
    x(!0), f("Removing mappings to deleted performer slots…");
    try {
      const v = await re("/derivation-rules/missing-slot-mappings/remove", { method: "POST" });
      await xe();
      const R = Number(v == null ? void 0 : v.repairedRuleCount) || 0;
      f(R === 0 ? "No derivation rule maps a deleted performer slot." : `Removed mappings to deleted performer slots from ${R} derivation rule${R === 1 ? "" : "s"}.`);
    } catch (v) {
      f(v.message || "Unable to remove mappings to deleted performer slots.");
    } finally {
      x(!1);
    }
  }
  async function ke(v) {
    x(!0), f("Previewing rule deletion…");
    try {
      const R = await re(
        `/derivation-rules/${v.id}/deletion/preview`,
        { method: "POST" }
      );
      if (!window.confirm(
        `Delete ${v.sourceTagName} → ${v.derivedTagName}?

Deleted segments: ${R.deletedSegmentCount}
Removed lineage edges: ${R.removedEdgeCount}
Shared derived segments retained: ${R.retainedSharedSegmentCount}

This cannot be undone.`
      )) return;
      const ne = `derivation-rule-delete:${v.id}:${R.fingerprint}`;
      await re(`/derivation-rules/${v.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(ne),
          fingerprint: R.fingerprint
        })
      }), Qe(ne), await xe(), (a == null ? void 0 : a.ruleId) === v.id && s(null), (S == null ? void 0 : S.type) === "rule" && S.id === v.id && k(null), (_ == null ? void 0 : _.ruleId) === v.id && T(null), f(`Rule deleted with ${R.deletedSegmentCount} exclusively derived segment${R.deletedSegmentCount === 1 ? "" : "s"}.`);
    } catch (R) {
      f(R.message || "Unable to delete derived segment rule.");
    } finally {
      x(!1);
    }
  }
  async function Se(v, R = null) {
    const ne = R || await re(
      `/derivation-rules/${v.id}/materialization/preview`,
      { method: "POST" }
    );
    if (ne.createCount + ne.linkCount === 0)
      return { createdCount: 0, linkedCount: 0 };
    const se = `derivation-rule-materialize:${v.id}:${ne.fingerprint}`, J = await re(`/derivation-rules/${v.id}/materialize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        operationId: Ye(se),
        fingerprint: ne.fingerprint
      })
    });
    return Qe(se), J;
  }
  async function U(v, R = null) {
    x(!0), f("Finding pending derivations…");
    try {
      const ne = await Se(v, R);
      if (T(null), await xe(), ne.createdCount + ne.linkedCount === 0) {
        f("Every applicable derivation is already materialized.");
        return;
      }
      f(
        `${ne.createdCount} derived segment${ne.createdCount === 1 ? "" : "s"} created and ${ne.linkedCount} existing segment${ne.linkedCount === 1 ? "" : "s"} linked.`
      );
    } catch (ne) {
      f(ne.message || "Unable to materialize pending derivations.");
    } finally {
      x(!1);
    }
  }
  async function pe(v, R) {
    if (R.length === 0) return;
    x(!0), f(`Finding pending derivations from ${v.name}…`);
    let ne = 0, se = 0;
    try {
      for (const J of R) {
        const je = await Se(J);
        ne += je.createdCount, se += je.linkedCount;
      }
      T(null), await xe(), f(ne + se === 0 ? `Every outgoing derivation from ${v.name} is already materialized.` : `${ne} derived segment${ne === 1 ? "" : "s"} created and ${se} existing segment${se === 1 ? "" : "s"} linked from ${v.name}.`);
    } catch (J) {
      await xe().catch(() => {
      }), f(J.message || `Unable to materialize derivations from ${v.name}.`);
    } finally {
      x(!1);
    }
  }
  const de = na(a, o), w = qe(() => lm(o), [o]), F = qe(
    () => rm(o, e),
    [o, e]
  ), A = E.trim().toLocaleLowerCase(), b = F.components.filter((v) => L === "all" || v.segmentGroupKeys.includes(L)).filter((v) => !A || v.nodes.some((R) => R.name.toLocaleLowerCase().includes(A))), B = b.flatMap((v) => v.rules), O = new Set(
    b.flatMap((v) => v.nodes.map((R) => R.tagId))
  ), Q = qe(
    () => im(b),
    [b]
  ), C = W === "list" ? am(
    S,
    B,
    A.length > 0
  ) : null, ue = (S == null ? void 0 : S.type) === "node" && F.nodes.find((v) => v.tagId === S.id && O.has(v.tagId)) || null, Ie = [...B].sort((v, R) => D === "source" ? It(v.sourceTagName, R.sourceTagName) || It(v.derivedTagName, R.derivedTagName) : D === "target" ? It(v.derivedTagName, R.derivedTagName) || It(v.sourceTagName, R.sourceTagName) : D === "materialized" ? (Number(R.edgeCount) || 0) - (Number(v.edgeCount) || 0) || It(v.sourceTagName, R.sourceTagName) : It(
    `${v.sourceTagName} ${v.derivedTagName}`,
    `${R.sourceTagName} ${R.derivedTagName}`
  ));
  return r(dm, {
    arrowMarkerId: le,
    busy: y,
    buttonClass: "rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted/40 disabled:opacity-50",
    configuringTag: H,
    deleteRule: ke,
    derivedSlots: c,
    derivedSlotsLoading: h,
    draft: a,
    draftIssue: de,
    editRule: ce,
    editorRef: j,
    emptyDraft: n,
    graph: F,
    layout: Q,
    listSort: D,
    materializationOffer: _,
    materializeOutgoingRules: pe,
    materializeRule: U,
    message: N,
    normalizedQuery: A,
    query: E,
    refreshConfiguredTag: he,
    removeMissingSlotMappings: fe,
    revealEditor: ie,
    rules: o,
    rulesWithMissingSlots: w,
    save: ee,
    segmentGroupKey: L,
    selectedNode: ue,
    selectedRule: C,
    selection: S,
    setConfiguringTag: V,
    setDraft: s,
    setListSort: G,
    setMaterializationOffer: T,
    setQuery: Y,
    setSegmentGroupKey: $,
    setSelection: k,
    setView: P,
    sortedVisibleRules: Ie,
    sourceSlots: l,
    sourceSlotsLoading: m,
    updateMapping: ae,
    updateTag: De,
    view: W,
    visibleComponents: b,
    visibleRules: B
  });
}
function um() {
  const [e, t] = K($a), n = [
    ["smallSeekTime", "Small seek (seconds)", 0.1, 60, 0.5],
    ["mediumSeekTime", "Medium seek (seconds)", 0.1, 120, 0.5],
    ["longSeekTime", "Long seek (seconds)", 1, 300, 1],
    ["smallFrameStep", "Small frame step (frames)", 1, 30, 1],
    ["mediumFrameStep", "Medium frame step (frames)", 1, 120, 1],
    ["longFrameStep", "Long frame step (frames)", 1, 300, 1]
  ];
  function o(a, s) {
    t((l) => Fi({ ...l, [a]: s }));
  }
  function i() {
    t(Fi(Lo));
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
function mm({ active: e, segmentGroups: t, onSegmentGroupsChanged: n }) {
  const [o, i] = K([]), [a, s] = K(!1), [l, d] = K(!1), [c, u] = K(""), [m, p] = K(""), [h, g] = K("all"), [y, x] = K(() => /* @__PURE__ */ new Set()), [N, f] = K(null);
  ve(() => {
    if (!e || a) return;
    const T = new AbortController();
    return d(!0), u(""), re("/slot-definitions", { signal: T.signal }).then((H) => {
      i(H || []), s(!0);
    }).catch((H) => {
      H.name !== "AbortError" && u(H.message || "Unable to load performer slot definitions.");
    }).finally(() => {
      T.signal.aborted || d(!1);
    }), () => T.abort();
  }, [e, a]);
  async function E() {
    d(!0), u("");
    try {
      const T = await re("/slot-definitions");
      i(T || []), s(!0);
    } catch (T) {
      u(T.message || "Unable to load performer slot definitions.");
    } finally {
      d(!1);
    }
  }
  async function Y() {
    const [T] = await Promise.all([
      re("/slot-definitions"),
      n == null ? void 0 : n()
    ]);
    i(T || []), s(!0), u("");
  }
  function W() {
    const T = N == null ? void 0 : N.trigger;
    f(null), requestAnimationFrame(() => {
      T != null && T.isConnected && T.focus({ preventScroll: !0 });
    });
  }
  function P(T) {
    x((H) => {
      const V = new Set(H);
      return V.has(T) ? V.delete(T) : V.add(T), V;
    });
  }
  const L = qe(
    () => tm(t, o),
    [t, o]
  ), $ = qe(
    () => nm(L, m, h),
    [L, m, h]
  ), S = L.flatMap((T) => T.tags), k = S.filter((T) => T.definitions.length > 0).length, D = S.length - k, G = [
    ["all", "All"],
    ["with", "With slots"],
    ["without", "Without slots"]
  ], _ = "rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-secondary hover:border-accent/60 hover:text-foreground";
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
        `${S.length} tags · ${k} with slots · ${D} without slots`
      ) : null
    ]),
    r("div", { key: "toolbar", className: "flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-3" }, [
      r("label", { key: "search", className: "min-w-[16rem] flex-1 space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Search"),
        r("input", {
          key: "input",
          type: "search",
          value: m,
          onChange: (T) => p(T.target.value),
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
          G.map(([T, H]) => r("button", {
            key: T,
            type: "button",
            onClick: () => g(T),
            "aria-pressed": h === T,
            className: `rounded px-3 py-1.5 text-xs font-medium ${h === T ? "bg-accent/20 text-foreground" : "text-secondary hover:text-foreground"}`
          }, H))
        )
      ]),
      r("div", { key: "group-actions", className: "ml-auto flex items-center gap-2" }, [
        r("button", {
          key: "expand",
          type: "button",
          onClick: () => x(/* @__PURE__ */ new Set()),
          className: _
        }, "Expand all"),
        r("button", {
          key: "collapse",
          type: "button",
          onClick: () => x(new Set(L.map((T) => T.overviewKey))),
          className: _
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
        onClick: E,
        className: "rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
      }, "Retry")
    ]) : null,
    a && $.length === 0 ? r(
      "p",
      { key: "empty", role: "status", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" },
      "No tags match the current search and coverage filter."
    ) : null,
    a ? r("div", { key: "groups", className: "space-y-3" }, $.map((T) => {
      const H = y.has(T.overviewKey), V = T.tags.filter((j) => j.definitions.length > 0).length;
      return r("article", {
        key: T.overviewKey,
        className: "overflow-hidden rounded-lg border border-border bg-surface"
      }, [
        r("button", {
          key: "header",
          type: "button",
          onClick: () => P(T.overviewKey),
          "aria-expanded": !H,
          className: "flex w-full items-center gap-3 border-b border-border bg-card/40 px-4 py-3 text-left hover:bg-muted/30"
        }, [
          r("span", { key: "indicator", "aria-hidden": "true", className: "w-4 shrink-0 text-secondary" }, H ? "▸" : "▾"),
          r("span", { key: "name", className: "min-w-0 flex-1 font-semibold text-foreground" }, T.name),
          r(
            "span",
            { key: "count", className: "shrink-0 text-xs text-secondary" },
            `${T.tags.length} tag${T.tags.length === 1 ? "" : "s"} · ${V} with slots`
          )
        ]),
        H ? null : r(
          "ul",
          { key: "tags", className: "divide-y divide-border" },
          T.tags.map((j) => r("li", {
            key: j.tagId,
            className: "flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-start"
          }, [
            r("div", {
              key: "tag",
              className: "min-w-0",
              style: { width: "14rem", flexShrink: 0 }
            }, [
              r("span", { key: "name", className: "block truncate text-sm font-medium text-foreground", title: j.tagName }, j.tagName),
              j.allowSamePerformerInMultipleSlots ? r(
                "span",
                { key: "duplicates", className: "mt-1 inline-flex rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] text-accent" },
                "Allow same performer"
              ) : null
            ]),
            j.definitions.length === 0 ? r("span", {
              key: "empty",
              className: "text-sm text-secondary",
              style: { width: "100%", maxWidth: "32rem", flexShrink: 1 }
            }, "No performer slots") : r("ul", {
              key: "slots",
              "aria-label": `Performer slots for ${j.tagName}`,
              className: "grid min-w-0 gap-2",
              style: { width: "100%", maxWidth: "32rem", flexShrink: 1 }
            }, j.definitions.map((X) => r("li", {
              key: X.id,
              className: "flex w-full flex-wrap items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
            }, [
              r("span", { key: "label", className: "font-medium text-foreground" }, Lt(X)),
              ...(X.genderHints || []).map((le) => r("span", {
                key: le,
                className: "rounded-full bg-muted/50 px-1.5 py-0.5 text-[10px] text-secondary"
              }, eo(le)))
            ]))),
            r("button", {
              key: "edit",
              type: "button",
              onClick: (X) => f({
                tagId: j.tagId,
                tagName: j.tagName,
                trigger: X.currentTarget
              }),
              "aria-label": `Edit performer slots for ${j.tagName}`,
              className: `${_} self-start`,
              style: { marginLeft: "auto", flexShrink: 0 }
            }, "Edit")
          ]))
        )
      ]);
    })) : null,
    N ? r(Yo, {
      key: `performer-slots-configure:${N.tagId}`,
      tagId: N.tagId,
      tagName: N.tagName,
      onSaved: Y,
      onClose: W
    }) : null
  ]);
}
function gm({ onNavigate: e, profile: t, onProfileChange: n }) {
  const [o, i] = K("general"), [a, s] = K([]), [l, d] = K(!1), [c, u] = K(""), [m, p] = K(Sa), h = yd(t), g = h.map(([f]) => f);
  ve(() => {
    g.includes(o) || i(g[0] || "general");
  }, [t.effectiveMode]);
  async function y(f) {
    const E = await re("/segment-groups", f ? { signal: f } : void 0);
    s(E || []);
  }
  ve(() => {
    const f = new AbortController();
    return y(f.signal).catch((E) => {
      E.name !== "AbortError" && u(E.message || "Unable to load tag groups.");
    }), () => f.abort();
  }, []);
  async function x(f) {
    if (f !== t.requestedMode) {
      d(!0), u("");
      try {
        const E = await re(
          `/preferences/transition?mode=${encodeURIComponent(f)}`
        );
        let Y = !1, W = null, P = null, L = null, $ = !1;
        if (t.requestedMode === "basic" && f === "full") {
          if (!window.confirm(vd(
            E.recyclingBinCount,
            E.protectedRecyclingBinCount
          )))
            return;
          $ = !0, E.recyclingBinCount > 0 && (Y = !0, L = E.recyclingBinFingerprint, W = `mode-switch-empty-bin:${L}`, P = Ye(W));
        }
        let S = !1;
        if (t.requestedMode === "full" && f === "basic") {
          if (!window.confirm(hd(
            E.extensionOwnedSegmentCount
          )))
            return;
          S = !0;
        }
        const k = await re("/preferences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: f,
            confirmHiddenExtensionOwnedSegments: S,
            confirmBasicHistoryCleanup: $,
            emptyRecyclingBin: Y,
            operationId: P,
            expectedRecyclingBinFingerprint: L
          })
        });
        W && Qe(W), n == null || n(Ta(k)), u("Workflow mode saved.");
      } catch (E) {
        u(E.message || "Unable to save workflow mode.");
      } finally {
        d(!1);
      }
    }
  }
  const N = { page: "segment-studio" };
  return r("div", {
    className: "mx-auto w-full max-w-none space-y-5 px-0 py-4 sm:py-6"
  }, [
    r("a", { key: "back", href: "/segment-studio", onClick: (f) => cs(f, e, N), className: "inline-flex text-sm font-medium text-accent hover:underline" }, "← Go back"),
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
      h.map(([f, E]) => r("button", {
        key: f,
        type: "button",
        onClick: () => i(f),
        "aria-current": o === f ? "page" : void 0,
        className: `shrink-0 border-b-2 px-4 py-2 text-sm font-semibold ${o === f ? "border-accent text-foreground" : "border-transparent text-secondary hover:text-foreground"}`
      }, E))
    ),
    r(
      "div",
      { key: "playback-shortcuts-panel", hidden: o !== "shortcuts" },
      r(um)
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
      r(Nu, {
        key: "selector",
        mode: t.legacyCompatibilityRequired ? t.effectiveMode : t.requestedMode,
        onModeChange: x,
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
          onChange: (f) => {
            const E = f.target.checked;
            xa(E), p(E);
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
    g.includes("derivation") ? r(
      "div",
      { key: "derivation-rules-panel", hidden: o !== "derivation" },
      r(cm, {
        segmentGroups: a,
        onSegmentGroupsChanged: () => y()
      })
    ) : null,
    g.includes("performer-slots") ? r(
      "div",
      { key: "performer-slots-panel", hidden: o !== "performer-slots" },
      r(mm, {
        active: o === "performer-slots",
        segmentGroups: a,
        onSegmentGroupsChanged: () => y()
      })
    ) : null,
    c ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, c) : null
  ]);
}
function fm({ item: e, selected: t, busy: n, onSelect: o, onRestore: i, onPurge: a }) {
  var u, m;
  const s = [...e.slots || []].sort((p, h) => p.sortOrder - h.sortOrder || String(p.slotDefinitionId).localeCompare(String(h.slotDefinitionId))), l = [...new Map(s.map((p) => [
    p.performerId,
    { id: p.performerId, name: p.performerName }
  ])).values()], d = s.map((p) => ({
    slotDefinitionId: p.slotDefinitionId,
    label: Lt(p),
    performer: { id: p.performerId, name: p.performerName }
  })), c = Pa(e);
  return r("article", {
    className: "overflow-hidden rounded-md border border-border bg-card shadow-sm",
    style: Wa(t)
  }, [
    r("button", { key: "select", type: "button", onClick: o, "data-segment-key": e.key, className: "block w-full text-left focus:outline-none focus:ring-2 focus:ring-accent", "aria-label": `Play ${((u = e.activity) == null ? void 0 : u.name) || "segment"}, ${e.reviewState}, ${Fe(e.startSec)} to ${e.endSec == null ? "end of video" : Fe(e.endSec)}` }, [
      r("div", { key: "image", className: "relative aspect-video bg-black" }, [
        r("img", {
          key: "image",
          src: `/api/stream/video/${e.videoId}/screenshot?seconds=${encodeURIComponent(e.startSec)}&v=${encodeURIComponent(e.videoUpdatedAt || "")}`,
          alt: "",
          loading: "lazy",
          className: "h-full w-full object-cover"
        }),
        r("span", { key: "time", className: "absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 font-mono text-[11px] text-white" }, e.endSec == null ? `${Fe(e.startSec)} → end` : `${Fe(e.startSec)} – ${Fe(e.endSec)}`)
      ]),
      r("div", { key: "body", className: "flex flex-col gap-1.5 p-2.5" }, [
        r("div", { key: "segment", className: "flex min-w-0 items-center gap-1.5" }, [
          r(kn, { key: "state", state: e.reviewState, includeLabel: !1 }),
          r("span", { key: "activity", className: "line-clamp-1 min-w-0 flex-1 text-sm font-semibold text-foreground" }, ((m = e.activity) == null ? void 0 : m.name) || "Tag segment"),
          l.length ? r(to, {
            key: "performers",
            performers: l,
            performerAssignments: d,
            interactive: !1
          }) : null
        ]),
        r("div", { key: "video", className: "line-clamp-1 text-xs text-secondary", title: e.videoTitle }, e.videoTitle)
      ])
    ]),
    r(
      "div",
      { key: "footer", className: "flex items-center justify-end gap-2 border-t border-border px-2.5 py-1.5 text-right" },
      e.reviewState === "rejected" && !e.published ? [
        r("button", { key: "restore", type: "button", disabled: n, onClick: () => i(e), className: "text-xs font-semibold text-accent hover:underline disabled:opacity-50" }, "Restore"),
        r("button", { key: "purge", type: "button", disabled: n, onClick: () => a(e), className: "text-xs font-semibold text-red-400 hover:underline disabled:opacity-50" }, "Delete permanently")
      ] : r("a", {
        href: c,
        className: "text-xs font-semibold text-accent hover:underline"
      }, "Edit segment")
    )
  ]);
}
function pm({ item: e, index: t, count: n, onPrevious: o, onNext: i, onClose: a, onNavigate: s }) {
  if (!e) return null;
  const l = e.videoFile;
  return r("section", { "aria-label": "Selected segment player", className: "sticky top-2 z-20 mx-auto w-full max-w-2xl space-y-3 rounded-lg border border-border bg-surface p-3 shadow-lg" }, [
    l ? r("div", { key: "player", className: "aspect-video overflow-hidden rounded-md bg-black" }, r(aa, {
      streamUrl: `/api/stream/video/${e.videoId}`,
      posterUrl: `/api/stream/video/${e.videoId}/screenshot?seconds=${encodeURIComponent(e.startSec)}&v=${encodeURIComponent(e.videoUpdatedAt || "")}`,
      format: l.format,
      audioCodec: l.audioCodec,
      duration: l.duration,
      videoId: e.videoId,
      clip: { start: e.startSec, end: Pd(e), loop: !1 },
      autostart: !0,
      trackingEnabled: !1
    })) : r("p", { key: "missing", className: "p-6 text-center text-sm text-secondary" }, "This segment has no playable file."),
    r("div", { key: "controls", className: "flex flex-wrap items-center gap-2" }, [
      r("button", { key: "previous", type: "button", disabled: t <= 0, onClick: o, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Previous"),
      r("span", { key: "position", className: "text-xs text-secondary" }, `${t + 1} of ${n}`),
      r("button", { key: "next", type: "button", disabled: t < 0 || t >= n - 1, onClick: i, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Next"),
      r("button", { key: "close", type: "button", onClick: a, "aria-label": "Close segment preview", className: "ml-auto rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted/40" }, "Close preview"),
      r("a", { key: "edit", href: Pa(e), className: "text-sm font-semibold text-accent hover:underline" }, "Edit segment")
    ])
  ]);
}
function ra({ onNavigate: e, profile: t }) {
  const n = qe(() => {
    const ee = la("ext:com.midnightrider.segment-studio:segments");
    return ee ? {
      ...dr,
      defaultFilter: { ...dr.defaultFilter, ...ee.findFilter || {} },
      defaultObjectFilter: ee.objectFilter || {}
    } : dr;
  }, []), o = da(n), { objectFilter: i, setFilter: a, setObjectFilter: s } = o, l = Ra(o.filter), [d, c] = K(null), [u, m] = K(""), [p, h] = K(0), [g, y] = K({ items: [], totalCount: 0, performerSlotsAvailable: !0 }), [x, N] = K(null), [f, E] = K(null), [Y, W] = K(0), [P, L] = K(""), [$, S] = K(!0), [k, D] = K(""), G = ge(0), _ = ge({ key: null, total: 0 }), T = Nd(i, d), H = T.slots !== void 0, V = Rd(l, T), j = g.performerSlotsAvailable !== !1, X = qe(
    () => j ? [...Gi, xd(d, i, Wd)] : Gi,
    [d, i, j]
  ), le = JSON.stringify(V);
  ve(() => {
    const ee = new AbortController();
    return m(""), re("/browse/roles", { signal: ee.signal }).then(c).catch((fe) => {
      fe.name !== "AbortError" && (fe.status === 403 ? (c([]), y((ke) => ({ ...ke, performerSlotsAvailable: !1 }))) : m(fe.message || "Unable to load performer slot roles."));
    }), () => ee.abort();
  }, [p]), ve(() => {
    T !== i && !H && s(T);
  }, [T, i, H]), ve(() => {
    if (H) return;
    const ee = ++G.current, fe = new AbortController();
    S(!0), D("");
    const ke = `${Y}:${Md(V)}`, Se = Ad(_.current, ke, V);
    return re("/browse/segments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Se ? { ...V, skipCount: Se } : V), signal: fe.signal }).then((U) => {
      if (ee !== G.current) return;
      const pe = Dd(_.current, ke, U);
      if (_.current = pe.counted, pe.recount) {
        G.current++, W((de) => de + 1);
        return;
      }
      y({ ...U, totalCount: pe.total });
    }).catch((U) => {
      if (!(ee !== G.current || U.name === "AbortError")) {
        if (U.status === 400 && U.message.includes("unrestricted performer read access")) {
          y((pe) => ({ ...pe, performerSlotsAvailable: !1 })), s(Od(T)), L("Performer slot filters were cleared because performer details are unavailable.");
          return;
        }
        D(U.message);
      }
    }).finally(() => {
      ee === G.current && S(!1);
    }), () => {
      G.current++, fe.abort();
    };
  }, [le, Y, H]);
  const ie = g.items.findIndex((ee) => ee.key === x), xe = g.items[ie] || null;
  function ce(ee) {
    s(ee), a({ ...l, page: 1 });
  }
  function De() {
    const ee = document.querySelector(`[data-segment-key="${x}"]`);
    N(null), requestAnimationFrame(() => ee == null ? void 0 : ee.focus());
  }
  async function he(ee) {
    var Se;
    if (!window.confirm("Restore this rejected segment to Cove? It will receive a new native ID.")) return;
    E(ee.key), L("");
    const fe = `browse-restore:${ee.itemId}:${ee.revision}`, ke = Ye(fe);
    try {
      const U = (pe = !1) => re(`/bin/${ee.itemId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: ke,
          expectedRevision: ee.revision,
          discardMissingImage: pe
        })
      });
      try {
        await U(Bo(fe));
      } catch (pe) {
        if (((Se = pe.payload) == null ? void 0 : Se.code) !== "missing-image" || !window.confirm(`${pe.message}

Continue and discard the missing image reference?`))
          throw pe;
        Ko(fe), await U(!0);
      }
      Qe(fe), x === ee.key && N(null), L("Segment restored to Cove."), W((pe) => pe + 1);
    } catch (U) {
      L(U.message || "Unable to restore the segment."), U.status === 409 && W((pe) => pe + 1);
    } finally {
      E(null);
    }
  }
  async function ae(ee) {
    E(ee.key), L("");
    try {
      const fe = await re(`/items/${ee.itemId}/delete/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedRevision: ee.revision })
      });
      if (!Ua(fe, L) || !tc(fe))
        return;
      const ke = `browse-dependency-delete:${ee.itemId}:${fe.fingerprint}`;
      await re(`/items/${ee.itemId}/delete/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(ke),
          fingerprint: fe.fingerprint
        })
      }), Qe(ke), x === ee.key && N(null), L(`${fe.deletedSegmentCount} segment${fe.deletedSegmentCount === 1 ? "" : "s"} permanently deleted.`), W((Se) => Se + 1);
    } catch (fe) {
      L(fe.message || "Unable to permanently delete the segment."), fe.status === 409 && W((ke) => ke + 1);
    } finally {
      E(null);
    }
  }
  return r("div", { className: "w-full space-y-5" }, [
    r(Jo, {
      key: "tabs",
      active: "segments",
      onNavigate: e,
      profile: t
    }),
    r(ca, {
      key: "list",
      title: "Segments",
      pageKey: "segment-studio-segments",
      savedFilterScope: "ext:com.midnightrider.segment-studio:segments",
      cardSizeEntityType: "video",
      maxPageSize: 100,
      filter: l,
      onFilterChange: a,
      totalCount: g.totalCount,
      isLoading: $,
      error: k ? new Error(k) : null,
      onRetry: () => W((ee) => ee + 1),
      sortOptions: Sd,
      displayMode: "grid",
      availableDisplayModes: ["grid"],
      criteriaDefinitions: X,
      objectFilter: T,
      supportsFilterExpressions: !0,
      onObjectFilterChange: ce,
      searchPlaceholder: "Search segments..."
    }, [
      r(pm, { key: "player", item: xe, index: ie, count: g.items.length, onPrevious: () => {
        var ee;
        return N((ee = g.items[ie - 1]) == null ? void 0 : ee.key);
      }, onNext: () => {
        var ee;
        return N((ee = g.items[ie + 1]) == null ? void 0 : ee.key);
      }, onClose: De, onNavigate: e }),
      u ? r("div", { key: "roles-error", role: "alert", className: "flex flex-wrap items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, [
        r("span", { key: "text" }, `Performer slot roles could not be loaded: ${u}`),
        r("button", { key: "retry", type: "button", onClick: () => h((ee) => ee + 1), className: "font-semibold text-accent hover:underline" }, "Retry")
      ]) : null,
      P ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, P) : null,
      !$ && g.items.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "No segments match these filters.") : null,
      $ ? null : r("section", { key: "cards", "aria-label": "Browse results", className: "grid gap-3", style: { gridTemplateColumns: "repeat(auto-fill, minmax(var(--card-min-width, 275px), 1fr))" } }, g.items.map((ee) => r(fm, {
        key: ee.key,
        item: ee,
        selected: ee.key === x,
        busy: f === ee.key,
        onSelect: () => N(ee.key),
        onRestore: he,
        onPurge: ae
      })))
    ])
  ]);
}
function ym({ onNavigate: e, profile: t }) {
  const [n, o] = K([]), [i, a] = K(""), [s, l] = K(0), [d, c] = K(!0), [u, m] = K(null), [p, h] = K(""), g = ge(null);
  async function y(f) {
    const E = await re("/bin", f ? { signal: f } : void 0);
    return o(E.items || []), a(E.fingerprint || ""), l(Number(E.totalCount) || 0), E;
  }
  ve(() => {
    const f = new AbortController();
    return c(!0), y(f.signal).catch((E) => {
      E.name !== "AbortError" && h(E.message);
    }).finally(() => {
      f.signal.aborted || c(!1);
    }), () => f.abort();
  }, []), sa(Po, [{
    id: "system.emptyBin",
    surface: "local",
    action: () => {
      var f;
      return (f = g.current) == null ? void 0 : f.call(g);
    }
  }]);
  async function x(f) {
    var W;
    if (!window.confirm("Restore this segment to Cove? It will receive a new native ID. Relationships owned outside Segment Studio that referenced the old native ID will not be restored.")) return;
    m(f.itemId), h("");
    const E = `restore:${f.itemId}:${f.revision}`, Y = Ye(E);
    try {
      const P = (L = !1) => re(`/bin/${f.itemId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: Y, expectedRevision: f.revision, discardMissingImage: L })
      });
      try {
        await P(Bo(E));
      } catch (L) {
        if (((W = L.payload) == null ? void 0 : W.code) !== "missing-image" || !window.confirm(`${L.message}

Continue and discard the missing image reference?`)) throw L;
        Ko(E), await P(!0);
      }
      Qe(E), await y(), ur(), h("Segment restored with a new native ID.");
    } catch (P) {
      h(P.message || "Unable to restore the segment."), P.status === 409 && await y();
    } finally {
      m(null);
    }
  }
  async function N() {
    if (u == null)
      try {
        const f = await Ha({
          items: n,
          fingerprint: i,
          totalCount: s
        }, () => {
          m(-1), h("");
        });
        if (f.status !== "emptied") return;
        await y(), ur(), h(`${f.segmentCount} segment${f.segmentCount === 1 ? "" : "s"} from ${f.sceneCount} scene${f.sceneCount === 1 ? "" : "s"} permanently deleted.`);
      } catch (f) {
        h(f.message || "Unable to empty the recycling bin."), f.status === 409 && await y();
      } finally {
        m(null);
      }
  }
  return g.current = N, r("div", { className: "mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6" }, [
    r(Jo, {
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
        onClick: N,
        className: "rounded-md border border-red-500/50 px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-500/10 disabled:opacity-50"
      }, u === -1 ? "Emptying…" : `Empty recycling bin${s ? ` (${s})` : ""}`)
    ]),
    p ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, p) : null,
    d ? r("p", { key: "loading", role: "status", className: "text-sm text-secondary" }, "Loading recycled segments…") : null,
    !d && n.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "The recycling bin is empty.") : null,
    ...n.map((f) => r("article", { key: f.itemId, className: "flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4" }, [
      r("div", { key: "copy", className: "min-w-0 flex-1" }, [
        r("h2", { key: "title", className: "truncate font-semibold" }, `${f.tagName || "Tag segment"} · ${f.videoTitle || `Video ${f.videoId}`}`),
        r("p", { key: "time", className: "font-mono text-xs text-secondary" }, f.endSec == null ? Fe(f.startSec) : `${Fe(f.startSec)} – ${Fe(f.endSec)}`),
        r("p", { key: "source", className: "mt-1 text-xs text-secondary" }, `Source ${f.sourceKey || "unknown"}`)
      ]),
      r("a", { key: "video", href: `/video/${f.videoId}`, className: "text-sm font-medium text-accent hover:underline" }, "Open video"),
      r("button", { key: "restore", type: "button", disabled: u != null, onClick: () => x(f), className: "rounded-md border border-accent bg-accent/20 px-3 py-2 text-sm font-medium disabled:opacity-50" }, "Restore")
    ]))
  ]);
}
const oa = "ext:com.midnightrider.segment-studio:videos";
async function bm(e, t, n, o) {
  const i = await Xd("/api/videos/find", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(bu(e, t, { fullMode: n })),
    signal: o
  }), a = Array.isArray(i == null ? void 0 : i.items) ? i.items : [], s = a.length > 0 ? await re("/videos/segment-counts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoIds: a.map((d) => d.id) }),
    signal: o
  }) : { items: [] }, l = new Map(((s == null ? void 0 : s.items) ?? []).map((d) => [d.videoId, d]));
  return { items: a.map((d) => vu(d, l.get(d.id))), totalCount: (i == null ? void 0 : i.totalCount) ?? 0 };
}
function vo({
  onNavigate: e,
  compatibilityMode: t = !1,
  mode: n = "editor",
  profile: o
}) {
  const i = t || n === "review", a = qe(() => {
    var le;
    const j = la(oa), X = (le = j == null ? void 0 : j.uiOptions) == null ? void 0 : le.displayMode;
    return j ? {
      ...Vt,
      defaultFilter: Mo({ ...Vt.defaultFilter, ...j.findFilter || {} }),
      defaultObjectFilter: Eo(j.objectFilter || {}, { fullMode: i }),
      defaultDisplayMode: Vt.allowedDisplayModes.includes(X) ? X : Vt.defaultDisplayMode
    } : Vt;
  }, []), { filter: s, objectFilter: l, displayMode: d, setFilter: c, setObjectFilter: u, setDisplayMode: m } = da(a), [p, h] = K({ items: [], totalCount: 0 }), [g, y] = K(!0), [x, N] = K(""), [f, E] = K(0), [Y, W] = K(/* @__PURE__ */ new Set()), P = ge(0), L = ge(null), $ = JSON.stringify(s), S = JSON.stringify(l);
  ve(() => {
    const j = Eo(l, { fullMode: i });
    j !== l && u(j);
    const X = Mo(s);
    X !== s && c(X);
  }, [$, S, i]), ve(() => {
    L.current = null, W(/* @__PURE__ */ new Set());
  }, [$, S]), ve(() => {
    const j = ++P.current, X = new AbortController();
    return y(!0), N(""), bm(s, l, i, X.signal).then((le) => {
      j === P.current && h(le);
    }).catch((le) => {
      j === P.current && le.name !== "AbortError" && N(le.message || "Unable to discover videos.");
    }).finally(() => {
      j === P.current && y(!1);
    }), () => {
      P.current++, X.abort();
    };
  }, [$, S, i, f]);
  function k(j) {
    c({ ...j, page: j.page || 1 });
  }
  function D(j) {
    u(j), c({ ...s, page: 1 });
  }
  function G(j, X = !1) {
    W((le) => Su(
      le,
      p.items.map((ie) => ie.videoId),
      j,
      L.current,
      X
    )), L.current = j;
  }
  function _() {
    L.current = null, W(new Set(p.items.map((j) => j.videoId)));
  }
  function T() {
    L.current = null, W(/* @__PURE__ */ new Set());
  }
  function H() {
    L.current = null, W((j) => new Set(p.items.map((X) => X.videoId).filter((X) => !j.has(X))));
  }
  const V = qe(() => hu(ml), []);
  return r("div", { className: "w-full space-y-5" }, [
    r(Jo, {
      key: "tabs",
      active: "videos",
      onNavigate: e,
      showBin: !t && n === "editor",
      profile: o
    }),
    r(ca, {
      key: "list",
      title: "Videos",
      pageKey: "segment-studio-videos",
      filterMode: "videos",
      savedFilterScope: oa,
      cardSizeEntityType: "video",
      maxPageSize: 1e3,
      filter: s,
      onFilterChange: k,
      totalCount: p.totalCount,
      isLoading: g,
      error: x ? new Error(x) : null,
      onRetry: () => E((j) => j + 1),
      sortOptions: gl,
      displayMode: d,
      onDisplayModeChange: m,
      availableDisplayModes: ["grid", "list"],
      criteriaDefinitions: V,
      objectFilter: l,
      supportsFilterExpressions: !0,
      onObjectFilterChange: D,
      searchPlaceholder: "Search Segment Studio videos...",
      selectedIds: bn ? Y : void 0,
      onSelectAll: bn ? _ : void 0,
      onSelectNone: bn ? T : void 0,
      onInvertSelection: bn ? H : void 0,
      // The host renders whatever extensions contribute for a video selection, so
      // Run AI here is the same action, and the same dialog, as the native videos
      // page, in Basic and Full mode alike. Selection serves only this bar, so it
      // is offered only on hosts that render it. Only the contributed actions are
      // rendered: Segment Studio's own ownership and lineage rules govern
      // deletion, so the native bulk mutations that would bypass them stay out of
      // this bar.
      selectionActions: bn && Y.size > 0 ? r(Ba, { entityType: "video", selectedIds: Y }) : null
    }, [
      !g && p.items.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "No videos match these filters.") : null,
      !g && d === "grid" ? r("section", { key: "grid", className: "grid gap-3", style: { gridTemplateColumns: "repeat(auto-fill, minmax(var(--card-min-width, 275px), 1fr))" } }, p.items.map((j) => r(xu, { key: j.videoId, item: j, onNavigate: e, showReviewStates: i, selected: Y.has(j.videoId), selectionActive: Y.size > 0, onSelect: bn ? G : null }))) : null,
      !g && d === "list" ? r("section", { key: "rows", className: "space-y-3" }, p.items.map((j) => r(ku, { key: j.videoId, item: j, onNavigate: e, showReviewStates: i, selected: Y.has(j.videoId), selectionActive: Y.size > 0, onSelect: bn ? G : null }))) : null
    ])
  ]);
}
function ia({
  videoId: e,
  onNavigate: t,
  compatibilityMode: n = !1,
  profile: o
}) {
  const [i, a] = K(null), [s, l] = K(!0), [d, c] = K(""), u = ge(0), m = ge(0), p = ge(e), h = ge(0), g = ge([]), y = eu();
  p.current = e;
  const [x] = K(() => Dl({
    beginRequest: () => ({ requestId: ++m.current, videoId: p.current, updateSequence: h.current }),
    fetchDetail: ($) => re(N($.videoId)),
    isCurrent: ($) => Or($.requestId, m.current, $.videoId, p.current),
    isSameVideo: ($) => $.videoId === p.current
  })), N = ($) => `/videos/${$}/editor`;
  async function f($, S, k) {
    const D = await re(N(S), k ? { signal: k.signal } : void 0);
    return Or($, k ? u.current : m.current, S, p.current) ? (a(D), !0) : !1;
  }
  ve(() => {
    const $ = ++u.current, S = e, k = new AbortController();
    return a(null), l(!0), c(""), f($, S, k).catch((D) => {
      Or($, u.current, S, p.current) && D.name !== "AbortError" && c(D.message || "Unable to load the editor.");
    }).finally(() => {
      Or($, u.current, S, p.current) && l(!1);
    }), () => {
      u.current++, m.current++, k.abort();
    };
  }, [e]);
  function E($, S) {
    if (typeof $ == "function") {
      const k = ++h.current;
      g.current = [...g.current.slice(-199), { sequence: k, videoId: S, update: $ }];
    } else
      h.current += 1, g.current = [];
    a((k) => (k == null ? void 0 : k.video.id) !== S ? k : typeof $ == "function" ? $(k) : $);
  }
  function Y($, S) {
    return g.current.filter((k) => k.sequence > S.updateSequence && k.videoId === S.videoId).reduce((k, D) => D.update(k), $);
  }
  function W() {
    return x({
      prepare: Y,
      onLoaded: ($) => {
        a($), c("A newer canonical segment was loaded. Your stale change was not applied.");
      },
      onError: ($) => c($.message || "Unable to reload the latest segment.")
    });
  }
  function P() {
    return x({
      prepare: Y,
      onLoaded: ($) => {
        a($), c("");
      },
      onError: ($) => c($.message || "Unable to reload performer slots.")
    });
  }
  function L() {
    return x({
      prepare: Y,
      onLoaded: ($) => {
        a($), c("");
      },
      onError: ($) => c($.message || "Unable to load the new AI review results.")
    });
  }
  return r("div", {
    className: `mx-auto flex w-full flex-col gap-2 ${y ? "lg:overflow-hidden" : "p-3 sm:p-4"}`,
    style: y ? {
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
      r(yl, { key: "indicator", "aria-hidden": !0, className: "h-6 w-6 animate-spin text-muted" }),
      r("span", { key: "label", className: "sr-only" }, "Loading editor…")
    ]) : null,
    i ? r(em, {
      key: i.video.id,
      detail: i,
      onDetailChange: E,
      onConflict: W,
      onReload: P,
      onAnalysisCompleted: L,
      onSlotsChanged: P,
      splitLayout: y,
      profile: o,
      initialSegmentId: Bi() ? -Bi() : Ld(),
      compatibilityMode: n,
      onNavigate: t
    }) : null
  ]);
}
function hm(e, t, n) {
  return t === "settings" || e === "settings" || t == null && e == null && n.replace(/\/+$/, "") === "/segment-studio/settings";
}
function vm(e, t, n) {
  return t === "segments" || e === "segments" || t === "review" || e === "review" || t == null && e == null && ["/segment-studio/segments", "/segment-studio/review"].includes(n.replace(/\/+$/, ""));
}
function Sm(e, t, n) {
  return t === "bin" || e === "bin" || t == null && e == null && n.replace(/\/+$/, "") === "/segment-studio/bin";
}
function xm({
  id: e,
  slug: t,
  onNavigate: n,
  profile: o,
  onProfileChange: i
}) {
  const a = o.legacyCompatibilityRequired, s = fd(o), l = hm(e, t, window.location.pathname), d = vm(e, t, window.location.pathname), c = Sm(e, t, window.location.pathname), u = l ? "settings" : d ? "segments" : c ? "bin" : "videos";
  if (bd(u, o) === "videos" && u !== "videos")
    return window.history.replaceState({}, "", "/segment-studio"), r(vo, {
      onNavigate: n,
      compatibilityMode: a,
      mode: s,
      profile: o
    });
  if (l) return r(gm, {
    onNavigate: n,
    profile: o,
    onProfileChange: i
  });
  if (a) {
    if (d) return r(ra, { onNavigate: n, profile: o });
    const h = Number(e);
    return Number.isInteger(h) && h > 0 ? r(ia, {
      videoId: h,
      onNavigate: n,
      compatibilityMode: !0,
      profile: o
    }) : r(vo, {
      onNavigate: n,
      compatibilityMode: !0,
      mode: s,
      profile: o
    });
  }
  if (c) return r(ym, { onNavigate: n, profile: o });
  const p = Number(e);
  return d ? r(ra, { onNavigate: n, profile: o }) : Number.isInteger(p) && p > 0 ? r(ia, {
    videoId: p,
    onNavigate: n,
    compatibilityMode: s === "review",
    profile: o
  }) : r(vo, {
    onNavigate: n,
    mode: s,
    profile: o
  });
}
function km({ id: e, slug: t, onNavigate: n }) {
  const [o, i] = K(null), [a, s] = K("");
  return ve(() => {
    const l = new AbortController();
    return re("/preferences", { signal: l.signal }).then((d) => i(Ta(d))).catch((d) => {
      d.name !== "AbortError" && s(d.message);
    }), () => l.abort();
  }, []), a ? r("p", { className: "m-6 rounded-md border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300" }, a) : o == null ? r("p", { role: "status", className: "m-6 text-sm text-secondary" }, "Loading Segment Studio…") : r(xm, {
    id: e,
    slug: t,
    onNavigate: n,
    profile: o,
    onProfileChange: i
  });
}
function wm(e) {
  const t = Array.isArray(e == null ? void 0 : e.selectedIds) ? e.selectedIds : e == null ? void 0 : e.entityIds;
  if (!Array.isArray(t) || t.length !== 1) return null;
  const n = Number(t[0]);
  return Number.isInteger(n) && n > 0 ? `/segment-studio/${n}` : null;
}
function Nm(e, t) {
  const n = wm(t);
  return n ? (window.location.assign(n), { cancelled: !0 }) : (window.alert("Segment Studio can only open one video at a time."), { cancelled: !0 });
}
const Ym = {
  components: { SegmentStudioPage: km },
  actionHandlers: { openSegmentStudio: Nm }
};
export {
  Vu as ANALYSIS_RUN_CHECK_INTERVAL_MS,
  Td as BROWSE_MAX_PER_PAGE,
  Sd as BROWSE_SORT_OPTIONS,
  jn as CLEARED_SEGMENT_SELECTION_ID,
  en as SEGMENT_STUDIO_CAPABILITIES,
  Po as SEGMENT_STUDIO_EXTENSION_ID,
  br as SEGMENT_STUDIO_SHORTCUTS,
  Ed as UNCOUNTED_BROWSE_TOTAL,
  jl as activeEditorFilterCount,
  lc as activeSwimlaneLabelStyle,
  Wc as addPendingChange,
  vc as applyDerivationRuleSlotSuggestions,
  ln as applyFeedbackEditorDelta,
  Vo as applyPendingChanges,
  Wi as applySegmentMergeDelta,
  Uc as areSegmentsBusy,
  jr as availableDerivationRuleSlots,
  oc as basicSegmentTimelineStyle,
  Pd as browseClipEnd,
  Md as browseCountKey,
  Pa as browseEditorHref,
  Dd as browsePageTotal,
  Ad as browseSkipsCount,
  Rd as buildBrowseRequest,
  rm as buildDerivationRuleGraph,
  bu as buildDiscoveryFindRequest,
  kl as buildMinuteTimelineTicks,
  tm as buildPerformerSlotOverview,
  Kd as buildSegmentQuickSearchEntries,
  Nc as buildSegmentRailRows,
  Ic as buildTimelineRows,
  Em as buildTimelineTicks,
  Cl as calculateCenteredTimelineScroll,
  xo as calculateEditorPanelMaximum,
  wl as calculateMinuteLabelStride,
  Mm as calculateMinuteTimelineWidth,
  Rl as calculateSwimlaneTitleMaximum,
  $l as calculateTimelinePlayheadPosition,
  jo as calculateTimelineRatioBounds,
  Ml as calculateTimelineRatioFromPointer,
  Am as calculateVerticalRevealOffset,
  hn as clampEditorPanelWidth,
  Br as clampSwimlaneTitleWidth,
  va as clampTimelineRatio,
  Fo as clampTimelineRatioForHeight,
  qr as clampTimelineZoom,
  cu as compactProvenanceSummary,
  Yc as confirmPendingChange,
  Dl as createEditorReloader,
  rd as createQueuedReviewRequest,
  zc as createSaveQueue,
  Yu as createSegmentAnalysisRequestScope,
  Ym as default,
  lm as derivationRulesWithMissingSlots,
  as as discardPendingChange,
  hu as discoveryCriteria,
  ec as downloadFileNameFromContentDisposition,
  Fl as dualRangeValueFromPointer,
  Li as duplicateIdentityFromResponse,
  ad as duplicateOperationKey,
  ka as editorVisibilityIncludingSegment,
  Tc as expandedSwimlanes,
  hd as extensionOwnedSegmentsModeSwitchPrompt,
  Dc as feedbackFrameTimestamps,
  Pc as feedbackResultMatchesAction,
  Oc as feedbackSelectionPlan,
  Ll as filterDerivedSegments,
  fo as filterEditorSegments,
  nm as filterPerformerSlotOverview,
  Bd as filterSegmentQuickSearch,
  jm as filterSegmentStudioShortcuts,
  Mc as findAdjacentSegmentGroupKey,
  md as findAdjacentShot,
  td as findEditorShortcut,
  ha as findInitialSegmentSelection,
  xl as findNearestSegmentInCurrentSwimlane,
  _r as findNextUnprocessed,
  ud as findPublishedSelectionIdentity,
  mt as findSegmentByStableIdentity,
  Al as findSegmentFromPlayhead,
  Sl as findSegmentNearPlayhead,
  Ec as findSwimlaneRangeSelection,
  To as findSwimlaneSelection,
  Fd as findUniquePerformerSlotAssignment,
  Hr as findUnreviewedSelection,
  fc as focusDialogDefaultButton,
  eo as formatGenderHint,
  gd as frameStepSeconds,
  La as generatePerformerSlotAssignmentRecommendations,
  Au as groupApprovedDraftsForPublishing,
  Gd as groupAutoAssignCandidates,
  Lc as groupIncorrectExamplesByTag,
  ju as groupMaterializationOutputs,
  Sn as groupSegmentsIntoSwimlanes,
  Cc as groupSelectedSwimlanes,
  qo as groupSwimlanesBySegmentGroup,
  Pt as handleModalKey,
  Qa as hasGroupedSwimlanes,
  _n as hasSegmentStudioCapability,
  os as heldTagChangeFor,
  cd as heldTagReady,
  Ji as hideCollectedFeedbackSegments,
  Hi as historyActionsForTarget,
  Lr as incorrectExampleHistoryState,
  Ya as indexPerformerSlotsBySegment,
  Bm as initialReviewFilter,
  Gc as insertSegmentProjection,
  Or as isCurrentEditorRequest,
  cc as isEditableTarget,
  Fn as isEditorHeldByOtherWork,
  _m as isEditorShortcutOwner,
  Kc as isKindRunning,
  Qr as isMissingSlotMapping,
  Xr as isPublishableApprovedDraft,
  Jm as isSaveQueueBusy,
  ys as isSavedDerivationRulePair,
  Ro as isSegmentCreationPending,
  Sm as isSegmentStudioBinRoute,
  vm as isSegmentStudioSegmentsRoute,
  hm as isSegmentStudioSettingsRoute,
  Ur as isTemporarySegment,
  om as layoutDerivationRuleComponent,
  im as layoutDerivationRuleComponents,
  Bc as mergeSegmentsProjection,
  Nd as migrateLegacyBrowseFilter,
  Ra as migrateLegacyBrowseSort,
  Eo as migrateLegacyDiscoveryFilter,
  Mo as migrateLegacyDiscoverySort,
  bc as multiSelectionActionHint,
  cn as normalizeCollapsedSegmentGroups,
  Yr as normalizeDiscoveryIds,
  Gt as normalizeEditorSegmentFilters,
  sn as normalizeGender,
  ji as normalizeReviewFilter,
  _o as normalizeSegmentGroupColor,
  Ta as normalizeSegmentStudioFeatureProfile,
  Fm as normalizeSegmentStudioMode,
  Io as normalizeSegmentStudioPublicMode,
  El as parseEditorLayout,
  Ol as parseHideDerivedSegmentsPreference,
  Pl as parseMergeConfirmationPreference,
  Ca as parsePlaybackShortcutConfig,
  Zl as parseShortcutBindingOverrides,
  Bn as patchPerformerSlotProjection,
  Hm as patchSegmentProjection,
  Qc as pendingChangesReducer,
  Vc as pendingInsertedSegments,
  Vl as percentageSeekTime,
  jd as performInitialSegmentSeek,
  yt as performerOptionId,
  Wr as performerSlotHistoryState,
  Lt as performerSlotLabel,
  Sc as performerSlotPresentation,
  zm as performerSlotStatus,
  Ho as performerSlotStatusFromSegmentSlots,
  Ja as performerSlotsForSegment,
  Ht as provenanceSourceLabel,
  ls as prunePendingChanges,
  dd as queueCreatedSegmentTagChoice,
  ja as rankPerformerOptions,
  Ac as reconcileSegmentGroupKey,
  Hl as reconcileSelectedSegmentIds,
  wu as recyclingBinActionText,
  nc as recyclingBinDeletionPrompt,
  za as recyclingBinDeletionSummary,
  vd as recyclingBinModeSwitchPrompt,
  Gm as removeQueuedReviewsForSegments,
  qm as removeSegmentsProjection,
  Bi as requestedOwnedItemId,
  Ld as requestedSegmentId,
  Bl as resolveEditorSegmentSelection,
  od as resolveQueuedReviewRequest,
  sd as resolveSegmentCreationAction,
  bd as resolveSegmentStudioRoute,
  ed as resolveSegmentStudioShortcuts,
  ns as resolveSegmentTarget,
  am as resolveSelectedDerivationRule,
  Ai as resolveSelectedSegments,
  Ku as restoreDisabledToolbarActionFocus,
  Zu as restorePublishApprovedFocus,
  Wm as restoreSegmentFieldsProjection,
  Vm as restoreSegmentsProjection,
  sm as retagDerivationRuleDraft,
  Jc as retargetPendingChanges,
  ts as revealCollapsedSegmentGroup,
  Un as sameSegmentIdentity,
  rs as savingSegmentIdFrom,
  qa as segmentBadgeStyle,
  sc as segmentGroupEdgeColor,
  Zr as segmentGroupHeaderBackground,
  Ut as segmentGroupKeyForSegment,
  zo as segmentHistoryIdentity,
  Pr as segmentHistoryState,
  pt as segmentIdentity,
  Wa as segmentRailItemStyle,
  Km as segmentStateStyle,
  wm as segmentStudioActionTarget,
  fd as segmentStudioLegacyMode,
  rc as segmentTimelineStyle,
  Ft as segmentsHistoryState,
  ql as selectAllVideoSegmentIds,
  Id as selectedBrowseStates,
  Za as selectedSwimlaneMerge,
  Kr as selectionReferenceForSegment,
  cs as setBackLinkNavigation,
  ss as settlePendingChange,
  pc as sharedPerformerSlotShape,
  yc as sharedTagPerformerSlotShape,
  Kn as shortcutAvailableInMode,
  nd as shortcutBindingDisplayText,
  Dm as shortcutBindingFromEvent,
  Pm as shortcutBindingsOverlap,
  Lm as shortcutModesOverlap,
  Xl as shortcutRequiresSingleSegment,
  yo as shotBoundaryFingerprint,
  gc as shouldAcceptCurrentTagFromEnter,
  mc as shouldDismissPopover,
  Om as shouldExitShortcutCapture,
  Um as shouldHandleEditorShortcut,
  Ju as shouldLoadSegmentAnalysis,
  Zi as shouldReloadAfterSegmentMutation,
  No as shouldRestoreTransitionSelection,
  _d as shouldShowQuickSearchGroups,
  xd as slottedPerformerCriterion,
  Di as splitShortcutCategoriesIntoColumns,
  Qu as startCompletedRunWatch,
  hc as suggestDerivationRuleSlotMappings,
  pr as swimlaneDisplayLabel,
  dc as swimlaneMarkerTop,
  ac as swimlaneStripeBackground,
  ld as tagEditorLockedBySave,
  no as targetsOverlap,
  Tl as timelineContentStyle,
  Ti as timelinePlayheadHorizontalStyle,
  ic as timelineSegmentWidth,
  Nl as timelineTickAlignment,
  Il as timelineTickPosition,
  So as timelineTimePercent,
  vu as toDiscoveryItem,
  Rc as toggleAllCollapsedSegmentGroups,
  Pi as toggledSelectionReviewState,
  Yt as trapModalFocus,
  Yd as tryParseJsonResponseText,
  zl as updateAnchoredSegmentSelection,
  Su as updateDiscoverySelection,
  Gl as updateDualRangeValues,
  _l as updateSegmentCollectionSelection,
  Ul as updateSegmentRangeSelection,
  wa as updateSegmentSelection,
  na as validateDerivationRuleDraft,
  $i as validateSegmentTiming,
  Go as videoPerformerOptions,
  bo as videoPerformerSlotAssignments,
  yd as visibleSegmentStudioSettingsTabs,
  pd as visibleSegmentStudioTabs,
  Xa as visibleVirtualRows,
  Od as withoutSlottedPerformers
};

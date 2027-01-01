import Go from "@cove/runtime/react";
import { createPortal as vl } from "@cove/runtime/react-dom";
import { extensionFetch as _o } from "@cove/runtime/api";
import * as fr from "@cove/runtime/components";
import { formatDuration as Sl, EntityReferenceSelector as pr, useExtensionKeyboardBindings as xl, VideoPlayer as ba, useRegisterExtensionKeyboardActions as ha, getDefaultFilter as va, useListUrlState as Sa, ListPage as xa, formatSegmentRange as Ai, SegmentPreviewMedia as kl, VIDEO_CRITERIA as wl, VIDEO_SORT_OPTIONS as Nl } from "@cove/runtime/components";
import { StepBack as Il, StepForward as Cl, Loader2 as $l } from "@cove/runtime/lucide-react";
const Bo = "com.midnightrider.segment-studio", Tl = "segment-studio-editor", ka = "segment-studio.layout.v1", wn = "segment-studio.operations.v1", wa = "segment-studio.collapsed-segment-groups.v1", Na = "segment-studio.playback-shortcuts.v1", Ia = "segment-studio.timing-clipboard.v1", Ca = "segment-studio.hide-derived-segments.v1", $a = "segment-studio.merge-confirmation.v1", $t = ["unreviewed", "approved", "rejected"], Rl = ["MALE", "FEMALE", "TRANSGENDER_MALE", "TRANSGENDER_FEMALE"], Mi = "(min-width: 1024px) and (min-height: 640px)", Di = "(min-width: 1024px) and (min-height: 900px)", yr = 1e-3, Oi = 15, El = 30, Ta = 12, Et = {
  timelineRatio: 0.45,
  markerRailOpen: !0,
  detailWidth: 352,
  markerRailWidth: 352,
  swimlaneTitleWidth: 256
}, Ko = {
  smallSeekTime: 5,
  mediumSeekTime: 10,
  longSeekTime: 30,
  smallFrameStep: 1,
  mediumFrameStep: 10,
  longFrameStep: 30
}, rn = {
  revision: 0,
  cursorSequence: 0,
  baselineSequence: 0,
  actions: []
};
function Pi(e, t, n) {
  if (!Number.isFinite(e) || t != null && !Number.isFinite(t))
    return { error: "Enter finite start and end times." };
  const o = Number.isFinite(n) && n > 0;
  return e < 0 || o && e > n || t != null && (t < 0 || o && t > n) ? { error: "Timing must stay within the video." } : t != null && t < e ? { error: "End time cannot be before start time." } : { startSec: e, endSec: t };
}
function Ra(e, t = null) {
  const n = e.flatMap((o) => o.markers.map((i) => i.segment));
  return n.find((o) => o.id === t) ?? qr(e, null, 1, !0) ?? n[0] ?? null;
}
function qr(e, t, n, o = !1) {
  var u;
  const i = e.findIndex((m) => m.markers.some((b) => b.segment.id === t));
  if (i < 0) {
    if (!o) return null;
    const m = e.flatMap((b) => b.markers.map((h) => h.segment)).filter((b) => b.reviewState === "unreviewed");
    return n < 0 ? m.at(-1) ?? null : m[0] ?? null;
  }
  const a = e[i], s = a.markers.findIndex((m) => m.segment.id === t);
  if (!o)
    return ((u = (n < 0 ? a.markers.slice(0, s).reverse() : a.markers.slice(s + 1)).find((b) => b.segment.reviewState === "unreviewed")) == null ? void 0 : u.segment) ?? null;
  const l = e.flatMap((m) => m.markers.map((b) => b.segment)), d = l.findIndex((m) => m.id === t);
  return (n < 0 ? l.slice(0, d).reverse() : l.slice(d + 1)).find((m) => m.reviewState === "unreviewed") ?? null;
}
function Al(e, t, n, o = null) {
  var d, c;
  const i = Number(t);
  if (!Number.isFinite(i)) return null;
  const a = e.flatMap((u, m) => u.markers.filter(({ segment: b }) => {
    const h = Number(b.startSec), g = b.endSec == null ? h + El : Number(b.endSec);
    return Number.isFinite(h) && Number.isFinite(g) && g >= h && h <= i + Oi + yr && g >= i - Oi - yr;
  }).map(({ segment: b }) => ({ segment: b, laneIndex: m }))).sort((u, m) => u.laneIndex - m.laneIndex || Math.abs(u.segment.startSec - i) - Math.abs(m.segment.startSec - i) || u.segment.id - m.segment.id);
  if (a.length === 0) return null;
  const s = e.findIndex((u) => u.markers.some((m) => m.segment.id === o));
  if (s < 0) return n < 0 ? a.at(-1).segment : a[0].segment;
  const l = a.filter((u) => u.laneIndex !== s);
  return l.length === 0 ? n < 0 ? a.at(-1).segment : a[0].segment : n < 0 ? ((d = l.findLast((u) => u.laneIndex < s)) == null ? void 0 : d.segment) ?? l.at(-1).segment : ((c = l.find((u) => u.laneIndex > s)) == null ? void 0 : c.segment) ?? l[0].segment;
}
function Ml(e, t, n) {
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
function Zm(e, t = 6) {
  if (!Number.isFinite(e) || e <= 0) return [0];
  const n = Math.max(2, Math.floor(t));
  return Array.from({ length: n }, (o, i) => e * i / (n - 1));
}
function Dl(e) {
  return !Number.isFinite(e) || e <= 0 ? [0] : Array.from({ length: Math.floor(e / 60) + 1 }, (t, n) => n * 60);
}
function eg(e, t = 1, n = 48) {
  return !Number.isFinite(e) || e <= 0 ? Math.max(1, n) : Math.ceil(e / 60) * Math.max(1, n) * Math.max(1, t);
}
function Ol(e, t, n = 1, o = 48) {
  const i = Math.max(1, Math.ceil((Number(e) || 0) / 60)), a = Math.max(1, Number(t) || 0) * Math.max(1, Number(n) || 1);
  return Math.max(1, Math.ceil(i * Math.max(1, o) / a));
}
function Pl(e, t, n = null) {
  return e <= 0 || e >= t - 1 && (n == null || n >= 100) ? "translate-x-0" : "-translate-x-1/2";
}
function Ll(e, t, n) {
  return t <= 1 ? { left: "0%" } : e >= t - 1 && n >= 100 ? { right: "0" } : { left: `${n}%` };
}
function jl(e, t, n, o, i = 160, a = 0) {
  if (!(t > 0) || !(n > o)) return 0;
  const s = Math.max(0, n - i - Math.max(0, Number(a) || 0)), l = i + Math.min(1, Math.max(0, e / t)) * s;
  return Math.min(n - o, Math.max(0, l - o / 2));
}
function Io(e, t) {
  const n = Number(e);
  return t > 0 && Number.isFinite(n) ? Math.min(1, Math.max(0, n / t)) * 100 : 0;
}
function Fl(e, t, n = 10) {
  const o = Io(e, t), i = o / 100;
  return {
    percent: o,
    labelOffsetRem: Math.max(0, Number(n) || 0) * (1 - i)
  };
}
function Li(e, t = !1) {
  return {
    left: t ? `calc(${e.labelOffsetRem}rem + ${e.percent}%)` : `${e.percent}%`,
    transform: "translateX(-50%)"
  };
}
function Gl(e, t = Ta) {
  return {
    width: `${e * 100}%`,
    minWidth: "100%",
    boxSizing: "border-box",
    paddingRight: `${Math.max(0, Number(t) || 0)}px`
  };
}
function Ea(e) {
  const t = Number(e);
  return Number.isFinite(t) ? Math.min(0.7, Math.max(0.25, t)) : Et.timelineRatio;
}
function Co(e, t) {
  const n = Number(e) - Number(t);
  return Math.min(560, Math.max(240, Number.isFinite(n) ? n : 560));
}
function Sn(e, t = 560) {
  return typeof e != "number" || !Number.isFinite(e) ? Et.detailWidth : Math.min(Co(t, 0), Math.max(240, e));
}
function Br(e, t = 400) {
  return typeof e != "number" || !Number.isFinite(e) ? Et.swimlaneTitleWidth : Math.min(Math.max(160, t), Math.max(160, e));
}
function _l(e) {
  return e > 0 ? Math.min(400, Math.max(160, e - 320)) : 400;
}
function Uo(e) {
  const t = Math.max(1, Number(e) - 12);
  if (t < 480) return { minimum: Et.timelineRatio, maximum: Et.timelineRatio };
  const n = Math.max(0.25, 224 / t), o = Math.min(0.7, 1 - 256 / t);
  return { minimum: n, maximum: Math.max(n, o) };
}
function zo(e, t) {
  const n = Ea(e);
  if (!(t > 0)) return n;
  const o = Uo(t);
  return Math.min(o.maximum, Math.max(o.minimum, n));
}
function Bl(e) {
  if (!e) return { ...Et };
  try {
    const t = JSON.parse(e), n = t == null ? void 0 : t.timelineRatio;
    return {
      timelineRatio: typeof n == "number" && Number.isFinite(n) ? Ea(n) : Et.timelineRatio,
      markerRailOpen: typeof (t == null ? void 0 : t.markerRailOpen) == "boolean" ? t.markerRailOpen : !0,
      detailWidth: Sn(t == null ? void 0 : t.detailWidth),
      markerRailWidth: Sn(t == null ? void 0 : t.markerRailWidth),
      swimlaneTitleWidth: Br(t == null ? void 0 : t.swimlaneTitleWidth)
    };
  } catch {
    return { ...Et };
  }
}
function Kl(e, t, n) {
  return n > 0 ? zo((t + n - e) / n, n) : Et.timelineRatio;
}
function tg(e, t, n, o, i = 2) {
  const a = Math.max(0, Number(i) || 0);
  return e < n + a ? e - n - a : t > o - a ? t - o + a : 0;
}
function Ul(e, t, n, o = null) {
  var d;
  const i = [...e].sort((c, u) => c.startSec - u.startSec || c.id - u.id), a = i.findIndex((c) => c.id === o), s = Number((d = i[a]) == null ? void 0 : d.startSec), l = Number(t);
  return a >= 0 && Number.isFinite(s) && Number.isFinite(l) && Math.abs(s - l) <= yr ? i[a + (n < 0 ? -1 : 1)] ?? null : n < 0 ? i.findLast((c) => c.startSec < l) ?? null : i.find((c) => c.startSec > l) ?? null;
}
function Lr(e, t, n, o) {
  return e === t && n === o;
}
function zl({ beginRequest: e, fetchDetail: t, isCurrent: n, isSameVideo: o }) {
  let i = null, a = null;
  return function({ onLoaded: l, onError: d, prepare: c = null }) {
    const u = e(), m = (async () => {
      try {
        const b = await t(u);
        if (n(u)) {
          const h = c ? c(b, u) : b;
          return l(h), h;
        }
      } catch (b) {
        if (n(u))
          return d(b), null;
      }
      return o(u) && i !== m && a.videoId === u.videoId ? i : null;
    })();
    return i = m, a = u, m;
  };
}
const jn = "__segment-studio-cleared-selection__";
function Hl(e) {
  return e === "true";
}
function ql(e) {
  return e !== "false";
}
function Aa() {
  try {
    return ql(window.localStorage.getItem($a));
  } catch {
    return !0;
  }
}
function Ma(e) {
  try {
    window.localStorage.setItem($a, String(!!e));
  } catch {
  }
}
function Zr(e) {
  return !e.published && e.reviewState === "approved" && !e.isDerived;
}
function Wl(e, t) {
  return t ? e.filter((n) => !n.isDerived) : e;
}
function jt(e = {}) {
  const t = $t.filter((u) => Array.isArray(e.reviewStates) ? e.reviewStates.includes(u) : !0), n = Number(e.performerId), o = Number(e.tagId), i = Number(e.segmentGroupId), a = e.segmentGroupId === "ungrouped" ? "ungrouped" : i > 0 ? i : null, s = String(e.sourceKey || "").trim() || null, l = (u, m) => {
    const b = Number(u);
    return Number.isFinite(b) ? Math.min(1, Math.max(0, b)) : m;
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
function vo(e, t, n, o = !1, i = []) {
  var c, u;
  const a = jt(n), s = a.performerId == null ? null : new Set((t || []).filter((m) => Number(m.performerId) === a.performerId).map((m) => m.segmentId)), l = new Set((i || []).flatMap((m) => m.tags || []).map((m) => Number(m.tagId))), d = a.segmentGroupId == null || a.segmentGroupId === "ungrouped" ? null : new Set(((u = (c = (i || []).find((m) => Number(m.id) === a.segmentGroupId)) == null ? void 0 : c.tags) == null ? void 0 : u.map((m) => Number(m.tagId))) || []);
  return Wl(e || [], o).filter((m) => {
    if (m.reviewState != null && !a.reviewStates.includes(m.reviewState) || s && !s.has(m.id) || a.tagId != null && Number(m.tagId) !== a.tagId || d && !d.has(Number(m.tagId)) || a.segmentGroupId === "ungrouped" && l.has(Number(m.tagId)) || a.sourceKey != null && m.sourceKey !== a.sourceKey) return !1;
    const b = Number(m.confidence);
    return m.confidence == null || !Number.isFinite(b) ? a.includeUnscored : b >= a.confidenceMin && b <= a.confidenceMax;
  });
}
function Da(e, t, n, o = !1, i = []) {
  var l;
  const a = jt(n);
  if (!e) return { filters: a, hideDerivedSegments: o };
  if (a.reviewStates.includes(e.reviewState) || (a.reviewStates = jt({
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
    filters: jt(a),
    hideDerivedSegments: o && !e.isDerived
  };
}
function Vl(e, t = !1) {
  const n = jt(e);
  return +(n.reviewStates.length !== $t.length) + +(n.performerId != null) + +(n.tagId != null) + +(n.segmentGroupId != null) + +(n.sourceKey != null) + +(n.confidenceMin > 0 || n.confidenceMax < 1) + +!n.includeUnscored + Number(t);
}
function Jl(e, t, n) {
  const o = Number(e), i = Number(t), a = Number(n);
  return !Number.isFinite(o) || !Number.isFinite(i) || !(a > 0) ? 0 : Math.round(Math.min(1, Math.max(0, (o - i) / a)) * 100) / 100;
}
function Yl(e, t, n, o) {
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
function Ql(e, t, n = null, o = {}) {
  if (t === jn) return null;
  const i = t ?? n, a = (e || []).flatMap((s) => (s.markers || []).map((l) => l.segment)).find((s) => s.id === i);
  if (a) return a;
  if (o.reference) {
    const s = o.visibleLanes ?? e, l = s.flatMap((u) => (u.markers || []).map((m) => m.segment)), d = l.find((u) => u.id === o.reference.id);
    if (d) return d;
    const c = Xl(
      e,
      s,
      l,
      o.reference,
      o.referenceLanes
    );
    return Ur(c.lanes, o.reference, { removedIds: c.removedIds });
  }
  return Ra(e);
}
function Xl(e, t, n, o, i) {
  const a = { lanes: t, removedIds: [] };
  if (!i || (e || []).some((m) => m.key === o.laneKey)) return a;
  const s = new Map(i.map((m, b) => [m.key, b])), l = s.get(o.laneKey);
  if (l == null) return a;
  const d = new Set(n.map((m) => m.id)), c = (i[l].markers || []).filter(({ segment: m }) => m && !d.has(m.id)), u = t.reduce((m, b, h) => (s.get(b.key) ?? 1 / 0) < l ? h + 1 : m, 0);
  return {
    lanes: [
      ...t.slice(0, u),
      { key: o.laneKey, markers: c },
      ...t.slice(u)
    ],
    removedIds: c.map(({ segment: m }) => m.id)
  };
}
function Oa(e, t, n, o = !1) {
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
function Zl(e, t, n) {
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
function ed(e, t, n, o, i = !1) {
  const a = [...new Set((o || []).filter((c) => c != null))], s = a.indexOf(t), l = a.indexOf(n);
  if (s < 0 || l < 0)
    return Oa(e, t, n, i);
  const d = a.slice(Math.min(s, l), Math.max(s, l) + 1);
  return {
    selectedSegmentIds: i ? [.../* @__PURE__ */ new Set([...e || [], ...d])] : d,
    activeSegmentId: n
  };
}
function td(e, t, n = null, o = !1) {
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
      ...ed(m, s, t, u, !0),
      anchorSegmentId: s,
      rangeBaseSegmentIds: m
    };
  }
  const d = Oa(i, a, t, o);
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
function nd(e, t, n) {
  const o = [...new Set((t || []).filter((s) => s != null))], i = new Set(o), a = [...new Set((e || []).filter((s) => i.has(s)))];
  return n != null && i.has(n) && !a.includes(n) && a.push(n), a.length === 0 && (e || []).length > 0 && o.length > 0 && a.push(o[0]), a;
}
function rd(e) {
  return [...new Set((e || []).map((t) => t.id).filter((t) => t != null))];
}
function un(e, t) {
  const n = Number(e == null ? void 0 : e.startSec) || 0, o = Math.max(n, Number((e == null ? void 0 : e.endSec) ?? n) || n), i = Number(t == null ? void 0 : t.startSec) || 0, a = Math.max(i, Number((t == null ? void 0 : t.endSec) ?? i) || i);
  return a < n ? n - a : i > o ? i - o : 0;
}
function ji(e, t, n, o = () => !0) {
  const i = t.anchor ?? t;
  return (e || []).map((a) => a.segment).filter((a) => a && !n.has(a.id) && o(a)).sort((a, s) => un(t, a) - un(t, s) || un(i, a) - un(i, s) || Math.abs(Number(a.startSec) - Number(i.startSec)) - Math.abs(Number(s.startSec) - Number(i.startSec)) || Number(a.startSec) - Number(s.startSec) || Number(a.id) - Number(s.id))[0] ?? null;
}
function $o(e, t) {
  return ((e == null ? void 0 : e.markers) || []).map((n) => n.segment).filter((n) => n && !t.has(n.id));
}
function So(e) {
  return e.reviewState === "unreviewed";
}
function Fi(e, t) {
  const n = Number(e.startSec) || 0;
  return n !== t.startSec ? n > t.startSec : Number(e.id) > Number(t.id);
}
function Gi(e, t, n, o, i) {
  var s;
  return t < 0 ? ji(e.flatMap((l) => l.markers || []), n, o, i) : ((s = e.map((l, d) => ({ index: d, found: ji(l.markers, n, o, i) })).filter(({ found: l }) => l).sort((l, d) => Math.abs(l.index - t) - Math.abs(d.index - t) || un(n, l.found) - un(n, d.found) || un(n.anchor ?? n, l.found) - un(n.anchor ?? n, d.found) || +(l.index < t) - +(d.index < t) || l.index - d.index)[0]) == null ? void 0 : s.found) ?? null;
}
function od(e, t, n) {
  if ($o(e, n).length > 0) return t;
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
    const l = { markers: o.flatMap((c) => c.markers || []) }, d = $o(l, i);
    return d.find(So) ?? d[0] ?? null;
  }
  i.add(t.id);
  const a = o.findIndex((l) => l.key === t.laneKey);
  if (a >= 0) {
    const l = $o(o[a], i).filter(So), d = l.find((u) => Fi(u, t));
    if (d) return d;
    const c = l.filter((u) => !Fi(u, t)).at(-1);
    if (c) return c;
  }
  const s = od(o[a], t, i);
  return Gi(o, a, s, i, So) ?? Gi(o, a, s, i, () => !0);
}
function id(e, t) {
  const n = Math.max(0, Number(e) || 0), o = Math.min(9, Math.max(0, Math.trunc(Number(t) || 0)));
  return n * o / 10;
}
function _i(e, t) {
  const n = new Map((e || []).map((o) => [o.id, o]));
  return [...new Set(t || [])].map((o) => n.get(o)).filter(Boolean);
}
function ad() {
  try {
    return Hl(window.localStorage.getItem(Ca));
  } catch {
    return !1;
  }
}
function sd(e) {
  try {
    window.localStorage.setItem(Ca, String(!!e));
  } catch {
  }
}
const vr = [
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
], ld = /* @__PURE__ */ new Set([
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
function dd(e) {
  return ld.has(e);
}
function Pa(e) {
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
function cd(e) {
  try {
    const t = typeof e == "string" ? JSON.parse(e || "{}") : e;
    if (!t || typeof t != "object" || Array.isArray(t)) return {};
    const n = new Set(vr.map((o) => o.id));
    return Object.fromEntries(Object.entries(t).filter(([o, i]) => n.has(o) && Array.isArray(i)).map(([o, i]) => [o, i.slice(0, 4).map(Pa).filter(Boolean)]));
  } catch {
    return {};
  }
}
function ud(e = {}) {
  const t = cd(e);
  return vr.map((n) => ({
    ...n,
    bindings: Object.hasOwn(t, n.id) ? t[n.id] : n.bindings
  }));
}
function Bi(e, t = 2) {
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
function ng(e) {
  const t = String(e.key || "");
  return !t || ["Control", "Shift", "Alt", "Meta", "Escape"].includes(t) ? null : Pa({
    key: t,
    code: e.code,
    ctrl: e.ctrlKey,
    alt: e.altKey,
    shift: e.shiftKey,
    meta: e.metaKey
  });
}
function rg(e) {
  return e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey;
}
function To(e, t) {
  const n = String(e.key || "").toLowerCase(), o = t.key.toLowerCase(), i = t.code && String(e.code || "").toLowerCase() === t.code.toLowerCase();
  if (n !== o && !i) return !1;
  const a = "+_?:<>".includes(t.key);
  return (t.platform ? !!e.ctrlKey != !!e.metaKey : !!e.ctrlKey == !!t.ctrl && !!e.metaKey == !!t.meta) && !!e.altKey == !!t.alt && (a && !t.shift ? !0 : !!e.shiftKey == !!t.shift);
}
function Ki(e, t) {
  const n = {
    comma: [",", "<"],
    period: [".", ">"]
  }[String(e || "").toLowerCase()];
  return !!(n != null && n.includes(String(t || "").toLowerCase()));
}
function og(e, t) {
  if (!e || !t) return !1;
  const n = String(e.key).toLowerCase() === String(t.key).toLowerCase(), o = e.code && t.code && String(e.code).toLowerCase() === String(t.code).toLowerCase(), i = Ki(e.code, t.key), a = Ki(t.code, e.key);
  if (!n && !o && !i && !a) return !1;
  const s = i ? t.key : e.key, l = i ? e.code : a ? t.code : o ? e.code : e.code || t.code;
  for (const d of [!1, !0])
    for (const c of [!1, !0])
      for (const u of [!1, !0])
        for (const m of [!1, !0]) {
          const b = {
            key: s,
            code: l,
            ctrlKey: d,
            metaKey: c,
            altKey: u,
            shiftKey: m
          };
          if (To(b, e) && To(b, t)) return !0;
        }
  return !1;
}
function Bn(e, t = !1) {
  return (!e.reviewOnly || t) && (!e.basicOnly || !t);
}
function ig(e, t) {
  return [!1, !0].some((n) => Bn(e, n) && Bn(t, n));
}
function md(e, t = !1, n = {}) {
  return ud(n).find((o) => Bn(o, t) && o.bindings.some((i) => To(e, i))) || null;
}
function La(e) {
  return e.label ? e.label : [
    e.platform ? "Ctrl/Cmd" : e.ctrl ? "Ctrl" : null,
    e.alt ? "Alt" : null,
    e.shift ? "Shift" : null,
    e.meta ? "Meta" : null,
    e.key === " " ? "Space" : e.key
  ].filter(Boolean).join("+");
}
function gd(e, t = !1) {
  return t ? "Press keys…" : e.bindings.length ? e.bindings.map(La).join(" / ") : "Unassigned";
}
function ag(e, t) {
  const n = String(t || "").trim().toLowerCase();
  return n ? e.filter((o) => [o.description, o.category, gd(o)].some((i) => String(i || "").toLowerCase().includes(n))) : e;
}
function sg(e) {
  return e === "review" ? "review" : "editor";
}
function ut(e, { itemId: t = null, nativeSegmentId: n = null } = {}) {
  if (t != null) {
    const o = (e || []).find((i) => i.itemId === t);
    if (o) return o;
  }
  return n == null ? null : (e || []).find((o) => o.nativeSegmentId === n) || null;
}
function Ui(e, t) {
  return (e || []).length > 0 && e.every((n) => n.reviewState === t) ? "unreviewed" : t;
}
function fd(e, t, n) {
  const o = t.map(({ id: a, itemId: s, nativeSegmentId: l }) => ({
    id: a,
    itemId: s,
    nativeSegmentId: l
  })), i = o.find((a) => a.id === (n == null ? void 0 : n.id)) || o[0] || null;
  return { requestedState: e, identities: o, activeIdentity: i };
}
function pd(e, t) {
  var o;
  if (!((o = e == null ? void 0 : e.identities) != null && o.length)) return null;
  const n = e.identities.map((i) => ut(t, i)).filter(Boolean);
  return n.length === 0 ? null : {
    requestedState: e.requestedState,
    selectedSegments: n,
    selectedSegment: ut(t, e.activeIdentity) || n[0]
  };
}
function yd(e, t) {
  return (e == null ? void 0 : e.itemId) != null && (t == null ? void 0 : t.itemId) != null ? e.itemId === t.itemId : (e == null ? void 0 : e.nativeSegmentId) != null && (t == null ? void 0 : t.nativeSegmentId) != null ? e.nativeSegmentId === t.nativeSegmentId : (e == null ? void 0 : e.id) != null && (t == null ? void 0 : t.id) != null && e.id === t.id;
}
function lg(e, t) {
  return (e || []).filter((n) => !n.identities.some((o) => (t || []).some((i) => yd(o, i))));
}
function zi(e, t) {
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
function bd(e, t, n, o) {
  const i = n ? o : "in-place";
  return t != null && t.published ? `duplicate-native:${e}:${t.nativeSegmentId ?? t.id}:${t.updatedAt}:${i}` : `duplicate-draft:${e}:${t == null ? void 0 : t.itemId}:${t == null ? void 0 : t.revision}:${i}`;
}
function hd(e, t, n = null) {
  const o = Number(n);
  if (n != null && Number.isInteger(o) && o > 0)
    return { kind: "create", tagId: o, openTagEditor: !1 };
  const i = Number(t == null ? void 0 : t.tagId);
  return Number.isInteger(i) && i > 0 ? { kind: "create", tagId: i, openTagEditor: !0 } : (e || []).length === 0 ? { kind: "choose-tag" } : { kind: "invalid-selection" };
}
function vd(e, t, n) {
  return e != null && (n == null || t !== n);
}
function Sd(e, t, n, o = null) {
  if (n === t.tagId) return null;
  const i = (e == null ? void 0 : e.segmentId) === t.id ? e : null;
  return {
    segmentId: t.id,
    tagId: n,
    tagName: o || ((i == null ? void 0 : i.tagId) === n ? i.tagName : null)
  };
}
function xd({ tagEditing: e, selectedSegmentIds: t, activeSegmentId: n }, o) {
  return !(e && n === o && (t == null ? void 0 : t.length) === 1 && t[0] === o);
}
function Ro(e, t) {
  return e === t;
}
function kd(e, t, n) {
  const o = (e || []).find((i) => i.id === t);
  return (o == null ? void 0 : o.itemId) == null ? null : (n || []).find((i) => i.itemId === o.itemId) || null;
}
function wd(e, t, n) {
  const o = [...e || []].sort((i, a) => i.startSec - a.startSec || i.id - a.id);
  return n < 0 ? o.filter((i) => i.startSec < t - yr).at(-1) || null : o.find((i) => i.startSec > t + yr) || null;
}
function xo(e) {
  return [...e || []].sort((t, n) => t.startSec - n.startSec || t.id - n.id).map((t) => `${t.id}:${t.revision}`).join(",");
}
function Hi(e) {
  const t = e && typeof e == "object" ? e : {};
  return {
    query: typeof t.query == "string" ? t.query : "",
    reviewState: $t.includes(t.reviewState) ? t.reviewState : "all",
    sort: ["default", "time", "updated"].includes(t.sort) ? t.sort : "default",
    direction: t.direction === "desc" ? "desc" : "asc",
    page: Math.max(1, Number(t.page) || 1),
    perPage: Math.min(100, Math.max(1, Number(t.perPage) || 24))
  };
}
function dg(e, t = null, n = !1) {
  const o = Hi(n ? {} : e);
  return t ? { ...o, videoId: t } : o;
}
function Ln(e, t, n, o) {
  const i = Number(e);
  return Number.isFinite(i) ? Math.min(o, Math.max(n, i)) : t;
}
function ja(e) {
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
    return { ...Ko };
  }
}
function Nd(e, t = 30) {
  const n = Number(t);
  return Number(e) / (Number.isFinite(n) && n > 0 ? n : 30);
}
function Fa() {
  try {
    return ja(window.localStorage.getItem(Na));
  } catch {
    return { ...Ko };
  }
}
function qi(e) {
  const t = ja(JSON.stringify(e));
  try {
    window.localStorage.setItem(Na, JSON.stringify(t));
  } catch {
  }
  return t;
}
const on = Object.freeze({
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
function Eo(e) {
  return e === "full" || e === "review" ? "full" : "basic";
}
function Ga(e) {
  const t = (e == null ? void 0 : e.schemaVersion) === 1, n = (e == null ? void 0 : e.requestedMode) === "basic" || (e == null ? void 0 : e.requestedMode) === "full" || (e == null ? void 0 : e.requestedMode) === "editor" || (e == null ? void 0 : e.requestedMode) === "review", o = (e == null ? void 0 : e.effectiveMode) === "basic" || (e == null ? void 0 : e.effectiveMode) === "full" || (e == null ? void 0 : e.effectiveMode) === "editor" || (e == null ? void 0 : e.effectiveMode) === "review", i = t && n && o;
  return {
    schemaVersion: i ? 1 : 0,
    requestedMode: i ? Eo(e.requestedMode) : "basic",
    effectiveMode: i ? Eo(e.effectiveMode) : "basic",
    legacyCompatibilityRequired: i && e.legacyCompatibilityRequired === !0,
    capabilities: i && Array.isArray(e.capabilities) ? [...new Set(e.capabilities.filter((a) => typeof a == "string"))] : []
  };
}
function Kn(e, t) {
  return Array.isArray(e == null ? void 0 : e.capabilities) && e.capabilities.includes(t);
}
function Id(e) {
  return (e == null ? void 0 : e.effectiveMode) === "full" ? "review" : "editor";
}
function Cd(e) {
  const t = [];
  return Kn(e, on.navigationVideos) && t.push({ key: "videos", label: "Videos", href: "/segment-studio", route: { page: "segment-studio" } }), Kn(e, on.navigationSegmentInventory) && t.push({ key: "segments", label: "Segments", href: "/segment-studio/segments", route: { page: "segment-studio", slug: "segments" } }), t;
}
function $d(e) {
  return [
    ["general", "General", on.settingsGeneral],
    ["shortcuts", "Shortcuts", on.settingsShortcuts],
    ["performer-slots", "Performer slots", on.settingsPerformerSlots],
    ["derivation", "Derivation", on.settingsDerivation]
  ].filter(([, , n]) => Kn(e, n)).map(([n, o]) => [n, o]);
}
function Td(e, t) {
  return e === "segments" && !Kn(
    t,
    on.navigationSegmentInventory
  ) || e === "bin" && !Kn(
    t,
    on.recyclingBinView
  ) ? "videos" : e;
}
function Rd(e) {
  const t = Number(e), n = Number.isFinite(t) && t >= 0 ? Math.trunc(t) : 0;
  if (n === 0)
    return `Basic mode hides Full-only expanded metadata, including review, lineage, derivation, and performer slots.

Nothing will be deleted. Hidden metadata will reappear when you return to Full mode.`;
  const o = n === 1;
  return `You have ${n} extension-owned ${o ? "segment" : "segments"}. Basic mode only shows Cove's native segments. If you proceed, ${o ? "this segment" : "these segments"} will be hidden.

Full-only expanded metadata, including review, lineage, derivation, and performer slots, will also be hidden. Nothing will be deleted. The hidden ${o ? "segment" : "segments"} and metadata will reappear when you return to Full mode.`;
}
function Ed(e, t = 0) {
  const n = Number(e), o = Number.isFinite(n) && n >= 0 ? Math.trunc(n) : 0, i = Number(t), a = Number.isFinite(i) && i >= 0 ? Math.trunc(i) : 0, s = a > 0 ? `

${a} collected incorrect ${a === 1 ? "example remains" : "examples remain"} protected and manageable after the switch.` : "";
  return o === 0 ? `Switching to Full mode clears Basic undo history because Full uses a separate history workflow.${s}

Switch to Full mode and clear Basic undo history?` : `The recycling bin contains ${o} unprotected ${o === 1 ? "segment" : "segments"}. ${o === 1 ? "It" : "They"} must be permanently removed before switching. Basic undo history will also be cleared because Full uses a separate history workflow.${s}

Remove the unprotected ${o === 1 ? "segment" : "segments"}, clear Basic undo history, and switch to Full mode? This cannot be undone.`;
}
const ur = {
  resetKey: "segment-studio-browse",
  defaultFilter: { page: 1, perPage: 24, sort: "video_updated_at", direction: "desc" },
  defaultObjectFilter: {},
  defaultDisplayMode: "grid",
  allowedDisplayModes: ["grid"]
}, Ad = [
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
function _a(e) {
  return (e == null ? void 0 : e.sort) === "default" ? { ...e, sort: ur.defaultFilter.sort } : e;
}
const Wi = [
  { id: "activities", label: "Tags", type: "multiId", entityType: "tags", filterKey: "activitiesCriterion", modifiers: ["INCLUDES"] },
  { id: "reviewState", label: "Review State", type: "enum", filterKey: "reviewStateCriterion", modifiers: ["EQUALS"], options: $t.map((e) => ({ value: e, label: e[0].toUpperCase() + e.slice(1) })) }
], Kt = "slottedPerformerCriterion", Sr = "slotCriterion", Gn = "*", Ba = "unassignedSlotCriterion", xn = "_filterExpression";
function Md(e, t = {}, n = []) {
  const o = n.filter((a) => a.type !== "related"), i = new Map((e || []).filter((a) => a.key !== Gn).map((a) => [a.key, a.label]));
  for (const a of Dd(t)) a !== Gn && !i.has(a) && i.set(a, a);
  return {
    id: "slottedPerformer",
    label: "Slotted Performer",
    type: "related",
    entityType: "performers",
    filterKey: Kt,
    category: "related",
    supportsDistinctSiblingMatches: !0,
    relatedCriteria: () => o,
    relatedContextCriteria: [
      {
        id: "slot",
        label: "Slot",
        type: "enum",
        filterKey: Sr,
        modifiers: ["EQUALS"],
        options: [{ value: Gn, label: "Any" }, ...[...i].map(([a, s]) => ({ value: a, label: s }))]
      },
      { id: "specificPerformer", label: "Specific Performer", type: "multiId", entityType: "performers", filterKey: "performerIdsCriterion", modifiers: ["INCLUDES", "EXCLUDES"] },
      { id: "ageAtVideoDate", label: "Age (then)", type: "number", filterKey: "ageAtHostDateCriterion" },
      { id: "performerOccurrenceTags", label: "Occurrence Tags", type: "multiId", entityType: "tags", filterKey: "performerOccurrenceTagsCriterion" },
      { id: "unassignedSlot", label: "Unassigned Slot", type: "bool", filterKey: Ba }
    ],
    relatedResultLabel: "segments"
  };
}
function Dd(e) {
  const t = [], n = (o) => {
    var a, s, l;
    if (!o || typeof o != "object") return;
    const i = (s = (a = o[Kt]) == null ? void 0 : a[Sr]) == null ? void 0 : s.value;
    typeof i == "string" && t.push(i);
    for (const d of ((l = o[xn]) == null ? void 0 : l.children) || o.children || []) n(d.filter || d.group);
  };
  return n(e), t;
}
function Od(e, t) {
  return {
    [Sr]: { modifier: "EQUALS", value: e },
    performerIdsCriterion: { modifier: "INCLUDES", value: t }
  };
}
function Pd(e, t) {
  const n = Ha(e.performersCriterion, e.performerId), o = e.slots !== void 0;
  if (!n.length && e.performersCriterion === void 0 && e.performerId === void 0 && !o || o && !t) return e;
  const i = { ...e };
  delete i.performersCriterion, delete i.performerId, delete i.slots;
  const a = jd(e.slots), s = new Map((t || []).flatMap((d) => (d.slotDefinitionIds || []).map((c) => [String(c), d.key]))), l = Object.entries(a.values).map(([d, c]) => Od(s.get(String(d)) ?? Gn, [Number(c)]));
  if (n.length && l.push({ [Sr]: { modifier: "EQUALS", value: Gn }, performerIdsCriterion: { modifier: "INCLUDES", value: n } }), l.length === 1 && i[Kt] === void 0) i[Kt] = l[0];
  else if (l.length) {
    const d = l.slice(0, Object.keys(a.values).length).map((m) => ({ filter: { [Kt]: m } })), c = d.length > 1 ? [{ group: { operator: "AND", relatedScope: { filterKey: Kt, matchMode: "distinct" }, children: d } }] : d;
    n.length && c.push({ filter: { [Kt]: l.at(-1) } });
    const u = [...i[xn] ? [{ group: i[xn] }] : [], ...c];
    i[xn] = u.length === 1 && u[0].group ? u[0].group : { operator: "AND", children: u };
  }
  return a.activityTagId && i.activitiesCriterion === void 0 && i.activityId === void 0 && (i.activitiesCriterion = { modifier: "INCLUDES", value: [a.activityTagId] }), i;
}
function Ld(e) {
  const t = String(e || "").split(",").filter((n) => $t.includes(n));
  return t.length === 0 ? [...$t] : [...new Set(t)];
}
function jd(e) {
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
function Ao(e) {
  return Array.isArray(e) ? e.map(Ao) : !e || typeof e != "object" ? e : Object.fromEntries(Object.entries(e).filter(([t]) => !t.startsWith("_")).map(([t, n]) => [
    t,
    t === "modifier" && typeof n == "string" && /^[A-Z_]+$/.test(n) ? n.toLowerCase().replace(/_([a-z])/g, (o, i) => i.toUpperCase()) : Ao(n)
  ]));
}
function Fd(e) {
  var l, d;
  if (!e || typeof e != "object") return null;
  const { [Ba]: t, [Sr]: n, ...o } = e, i = typeof (n == null ? void 0 : n.value) == "string" && n.value ? n.value : Gn, a = typeof (t == null ? void 0 : t.value) == "boolean" ? t.value : null, s = o._matchAll === !0 || !!((d = (l = o.findFilter) == null ? void 0 : l.q) != null && d.trim()) || Object.keys(o.objectFilter || {}).length > 0 || o.performerIdsCriterion !== void 0 || o.ageAtHostDateCriterion !== void 0 || o.performerOccurrenceTagsCriterion !== void 0;
  return !s && a === null && !n ? null : { role: i, performers: s || a === null ? Ao(o) : null, unassigned: a };
}
function Ka(e, { legacyStates: t = !1 } = {}) {
  var o, i;
  const n = $t.includes((o = e.reviewStateCriterion) == null ? void 0 : o.value) ? [e.reviewStateCriterion.value] : t && e.states ? Ld(e.states) : [];
  return {
    activityTagIds: Ha(e.activitiesCriterion, e.activityId),
    includeActivitySubtags: ((i = e.activitiesCriterion) == null ? void 0 : i.depth) === -1,
    reviewStates: n,
    slottedPerformer: Fd(e[Kt])
  };
}
function Ua(e) {
  if (!e || typeof e != "object" || !Array.isArray(e.children)) return null;
  const t = e.children.flatMap((n) => {
    if (n != null && n.group) {
      const o = Ua(n.group);
      return o ? [{ group: o }] : [];
    }
    return n != null && n.filter && typeof n.filter == "object" ? [{ filter: Ka(n.filter) }] : [];
  });
  return t.length ? e._semanticNone ? { operator: "NOT", children: t.length === 1 ? t : [{ group: { operator: "OR", children: t } }] } : {
    operator: ["OR", "NOT", "JUST_ONE"].includes(e.operator) ? e.operator : "AND",
    ...e.relatedScope ? { relatedScope: e.relatedScope } : {},
    ...e.distinctRelatedMatches === !0 ? { distinctRelatedMatches: !0 } : {},
    children: t
  } : null;
}
const Gd = 100;
function _d(e, t) {
  const n = Ua(t[xn]), o = _a(e).sort || ur.defaultFilter.sort;
  return {
    query: String(e.q || "").trim() || null,
    ...Ka(t, { legacyStates: !0 }),
    ...n ? { filterExpression: n } : {},
    page: Math.max(1, Number(e.page) || 1),
    // The server returns at most this many; asking for more would misplace every later page.
    perPage: Math.min(Gd, Math.max(1, Number(e.perPage) || 24)),
    sort: o,
    direction: e.direction || "desc",
    ...o === "random" && Number.isInteger(e.seed) && e.seed > 0 && e.seed <= 2147483647 ? { seed: e.seed } : {}
  };
}
const Bd = -1;
function Kd(e) {
  const { page: t, perPage: n, sort: o, direction: i, seed: a, ...s } = e;
  return JSON.stringify(s);
}
function Ud(e, t, n) {
  if (e.key !== t) return !1;
  const o = (n.page - 1) * n.perPage;
  return o < e.total && o + n.perPage !== e.total;
}
function zd(e, t, n) {
  var s;
  const o = n.totalCount ?? n.total ?? 0;
  if (o !== Bd) return { total: o, counted: { key: t, total: o }, recount: !1 };
  const i = ((s = n.items) == null ? void 0 : s.length) ?? 0;
  if (i === 0 && n.page > 1) return { total: e.total, counted: { key: null, total: e.total }, recount: !0 };
  const a = (n.page - 1) * n.perPage + i;
  return i < n.perPage ? { total: a, counted: { key: t, total: a }, recount: !1 } : a > e.total ? { total: a, counted: { key: null, total: e.total }, recount: !0 } : { total: e.total, counted: e, recount: !1 };
}
function Hd(e) {
  const { [Kt]: t, [xn]: n, ...o } = e, i = za(n);
  return i ? { ...o, [xn]: i } : o;
}
function za(e) {
  if (!e || typeof e != "object" || !Array.isArray(e.children)) return null;
  const t = e.children.flatMap((i) => {
    if (i != null && i.group) {
      const l = za(i.group);
      return l ? [{ ...i, group: l }] : [];
    }
    if (!(i != null && i.filter) || typeof i.filter != "object") return [];
    const { [Kt]: a, ...s } = i.filter;
    return Object.keys(s).length ? [{ ...i, filter: s }] : [];
  });
  if (!t.length) return null;
  const { relatedScope: n, ...o } = e;
  return { ...o, ...n && n.filterKey !== Kt ? { relatedScope: n } : {}, children: t };
}
function Ha(e, t) {
  const n = Array.isArray(e == null ? void 0 : e.value) ? e.value : [t];
  return [...new Set(n.map(Number).filter((o) => Number.isInteger(o) && o > 0))];
}
function qa(e) {
  return e.published === !1 && e.itemId != null ? `/segment-studio/${e.videoId}?item=${encodeURIComponent(e.itemId)}` : `/segment-studio/${e.videoId}?segment=${encodeURIComponent(e.segmentId ?? e.id)}`;
}
function qd(e) {
  const t = Number(e.startSec);
  return Number.isFinite(t) && t > 0 ? `/video/${e.videoId}?t=${encodeURIComponent(t)}` : `/video/${e.videoId}`;
}
function Wd(e) {
  var i;
  const t = Number(e.startSec) || 0, n = Number(e.endSec);
  if (e.endSec != null && Number.isFinite(n)) return Math.max(t, n);
  const o = Number((i = e.videoFile) == null ? void 0 : i.duration);
  return Number.isFinite(o) && o > t ? o : t + 1e-3;
}
function Vd(e = typeof window > "u" ? "" : window.location.search) {
  const t = Number(new URLSearchParams(e).get("segment"));
  return Number.isInteger(t) && t > 0 ? t : null;
}
function Vi(e = typeof window > "u" ? "" : window.location.search) {
  const t = Number(new URLSearchParams(e).get("item"));
  return Number.isInteger(t) && t > 0 ? t : null;
}
function Jd(e, t, n) {
  if (typeof n != "function" || e == null) return !1;
  const o = (t || []).find((i) => i.id === e);
  return o ? (n(o.startSec, !1), !0) : !1;
}
function yt(e) {
  return (e == null ? void 0 : e.id) ?? (e == null ? void 0 : e.performerId);
}
function Ho(e) {
  return (e || []).filter((t) => t.isVideoPerformer);
}
function ko(e, t) {
  const n = new Set(Ho(t).map((o) => String(yt(o))));
  return Object.fromEntries((e || []).map((o) => [
    o.slotDefinitionId,
    o.performerId != null && n.has(String(o.performerId)) ? String(o.performerId) : ""
  ]));
}
function mn(e) {
  return String(e || "").toLowerCase().replaceAll(/[^a-z]/g, "");
}
function Ji(e) {
  return `${String(e.label || "").trim()}|${(e.genderHints || []).map(mn).sort().join(",")}`;
}
function Wa(e, t, n = 9) {
  if (!(e != null && e.length) || !(t != null && t.length)) return [];
  const o = e.filter((h) => String(h.label || "").trim());
  if (o.length > 0 && o.length < e.length) return [];
  const i = e[0].allowSamePerformerInMultipleSlots === !0, a = Math.max(0, Math.min(9, Math.floor(Number(n)) || 0));
  if (a === 0) return [];
  if (o.length === 0 && e.every((h) => {
    var g;
    return !((g = h.genderHints) != null && g.length);
  }) && e.length === t.length && !i) {
    const h = [...e].sort((f, x) => String(f.slotDefinitionId).localeCompare(String(x.slotDefinitionId))), g = [...t].sort((f, x) => String(f.name).localeCompare(String(x.name)) || Number(yt(f)) - Number(yt(x)));
    return [{
      assignments: Object.fromEntries(h.map((f, x) => [String(f.slotDefinitionId), String(yt(g[x]))])),
      description: g.map((f) => f.name).join(", ")
    }];
  }
  const s = [], l = /* @__PURE__ */ new Set(), d = [], c = e.map((h) => t.map((g, f) => ({ performer: g, index: f })).filter(({ performer: g }) => {
    var f;
    return !((f = h.genderHints) != null && f.length) || h.genderHints.some((x) => mn(x) === mn(g.gender || g.genderIdentity));
  }).map(({ index: g }) => g)), u = i ? c.filter((h) => h.length > 0).length : Yi(c, t.length);
  if (u === 0) return [];
  const m = new Map(t.map((h, g) => [String(yt(h)), g]));
  function b(h, g, f) {
    if (s.length >= a) return;
    const x = c.slice(h), w = i ? x.filter((Y) => Y.length > 0).length : Yi(x.map((Y) => Y.filter((U) => !g.has(String(yt(t[U]))))), t.length);
    if (f + w < u) return;
    if (h === e.length) {
      if (f !== u) return;
      const Y = Object.fromEntries(d.map(({ slot: $, performer: E }) => [String($.slotDefinitionId), E ? String(yt(E)) : ""])), U = o.length === 0 ? Object.values(Y).sort().join(",") : [...new Set(e.map(($) => String($.label || "")))].map(($) => `${$}:${d.filter(({ slot: E }) => String(E.label || "") === $).map(({ performer: E }) => E ? String(yt(E)) : "").sort().join(",")}`).join("|");
      !l.has(U) && s.length < a && (l.add(U), s.push({
        assignments: Y,
        description: d.map(({ slot: $, performer: E }) => o.length ? `${$.label}: ${(E == null ? void 0 : E.name) || "Unassigned"}` : (E == null ? void 0 : E.name) || "Unassigned").join(", ")
      }));
      return;
    }
    const y = e[h], L = [...d].reverse().find(({ slot: Y }) => Ji(Y) === Ji(y)), X = L ? m.get(String(yt(L.performer))) : -1;
    for (const Y of c[h]) {
      const U = t[Y], $ = yt(U);
      if (!(Y < X) && !($ == null || !i && g.has(String($))) && (d.push({ slot: y, performer: U }), i || g.add(String($)), b(h + 1, g, f + 1), i || g.delete(String($)), d.pop(), s.length >= a))
        return;
    }
    d.push({ slot: y, performer: null }), b(h + 1, g, f), d.pop();
  }
  return b(0, /* @__PURE__ */ new Set(), 0), s;
}
function Yi(e, t) {
  const n = Array(t).fill(-1);
  function o(i, a) {
    for (const s of e[i])
      if (!a.has(s) && (a.add(s), n[s] === -1 || o(n[s], a)))
        return n[s] = i, !0;
    return !1;
  }
  return e.reduce((i, a, s) => i + (o(s, /* @__PURE__ */ new Set()) ? 1 : 0), 0);
}
function Yd(e, t) {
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
      const m = [...new Set(e.map((b) => b.label || ""))].map((b) => `${b}:${a.filter((h) => (h.slot.label || "") === b).map((h) => h.performer.performerId).sort((h, g) => h - g).join(",")}`).join("|");
      i.has(m) || i.set(m, [...a]);
      return;
    }
    const c = e[l];
    for (const m of t)
      !o && d.has(m.performerId) || (u = c.genderHints) != null && u.length && !c.genderHints.some((b) => mn(b) === mn(m.gender)) || (a.push({ slot: c, performer: m }), o || d.add(m.performerId), s(l + 1, d), o || d.delete(m.performerId), a.pop());
  }
  return s(0, /* @__PURE__ */ new Set()), i.size === 1 ? [...i.values()][0] : null;
}
function Qd(e) {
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
function Xd(e, t, n = 20) {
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
function Zd(e) {
  return (e || []).flatMap((t) => t.markers.map((n) => ({
    segment: n.segment,
    laneKey: t.key,
    groupKey: t.segmentGroupId == null ? "ungrouped" : `group:${t.segmentGroupId}`,
    groupName: t.segmentGroupName || "Ungrouped",
    performers: t.performers || [],
    performerAssignments: t.performerAssignments || []
  })));
}
function ec(e) {
  return new Set((e || []).map((t) => t.groupKey)).size > 1;
}
function Va(e, t, n) {
  const o = yt, i = new Set((t || []).map(o)), a = new Set((n || []).map(mn));
  return [...new Map([...t || [], ...e || []].map((l) => [o(l), l])).values()].sort((l, d) => {
    const c = l.isVideoPerformer ?? i.has(o(l)), u = d.isVideoPerformer ?? i.has(o(d));
    if (c !== u) return u - c;
    const m = mn(l.gender || l.genderIdentity), b = mn(d.gender || d.genderIdentity), h = l.matchesGenderHint ?? a.has(m);
    return (d.matchesGenderHint ?? a.has(b)) - h || String(l.name).localeCompare(String(d.name)) || o(l) - o(d);
  });
}
function Ja() {
  return null;
}
function tc(e) {
  return typeof e == "function" || typeof e == "object" && e !== null && "$$typeof" in e;
}
function Ya(e, t) {
  const n = e[t];
  return tc(n) ? n : Ja;
}
const nc = Ya(fr, "ExtensionEntityActions"), Qa = Ya(fr, "ExtensionSelectionActions"), vn = Qa !== Ja, { useEffect: ve, useId: Xa, useLayoutEffect: Qi, useMemo: We, useReducer: rc, useRef: me, useState: G, useSyncExternalStore: oc } = Go, r = Go.createElement, ic = fr.PERFORMER_CRITERIA ?? [], ac = typeof fr.useDocumentTitle == "function" ? fr.useDocumentTitle : () => {
}, Za = "/api/plugins/segment-studio", sc = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function Ye(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(wn) || "{}");
    if (typeof t[e] == "string" && sc.test(t[e])) return t[e];
    const n = Mo();
    return t[e] = n, window.localStorage.setItem(wn, JSON.stringify(t)), n;
  } catch {
    return Mo();
  }
}
function Qe(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(wn) || "{}");
    delete t[e], delete t[`${e}:discardMissingImage`], window.localStorage.setItem(wn, JSON.stringify(t));
  } catch {
  }
}
function qo(e) {
  try {
    return JSON.parse(window.localStorage.getItem(wn) || "{}")[`${e}:discardMissingImage`] === !0;
  } catch {
    return !1;
  }
}
function Wo(e) {
  try {
    const t = JSON.parse(window.localStorage.getItem(wn) || "{}");
    t[`${e}:discardMissingImage`] = !0, window.localStorage.setItem(wn, JSON.stringify(t));
  } catch {
  }
}
function lc(e) {
  try {
    return { parsed: !0, value: JSON.parse(e) };
  } catch {
    return { parsed: !1, value: null };
  }
}
function dc(e, t) {
  return t != null && t.aborted ? Promise.reject(new DOMException("The request was aborted.", "AbortError")) : new Promise((n, o) => {
    const i = setTimeout(n, e);
    t == null || t.addEventListener("abort", () => {
      clearTimeout(i), o(new DOMException("The request was aborted.", "AbortError"));
    }, { once: !0 });
  });
}
async function oe(e, t, n = 0) {
  var d;
  const o = await _o(`${Za}${e}`, t);
  if (o.status === 204) return null;
  const i = await o.text(), a = lc(i);
  if (!o.ok) {
    const c = new Error(((d = a.value) == null ? void 0 : d.error) || "Unable to load Segment Studio.");
    throw c.status = o.status, c.payload = a.value, c;
  }
  if (a.parsed) return a.value;
  if (String((t == null ? void 0 : t.method) || "GET").toUpperCase() === "GET" && n < 2)
    return await dc(250 * (n + 1), t == null ? void 0 : t.signal), oe(e, t, n + 1);
  const l = new Error("Segment Studio received an unexpected response. Reload and try again.");
  throw l.status = o.status, l;
}
async function cc(e, t) {
  const n = await _o(e, t);
  if (!n.ok) {
    const o = await n.json().catch(() => null);
    throw new Error((o == null ? void 0 : o.error) || (o == null ? void 0 : o.detail) || (o == null ? void 0 : o.title) || "Unable to load Cove data.");
  }
  return n.json();
}
async function uc(e, t) {
  const n = String(e).startsWith("/api/") ? e : `${Za}${e}`, o = await _o(n, t);
  if (!o.ok) {
    const i = await o.json().catch(() => null);
    throw new Error((i == null ? void 0 : i.error) || "Unable to download the Segment Studio artifact.");
  }
  return {
    blob: await o.blob(),
    fileName: mc(
      o.headers.get("Content-Disposition")
    )
  };
}
function mc(e, t = "segment-studio-ai-feedback.zip") {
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
function Mo() {
  return Xt();
}
function Xt() {
  const e = globalThis.crypto;
  if (typeof (e == null ? void 0 : e.randomUUID) == "function") return e.randomUUID();
  const t = e.getRandomValues(new Uint8Array(16));
  t[6] = t[6] & 15 | 64, t[8] = t[8] & 63 | 128;
  const n = Array.from(t, (o) => o.toString(16).padStart(2, "0")).join("");
  return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
}
function es(e, t) {
  return e.permissionFailureCount > 0 ? (t("You do not have permission to delete every affected segment."), !1) : (e.integrityWarnings || []).length > 0 ? (t("Repair the affected derivation data before deleting these segments."), !1) : !0;
}
function gc(e) {
  const t = Number(e.selectedSegmentCount) || 0, n = Number(e.dependentSegmentCount) || 0, o = Number(e.deletedSegmentCount) || t + n, i = Number(e.retainedSharedSegmentCount) || 0, a = Number(e.deferredRejectedSegmentCount) || 0, s = `${t} selected segment${t === 1 ? "" : "s"}`, l = n > 0 ? ` and ${n} dependent derived segment${n === 1 ? "" : "s"}` : "", d = i > 0 ? ` ${i} shared derived segment${i === 1 ? "" : "s"} will be kept.` : "", c = a > 0 ? ` ${a} feedback-protected rejected segment${a === 1 ? "" : "s"} will be kept until ${a === 1 ? "its" : "their"} AI feedback is exported.` : "";
  return !!window.confirm(
    `Permanently delete ${s}${l} (${o} total)?${d}${c} This cannot be undone.`
  );
}
function ts(e, t) {
  const n = Array.isArray(e) ? e : [], o = Number(t), i = Number.isFinite(o) && o >= 0 ? Math.trunc(o) : n.length;
  return { sceneCount: new Set(n.map((s) => s == null ? void 0 : s.videoId).filter((s) => s != null)).size, segmentCount: i };
}
function fc(e, t) {
  const { sceneCount: n, segmentCount: o } = ts(e, t);
  return `Permanently delete ${o} segment${o === 1 ? "" : "s"} from ${n} scene${n === 1 ? "" : "s"} in the recycling bin? This cannot be undone.`;
}
async function ns(e, t) {
  const n = (e == null ? void 0 : e.items) || [], o = ts(n, e == null ? void 0 : e.totalCount);
  if (o.segmentCount === 0)
    return { status: "empty", ...o };
  if (!(e != null && e.fingerprint))
    throw new Error("The recycling-bin fingerprint is unavailable. Reload and try again.");
  if (!window.confirm(fc(n, o.segmentCount)))
    return { status: "canceled", ...o };
  t == null || t();
  const i = `bin-empty:${e.fingerprint}`, a = await oe("/bin/empty", {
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
function Xi({ children: e }) {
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
function cg(e, t) {
  return {
    ...(zt[e] || zt.unreviewed).row,
    ...t ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px" } : {}
  };
}
function rs(e) {
  return { ...(zt[e] || zt.unreviewed).badge };
}
function pc(e, t = !1) {
  return {
    backgroundColor: "var(--color-card)",
    ...e ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px" } : {},
    ...t ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 30 } : {}
  };
}
const os = {
  complete: { label: "Slots filled", color: "rgb(34, 211, 238)", backgroundColor: "rgba(34, 211, 238, 0.14)" },
  partial: { label: "Slots partially filled", color: "rgb(192, 132, 252)", backgroundColor: "rgba(192, 132, 252, 0.14)" },
  empty: { label: "Slots empty", color: "rgb(251, 146, 60)", backgroundColor: "rgba(251, 146, 60, 0.14)" }
};
function yc(e, t, n = "not-applicable", o = !1) {
  const i = zt[e] || zt.unreviewed, a = e === "approved" ? "rgb(22, 163, 74)" : e === "rejected" ? "rgb(220, 38, 38)" : "rgb(234, 179, 8)", s = e !== "rejected" && (n === "empty" || n === "partial");
  return {
    borderColor: i.row.borderLeftColor,
    backgroundColor: a,
    ...s ? { boxShadow: "inset 0 0 0 2px rgb(253, 224, 71)" } : {},
    ...t ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px", zIndex: 20 } : {},
    ...o ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 25 } : {}
  };
}
function bc(e, t = !1) {
  const n = "rgb(20, 184, 166)";
  return {
    borderColor: n,
    backgroundColor: n,
    ...e ? { outline: "2px solid var(--color-accent)", outlineOffset: "-2px", zIndex: 20 } : {},
    ...t ? { outline: "3px solid var(--color-accent)", outlineOffset: "1px", zIndex: 25 } : {}
  };
}
function hc(e, t) {
  return e == null ? "4px" : `${Math.max(0, Number(t) || 0)}%`;
}
function vc(e) {
  return e % 2 === 0 ? "var(--color-surface)" : "color-mix(in srgb, var(--color-muted) 14%, var(--color-surface))";
}
function Vo(e) {
  const t = typeof e == "string" ? e.trim() : "";
  return /^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(t) ? t.slice(0, 7).toLowerCase() : null;
}
function Sc(e) {
  return (e == null ? void 0 : e.id) == null ? "var(--color-border)" : Vo(e.color) || "var(--color-accent)";
}
function xc(e, t, n = null) {
  const o = Vo(n);
  return e ? {
    backgroundColor: t,
    boxShadow: "inset 3px 0 0 var(--color-accent), inset 0 0 16px color-mix(in srgb, var(--color-accent) 22%, transparent)"
  } : o ? { backgroundColor: t, boxShadow: `inset 3px 0 0 color-mix(in srgb, ${o} 55%, transparent)` } : { backgroundColor: t };
}
function eo(e = !1, t = null) {
  return `color-mix(in srgb, ${Vo(t) || "var(--color-accent)"} ${e ? 14 : 8}%, var(--color-surface))`;
}
function kc(e) {
  return 0.34375 + Math.max(0, Number(e) || 0) * 1.25;
}
function Nn({ state: e, includeLabel: t = !0 }) {
  const n = zt[e] || zt.unreviewed;
  return r("span", {
    "aria-label": `Review state: ${e}`,
    className: "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold",
    style: rs(e)
  }, t ? `${n.symbol} ${e}` : n.symbol);
}
function wc(e, t = null) {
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
function ug(e, t) {
  var a, s, l;
  if (!t) return !1;
  const n = e.target, o = ((a = e.view) == null ? void 0 : a.document) ?? (n == null ? void 0 : n.ownerDocument), i = o == null ? void 0 : o.activeElement;
  return n === t || ((s = t.contains) == null ? void 0 : s.call(t, n)) || i === t || ((l = t.contains) == null ? void 0 : l.call(t, i)) || n === (o == null ? void 0 : o.body) && i === o.body;
}
function Nc(e, t = document) {
  return !(e.defaultPrevented || wc(e.target, e.key) || t.querySelector("[role='dialog'], [role='listbox'], [role='menu'], [aria-modal='true']"));
}
function mg(e, t = document, n = !1, o = {}) {
  return Nc(e, t) ? md(e, n, o) != null : !1;
}
function Ic(e, t, n = null) {
  return !(!t || e instanceof Element && (t.contains(e) || n != null && n.contains(e)));
}
function At(e, { onCancel: t, onConfirm: n } = {}) {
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
function Cc(e, t) {
  var o, i, a, s, l, d;
  if (e.key !== "Enter" || e.defaultPrevented || e.isComposing || (o = e.nativeEvent) != null && o.isComposing || e.keyCode === 229)
    return !1;
  const n = (a = (i = e.currentTarget) == null ? void 0 : i.querySelector) == null ? void 0 : a.call(i, "input");
  return !n || n.value.trim() !== String(t || "").trim() || (s = n.getAttribute) != null && s.call(n, "aria-activedescendant") ? !1 : !((d = (l = e.currentTarget).querySelector) != null && d.call(
    l,
    '[role="option"][aria-selected="true"], [role="option"][data-active="true"], [role="option"][data-highlighted="true"]'
  ));
}
function $c({ confirm: e, cancel: t, confirmReady: n }) {
  const o = n && e && !e.disabled ? e : t;
  return !o || o.disabled ? null : (o.focus({ preventScroll: !0 }), o);
}
function Jo({ confirmRef: e, cancelRef: t, confirmReady: n }) {
  ve(() => {
    const o = requestAnimationFrame(() => $c({
      confirm: e.current,
      cancel: t == null ? void 0 : t.current,
      confirmReady: n
    }));
    return () => cancelAnimationFrame(o);
  }, [n]);
}
function Zt(e) {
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
function Zi(e, t) {
  const n = Number(e == null ? void 0 : e.cursorSequence) || 0, o = Number(t) || 0, i = [...(e == null ? void 0 : e.actions) || []];
  return o < n ? i.filter((a) => a.sequence > o && a.sequence <= n).sort((a, s) => s.sequence - a.sequence).map((a) => ({ action: a, direction: "backward", state: a.beforeState })) : i.filter((a) => a.sequence > n && a.sequence <= o).sort((a, s) => a.sequence - s.sequence).map((a) => ({ action: a, direction: "forward", state: a.afterState }));
}
function Yo(e, t = !0) {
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
    identity: Yo(e, t),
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
function Lt(e, t = !0) {
  return {
    type: "segments",
    segments: (e || []).map((n) => ({
      identity: Yo(n, t),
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
      originalIdentity: Yo(n),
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
function is(e, t) {
  return (e || []).filter((n) => n.segmentId === t).sort((n, o) => n.sortOrder - o.sortOrder || String(n.slotDefinitionId).localeCompare(String(o.slotDefinitionId)));
}
function as(e) {
  const t = /* @__PURE__ */ new Map();
  for (const n of e || []) {
    const o = t.get(n.segmentId);
    o ? o.push(n) : t.set(n.segmentId, [n]);
  }
  for (const n of t.values())
    n.sort((o, i) => o.sortOrder - i.sortOrder || String(o.slotDefinitionId).localeCompare(String(i.slotDefinitionId)));
  return t;
}
function Qo(e) {
  if (!(e != null && e.length)) return "not-applicable";
  const t = e.filter((n) => Number(n.performerId) > 0).length;
  return t === 0 ? "empty" : t === e.length ? "complete" : "partial";
}
function Tc(e, t) {
  const n = (t || []).map((i) => is(e, i.id));
  if (n.length === 0 || n.some((i) => i.length === 0)) return null;
  const o = (i) => i.map((a) => JSON.stringify({
    label: Mt(a),
    genderHints: [...a.genderHints || []].sort(),
    allowSamePerformerInMultipleSlots: a.allowSamePerformerInMultipleSlots === !0
  })).join("|");
  return n.every((i) => o(i) === o(n[0])) ? n : null;
}
function Rc(e, t) {
  return new Set((t || []).map((n) => n.tagId)).size !== 1 ? null : Tc(e, t);
}
function Ec({ mergeable: e, reviewable: t, tagEditable: n = !1, slotsEditable: o }) {
  const i = [
    e ? "merged (R)" : null,
    n ? "retagged (Q)" : null,
    t ? "approved (Z)" : null,
    t ? "rejected (X)" : null,
    o ? "assigned performers (G)" : null
  ].filter(Boolean);
  return i.length === 0 ? "Choose one segment to edit it." : i.length === 1 ? `Selected segments can be ${i[0]}.` : `Selected segments can be ${i.slice(0, -1).join(", ")} or ${i.at(-1)}.`;
}
function gg(e, t) {
  return Qo(is(e, t));
}
function Mt(e) {
  return String((e == null ? void 0 : e.label) || "").trim() || `Slot ${Math.max(0, Number(e == null ? void 0 : e.sortOrder) || 0) + 1}`;
}
function Ac(e, t) {
  const n = (d) => Mt(d).trim().toLocaleLowerCase().replaceAll(/\s+/g, " "), o = (d, c) => (Number(d.sortOrder) || 0) - (Number(c.sortOrder) || 0) || String(d.id).localeCompare(String(c.id)), i = (d) => {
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
    const m = [...c].sort(o), b = [...u].sort(o);
    m.forEach((h, g) => l.push({
      sourceSlotDefinitionId: h.id,
      derivedSlotDefinitionId: b[g].id
    }));
  }
  return l;
}
function Mc(e, t, n) {
  if (!e || (e.slotMappings || []).length > 0)
    return e;
  const o = Ac(t, n);
  return o.length === 0 ? e : { ...e, slotMappings: o };
}
function Gr(e, t, n, o) {
  var s;
  const i = (s = t == null ? void 0 : t[n]) == null ? void 0 : s[o], a = new Set((t || []).filter((l, d) => d !== n).map((l) => l[o]).filter(Boolean));
  return (e || []).filter((l) => l.id === i || !a.has(l.id));
}
function Dc(e) {
  const t = Mt(e), n = Number(e == null ? void 0 : e.performerId), o = n > 0, i = String((e == null ? void 0 : e.performerName) || "").trim(), a = o ? i || `Performer ${n}` : "Unfilled", s = ((e == null ? void 0 : e.genderHints) || []).map(to).filter(Boolean);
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
function ea(e) {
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
function Oc(e) {
  const t = e.map(Mt), n = /* @__PURE__ */ new Map();
  for (const i of t) n.set(i, (n.get(i) || 0) + 1);
  const o = /* @__PURE__ */ new Map();
  return new Map(e.map((i, a) => {
    const s = t[a], l = (o.get(s) || 0) + 1;
    return o.set(s, l), [String(i.slotDefinitionId), n.get(s) > 1 ? `${s} ${l}` : s];
  }));
}
function Pc(e, t) {
  const n = e.segments.map((l) => {
    const d = t.get(l.id) || [], u = d.length > 0 && d.every((m) => Number(m.performerId) > 0) ? d.map((m) => `${m.slotDefinitionId}:${Number(m.performerId)}`).join("|") : null;
    return { segment: l, slots: d, signature: u };
  }), o = [...new Set(n.map((l) => l.signature).filter(Boolean))];
  if (o.length === 0)
    return [ea({ ...e, performerLabel: null, performers: [], performerAssignments: [] })];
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
        const c = Oc(l.slots), u = l.slots.filter((f) => !a.has(String(f.slotDefinitionId))), m = o.length === 1 ? l.slots : u, b = m.map((f) => `${c.get(String(f.slotDefinitionId))} · ${f.performerName || `Performer ${f.performerId}`}`).join(" · "), h = [...new Map(m.map((f) => [
          Number(f.performerId),
          { id: Number(f.performerId), name: f.performerName || `Performer ${f.performerId}` }
        ])).values()], g = l.slots.map((f) => ({
          slotDefinitionId: String(f.slotDefinitionId),
          label: c.get(String(f.slotDefinitionId)),
          performer: {
            id: Number(f.performerId),
            name: f.performerName || `Performer ${f.performerId}`
          }
        }));
        s.set(d, {
          ...e,
          key: `${e.key}:performers:${d}`,
          performerLabel: b,
          performers: h,
          performerAssignments: g,
          segments: []
        });
      }
    s.get(d).segments.push(l.segment);
  }
  return [...s.values()].sort((l, d) => +(l.performerLabel === "Unfilled performer slots") - +(d.performerLabel === "Unfilled performer slots") || l.performerLabel.localeCompare(d.performerLabel) || l.key.localeCompare(d.key)).map(ea);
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
  }) || s.key.localeCompare(l.key)).flatMap((s) => Pc(s, a));
}
function Xo(e) {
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
    for (const s of $t)
      a.counts[s] += Number((n = o.counts) == null ? void 0 : n[s]) || 0;
  }
  return t;
}
function ss(e) {
  return (e || []).some((t) => t.id != null);
}
const Lc = {
  group: 38,
  lane: 33,
  segment: 41
};
function jc(e, t = []) {
  const n = new Set(t || []), o = [];
  let i = 0;
  const a = (s) => {
    const l = Lc[s.kind];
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
function ls(e, t, n, o = 240) {
  const i = Math.max(0, Number(t) - o), a = Math.max(i, Number(t) + Math.max(0, Number(n)) + o);
  return (e || []).filter((s) => s.top + s.height >= i && s.top <= a);
}
function Fc(e, t = [], n = !0) {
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
function Gc(e, t) {
  const n = new Set(t || []), o = (e || []).map((i) => {
    const a = (i.markers || []).filter(({ segment: s }) => n.has(s.id));
    return a.length === 0 ? null : {
      ...i,
      selectedCount: a.length,
      counts: Jr(a.map(({ segment: s }) => s)),
      markers: a
    };
  }).filter(Boolean);
  return Xo(o).map((i) => {
    const a = i.lanes.flatMap((s) => s.markers.map(({ segment: l }) => l));
    return {
      ...i,
      selectedCount: a.length,
      counts: Jr(a)
    };
  });
}
function ds(e, { nativeOnly: t = !1 } = {}) {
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
function ta(e, t) {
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
function pn(e) {
  return Array.isArray(e) ? [...new Set(e.filter((t) => t === "ungrouped" || /^group:\d+$/.test(t)))] : [];
}
function br(e) {
  return e.performerLabel && e.performerLabel !== "Unfilled performer slots" ? `${e.label} · ${e.performerLabel}` : e.label;
}
function _c(e) {
  return String(e || "?").split(/\s+/).filter(Boolean).slice(0, 2).map((t) => {
    var n;
    return (n = t[0]) == null ? void 0 : n.toUpperCase();
  }).join("") || "?";
}
function hr({ performer: e, compact: t = !1, tooltip: n = null }) {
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
    }, o ? _c(e.name) : "—"),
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
function cs({ assignments: e, className: t = "" }) {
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
      r(hr, {
        key: `${n.key}:avatar`,
        performer: n.performer
      })
    ];
  }));
}
function no({ performers: e, performerAssignments: t, interactive: n = !0 }) {
  const o = me(null), i = `performer-slots-${Xa()}`, [a, s] = G(null);
  function l() {
    var h;
    const c = (h = o.current) == null ? void 0 : h.getBoundingClientRect();
    if (!c) return;
    const u = Math.max(0, Math.min(256, window.innerWidth - 16)), m = Math.min(window.innerHeight - 16, Math.max(48, ((t == null ? void 0 : t.length) || 0) * 36 + 16)), b = window.innerHeight - c.bottom;
    s({
      left: Math.max(8, Math.min(window.innerWidth - u - 8, c.right - u)),
      top: b >= m + 8 ? c.bottom + 4 : Math.max(8, c.top - m - 4),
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
    ...e.slice(0, 3).map((c) => r(hr, {
      key: c.id,
      performer: c,
      compact: !0
    })),
    a ? vl(r("span", {
      id: i,
      role: "tooltip",
      className: "pointer-events-none fixed z-[100] overflow-y-auto rounded-md border border-border bg-card p-2 text-left shadow-xl",
      style: { ...a, maxHeight: "calc(100vh - 1rem)" }
    }, r(cs, {
      assignments: (t || []).map((c) => ({
        ...c,
        key: c.slotDefinitionId
      }))
    })), document.body) : null
  ]) : r("span", {
    className: "ml-auto flex shrink-0 -space-x-1",
    "aria-label": d,
    title: d
  }, e.slice(0, 3).map((c) => r(hr, {
    key: c.id,
    performer: c,
    compact: !0
  })));
}
function Bc(e, t) {
  const n = new Set(pn(t));
  return (e || []).filter((o) => !n.has(o.segmentGroupId == null ? "ungrouped" : `group:${o.segmentGroupId}`));
}
function us(e, t) {
  return t ? pn(e).filter((n) => n !== t) : pn(e);
}
function Kc(e, t) {
  const n = pn(t), o = new Set(pn(e));
  return n.length > 0 && n.every((i) => o.has(i)) ? [] : n;
}
function Ut(e, t) {
  const n = (e || []).find((o) => o.markers.some((i) => i.segment.id === t));
  return n ? n.segmentGroupId == null ? "ungrouped" : `group:${n.segmentGroupId}` : null;
}
function na(e, t, n) {
  const o = Number(n);
  if (!Number.isFinite(o)) return 0;
  const i = (l) => {
    const d = Number(l.segment.startSec) || 0, c = l.segment.endSec == null ? d : Number(l.segment.endSec), u = Number.isFinite(c) && c >= d ? c : d, m = d <= o && u >= o, b = m ? 0 : Math.min(Math.abs(o - d), Math.abs(o - u));
    return { contains: m, distance: b, duration: u - d, start: d };
  }, a = i(e), s = i(t);
  return Number(s.contains) - Number(a.contains) || (a.contains && s.contains ? s.duration - a.duration : a.distance - s.distance) || a.start - s.start || e.segment.id - t.segment.id;
}
function Do(e, t, n, o = null) {
  var u, m, b, h, g, f;
  const i = e.findIndex((x) => x.markers.some((w) => w.segment.id === t));
  if (i < 0) {
    const x = [...((u = e[0]) == null ? void 0 : u.markers) || []];
    return o != null && Number.isFinite(Number(o)) && x.sort((w, y) => na(w, y, o)), ((m = x[0]) == null ? void 0 : m.segment) ?? null;
  }
  const a = e[i], s = a.markers.findIndex((x) => x.segment.id === t);
  if (n === "left" || n === "right") {
    const x = n === "left" ? -1 : 1, w = Math.min(a.markers.length - 1, Math.max(0, s + x));
    return ((b = a.markers[w]) == null ? void 0 : b.segment) ?? null;
  }
  const l = Math.min(e.length - 1, Math.max(0, i + (n === "up" ? -1 : 1))), d = Number((h = a.markers[s]) == null ? void 0 : h.segment.startSec) || 0, c = o != null && Number.isFinite(Number(o));
  return l === i ? ((g = a.markers[s]) == null ? void 0 : g.segment) ?? null : ((f = [...e[l].markers].sort(c ? (x, w) => na(x, w, Number(o)) : (x, w) => Math.abs(x.segment.startSec - d) - Math.abs(w.segment.startSec - d) || x.segment.startSec - w.segment.startSec || x.segment.id - w.segment.id)[0]) == null ? void 0 : f.segment) ?? null;
}
function Uc(e, t, n) {
  const o = (e || []).find((a) => a.markers.some((s) => s.segment.id === t));
  if (!o) return null;
  const i = Do([o], t, n);
  return i ? { segment: i, segmentIds: o.markers.map((a) => a.segment.id) } : null;
}
function zc(e, t, n) {
  if (!Array.isArray(e) || e.length === 0) return null;
  const o = e.indexOf(t);
  return o < 0 ? e[0] : e[Math.min(e.length - 1, Math.max(0, o + n))];
}
function Hc(e, t, n) {
  return !Array.isArray(e) || e.length === 0 ? null : e.includes(t) ? t : e.includes(n) ? n : e[0];
}
function qc(e, t) {
  const n = Number(e);
  if (!Number.isFinite(n)) return [];
  const o = t == null ? null : Number(t);
  if (!Number.isFinite(o) || o <= n) return [ia(n)];
  const i = o - n, a = i < 30 ? [4] : i < 60 ? [4, 20] : i < 120 ? [4, 20, 50] : [4, 20, 50, 100], s = Math.max(n, o - 1e-3);
  return [...new Set(a.map((l) => ia(Math.min(s, n + l))))];
}
function Wc(e, t) {
  const n = Array.isArray(e) ? e.filter(Boolean) : [], o = new Set(
    (Array.isArray(t) ? t : []).map((s) => s == null ? void 0 : s.itemId).filter((s) => s != null)
  ), i = (s) => (s == null ? void 0 : s.itemId) != null && o.has(s.itemId);
  return {
    action: n.length > 0 && n.every(i) ? "remove" : "collect",
    segments: n
  };
}
function Vc(e, t) {
  return (t == null ? void 0 : t.collected) === (e === "collect");
}
function gn(e, t) {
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
    const b = Number(u);
    if (n.has(b) && !o.has(b)) continue;
    const h = o.get(b) ?? b;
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
function ra(e, t, n) {
  const o = Array.isArray(e) ? e : [];
  if (!n) return o;
  const i = new Set(
    (Array.isArray(t) ? t : []).map((a) => a == null ? void 0 : a.itemId).filter((a) => a != null)
  );
  return i.size === 0 ? o : o.filter((a) => (a == null ? void 0 : a.itemId) == null || !i.has(a.itemId));
}
function Jc(e) {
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
async function Yc(e, t) {
  if (!Array.isArray(t) || t.length === 0)
    throw new Error("Collect at least one incorrect example before exporting.");
  const n = document.createElement("video");
  n.preload = "auto", n.muted = !0, n.playsInline = !0, n.style.cssText = "position:fixed;width:1px;height:1px;left:-10000px;top:-10000px;opacity:0;pointer-events:none", document.body.append(n);
  try {
    if (n.src = `/api/stream/video/${encodeURIComponent(e)}`, await oa(n, "loadeddata"), !n.videoWidth || !n.videoHeight)
      throw new Error("The video has no decodable image frames.");
    const o = document.createElement("canvas");
    o.width = n.videoWidth, o.height = n.videoHeight;
    const i = o.getContext("2d");
    if (!i)
      throw new Error("This browser cannot capture video frames.");
    const a = [], s = [];
    for (const [l, d] of t.entries()) {
      const c = [], u = qc(
        d.startSec,
        d.endSec
      );
      for (const [m, b] of u.entries()) {
        Math.abs(n.currentTime - b) > 5e-4 && (n.currentTime = b, await oa(n, "seeked")), i.drawImage(n, 0, 0, o.width, o.height);
        const h = await Qc(o), g = `example-${l + 1}-frame-${m + 1}`;
        c.push({ fieldName: g, timestampSec: b }), s.push({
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
function oa(e, t) {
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
function Qc(e) {
  return new Promise((t, n) => {
    e.toBlob(
      (o) => o ? t(o) : n(new Error("The browser could not encode a JPEG frame.")),
      "image/jpeg",
      0.95
    );
  });
}
function ia(e) {
  return Math.round(e * 1e3) / 1e3;
}
const Xc = 300, aa = 1, Zc = 3, eu = 0.05, sa = 1e-3, la = Object.freeze({ pointer: "pointer", keyboard: "keyboard" });
function tu({ enabled: e, trigger: t, additive: n = !1, rangeSegmentIds: o = null }) {
  return !e || n || Array.isArray(o) && o.length > 0 ? null : t === la.pointer ? "now" : t === la.keyboard ? "delayed" : null;
}
function nu(e, t) {
  const n = Number(t);
  return !e || !Number.isFinite(n) ? null : n < e.startSec - aa ? "moved" : e.endSec == null ? null : n > e.endSec + aa ? "moved" : n >= e.endSec ? "end" : null;
}
function ru({
  seek: e,
  play: t,
  pause: n,
  delayMs: o = Xc,
  setTimer: i = (s, l) => setTimeout(s, l),
  clearTimer: a = (s) => clearTimeout(s)
}) {
  let s = null, l = null, d = 0, c = null, u = null;
  function m() {
    s != null && a(s), s = null;
  }
  function b(f, x) {
    const w = u != null && Math.abs(u - f) < sa / 2 ? f + sa : f;
    u = w, e(w, x);
  }
  function h(f) {
    return c != null && Math.abs(c - f) < eu;
  }
  function g(f) {
    l = {
      startSec: Number(f.startSec),
      endSec: f.endSec == null ? null : Number(f.endSec)
    }, d = 0, h(l.startSec) ? t() : b(l.startSec, !0);
  }
  return {
    /**
     * Applies one selection. `start` comes from `playOnSelectStart`. A selection that does not
     * play only cancels a play that is still waiting; a segment that is playing keeps its stop.
     */
    select(f, x) {
      if (m(), !f || !x) return;
      if (x === "now") {
        g(f);
        return;
      }
      l = null;
      const w = Number(f.startSec);
      n(), b(w, !1), s = i(() => {
        s = null, h(w) && g(f);
      }, o);
    },
    /** Cancels a play that is still waiting, and keeps the stop of a segment that is playing. */
    cancelPending: m,
    /** Cancels a waiting play and lets playback run on, for transport input, seeks and leaving. */
    release() {
      m(), l = null;
    },
    /** Follows the player's time and pauses at the end of the segment that a selection played. */
    timeUpdate(f) {
      const x = Number(f);
      if (Number.isFinite(x) && (c = x), !l) return;
      const w = nu(l, x);
      w === "end" ? (l = null, n()) : w === "moved" ? (d += 1, d >= Zc && (l = null)) : d = 0;
    },
    /** Whether a play is still waiting for the keys to settle. */
    get pending() {
      return s != null;
    },
    /** Whether a segment that a selection played will pause playback at its end. */
    get stopping() {
      return l != null;
    }
  };
}
const ou = Object.freeze({ playOnSelect: !1 });
function Oo(e) {
  return { playOnSelect: (e == null ? void 0 : e.playOnSelect) === !0 };
}
async function ms(e) {
  return Oo(
    await oe("/preferences/playback", e ? { signal: e } : void 0)
  );
}
async function iu(e) {
  return Oo(await oe("/preferences/playback", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Oo(e))
  }));
}
function fg(e, t, n) {
  const o = new Set(t || []);
  return {
    ...e,
    segments: (e.segments || []).map((i) => o.has(i.id) ? { ...i, ...n } : i).sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function au(e, t) {
  return {
    ...e,
    segments: [...e.segments || [], t].sort((n, o) => n.startSec - o.startSec || n.id - o.id)
  };
}
function pg(e, t) {
  const n = new Set(t || []);
  return {
    ...e,
    segments: (e.segments || []).filter((o) => !n.has(o.id))
  };
}
function yg(e, t, n) {
  const o = new Map((t || []).map((i) => [i.id, i]));
  return {
    ...e,
    segments: (e.segments || []).map((i) => {
      const a = o.get(i.id);
      return a ? n.reduce((s, l) => ({ ...s, [l]: a[l] }), i) : i;
    }).sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function bg(e, t) {
  const n = t || [], o = new Set((e.segments || []).map((i) => i.id));
  return {
    ...e,
    segments: [
      ...e.segments || [],
      ...n.filter((i) => !o.has(i.id))
    ].sort((i, a) => i.startSec - a.startSec || i.id - a.id)
  };
}
function _n(e, t, n, o) {
  const i = (n || []).map((d) => ({ ...d, segmentId: t })), a = e.performerSlots || [], s = a.findIndex((d) => d.segmentId === t), l = a.filter((d) => d.segmentId !== t);
  return l.splice(s < 0 ? l.length : s, 0, ...i), {
    ...e,
    performerSlots: l,
    performerSlotRevisions: o == null ? e.performerSlotRevisions : { ...e.performerSlotRevisions || {}, [t]: o }
  };
}
function wo(e, t) {
  const n = e.performerSlots || [], o = e.performerSlotRevisions || {};
  if (!n.some((s) => s.segmentId === t) && !(t in o)) return e;
  const { [t]: i, ...a } = o;
  return {
    ...e,
    performerSlots: n.filter((s) => s.segmentId !== t),
    performerSlotRevisions: a
  };
}
function su(e, t) {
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
function pt(e) {
  return { id: e.id, itemId: e.itemId ?? null, nativeSegmentId: e.nativeSegmentId ?? null };
}
function gs(e, t) {
  return (e || []).find((n) => Un(t, n)) || null;
}
function fs(e) {
  var t;
  return ((t = e.running) == null ? void 0 : t.lockId) ?? null;
}
function lu(e, t) {
  var n;
  return ((n = e.running) == null ? void 0 : n.kind) === t;
}
function hg(e) {
  return e.running != null || e.queued.length > 0;
}
const du = /* @__PURE__ */ new Set(["segment", "split", "create", "duplicate", "review", "held-tag"]);
function Zo(e) {
  return e.running ? [e.running, ...e.queued] : e.queued;
}
function Po(e) {
  return Zo(e).some((t) => t.kind === "create" || t.kind === "duplicate");
}
function Fn(e) {
  return Zo(e).some((t) => !du.has(t.kind));
}
function zr(e) {
  return e != null && e.itemId == null && e.nativeSegmentId == null && e.id < 0;
}
function cu(e, t) {
  if (Fn(e) || (t || []).some(zr)) return !0;
  const n = (t || []).map(pt);
  return Zo(e).some((o) => ro(o.targets, n));
}
const da = Object.freeze({ running: null, queued: Object.freeze([]), lastFailure: null });
function _r(e) {
  return Object.freeze({
    id: e.id,
    kind: e.kind,
    lockId: e.lockId,
    targets: e.targets,
    exclusive: e.exclusive,
    meta: e.meta
  });
}
function uu({ getContext: e = () => ({}), drainAfterSettle: t = !0 } = {}) {
  let n = 1, o = null, i = [], a = null, s = !1, l = 0, d = 0;
  const c = () => !t && d < l, u = /* @__PURE__ */ new Map();
  let m = da;
  const b = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set();
  let g = [];
  function f() {
    m = o == null && i.length === 0 && a == null ? da : Object.freeze({
      running: o ? _r(o) : null,
      queued: Object.freeze(i.map(_r)),
      lastFailure: a
    });
    for (const p of [...h]) p();
    if (o == null && i.length === 0) {
      const p = g;
      g = [];
      for (const M of p) M();
    }
  }
  function x(p, M) {
    b.set(p.id, M.status), p.resolve(M);
  }
  function w(p) {
    if (p.dependsOn == null) return "met";
    const M = b.get(p.dependsOn);
    return M === "fulfilled" ? "met" : M != null ? "failed" : "pending";
  }
  function y(p) {
    o = p;
    const M = { ...e(), taskId: p.id, targets: p.targets };
    M.resolveTargets = () => p.targets.map((j) => gs(M.segments, j)).filter(Boolean), f();
    let P;
    try {
      P = p.run(M);
    } catch (j) {
      P = Promise.reject(j);
    }
    Promise.resolve(P).then(
      (j) => L(p, { status: "fulfilled", value: j }),
      (j) => L(p, { status: "rejected", error: j })
    );
  }
  function L(p, M) {
    p.settled || (p.settled = !0, x(p, M), !s && (o = null, M.status === "rejected" && (a = Object.freeze({ id: p.id, kind: p.kind, error: M.error })), f(), l += 1, t && X()));
  }
  function X() {
    if (s || o != null || c()) return;
    let p = !1;
    for (let M = 0; M < i.length; M += 1) {
      const P = i[M], j = w(P);
      if (j === "failed") {
        i = i.filter((A) => A !== P), x(P, { status: "dropped", reason: "dependency-failed" }), p = !0, M -= 1;
        continue;
      }
      if (j !== "pending" && !(P.exclusive && M > 0) && !i.slice(0, M).some((A) => ro(A.targets, P.targets)) && !(P.ready && !P.ready(e(), _r(P)))) {
        i = i.filter((A) => A !== P), y(P);
        return;
      }
    }
    p && f();
  }
  function Y(p) {
    if (s || (o == null ? void 0 : o.exclusive) || i.some((_) => _.exclusive) || o != null && p.whenBusy !== "enqueue" || p.exclusive && (o != null || i.length > 0 || c())) return null;
    let P;
    const j = new Promise((_) => {
      P = _;
    }), A = {
      id: n++,
      kind: p.kind,
      // Every running task holds the editor; -1 stands for "not tied to one segment".
      lockId: p.lockId ?? -1,
      targets: Object.freeze((p.targets || []).map($)),
      exclusive: p.exclusive === !0,
      dependsOn: p.dependsOn ?? null,
      ready: p.ready || null,
      meta: p.meta ?? null,
      run: p.run,
      resolve: P
    };
    return i = [...i, A], f(), X(), { id: A.id, done: j };
  }
  function U(p = {}) {
    let M = null;
    const P = Y({
      ...p,
      whenBusy: "reject",
      run: () => new Promise((A) => {
        M = A;
      })
    });
    if (!P) return null;
    if (M == null)
      return k((A) => A.id === P.id), null;
    let j = !1;
    return () => {
      j || (j = !0, M(), (o == null ? void 0 : o.id) === P.id && L(o, { status: "fulfilled", value: void 0 }));
    };
  }
  function $(p) {
    return (p == null ? void 0 : p.id) == null || p.itemId != null || p.nativeSegmentId != null ? p : u.get(p.id) || p;
  }
  function E(p, M) {
    u.set(p, { ...M });
    let P = !1;
    for (const j of i)
      j.targets.some((A) => A.id === p && A.itemId == null && A.nativeSegmentId == null) && (j.targets = Object.freeze(j.targets.map((A) => A.id === p ? { ...M } : A)), P = !0);
    return P && f(), P;
  }
  function k(p) {
    const M = i.filter((P) => p(_r(P)));
    if (M.length === 0) return 0;
    i = i.filter((P) => !M.includes(P));
    for (const P of M) x(P, { status: "cancelled" });
    return f(), X(), M.length;
  }
  return {
    enqueue: Y,
    acquire: U,
    cancel: k,
    retarget: E,
    stableIdentity: $,
    // The host reads `settledCount()` while rendering and reports it here once that render commits.
    settledCount: () => l,
    markCommitted(p = l) {
      d = Math.max(d, p);
    },
    poke: () => X(),
    subscribe(p) {
      return h.add(p), () => h.delete(p);
    },
    getSnapshot: () => m,
    whenIdle() {
      return o == null && i.length === 0 ? Promise.resolve() : new Promise((p) => g.push(p));
    },
    dispose() {
      if (s) return;
      const p = i;
      i = [], s = !0;
      for (const P of p) x(P, { status: "cancelled" });
      h.clear();
      const M = g;
      g = [];
      for (const P of M) P();
    }
  };
}
let mu = 1;
function Ct() {
  return `pending-${mu++}`;
}
function gu(e) {
  return e.sort((t, n) => t.startSec - n.startSec || t.id - n.id);
}
function Hr(e, t) {
  return (t || []).some((n) => Un(n, e));
}
function fu(e, t) {
  return [...e || [], {
    id: t.id ?? Ct(),
    taskId: t.taskId ?? null,
    op: t.op,
    targets: t.targets || (t.segment ? [{ id: t.segment.id }] : []),
    values: t.values || null,
    segment: t.segment || null,
    meta: t.meta || null,
    settled: !1
  }];
}
function ps(e, t) {
  return t && (e || []).find((n) => {
    var o;
    return ((o = n.meta) == null ? void 0 : o.kind) === "held-tag" && !n.settled && Hr(t, n.targets);
  }) || null;
}
function pu(e) {
  return (e || []).filter((t) => t.op === "insert" && !t.settled).map((t) => t.segment);
}
function ys(e, t) {
  return e.id === t || e.taskId != null && e.taskId === t;
}
function bs(e, t) {
  const n = (e || []).filter((o) => !ys(o, t));
  return n.length === (e || []).length ? e : n;
}
function hs(e, t) {
  let n = !1;
  const o = (e || []).map((i) => i.settled || !ys(i, t) ? i : (n = !0, { ...i, settled: !0, settledDetail: null }));
  return n ? o : e;
}
function yu(e, t, n) {
  let o = !1;
  const i = (e || []).map((a) => a.targets.some((s) => s.id === t && s.itemId == null && s.nativeSegmentId == null) ? (o = !0, {
    ...a,
    targets: a.targets.map((s) => s.id === t ? { ...n } : s)
  }) : a);
  return o ? i : e;
}
function ei(e, t) {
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
  return gu(n);
}
function vs(e, t) {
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
function bu(e, t, n) {
  return n ? bs(e, t) : hs(e, t);
}
function hu(e, t) {
  switch (t.type) {
    case "confirm":
      return bu(e, t.key, t.applied);
    case "add":
      return fu(e, t.entry);
    case "discard":
      return bs(e, t.key);
    case "settle":
      return hs(e, t.key);
    case "retarget":
      return yu(e, t.temporaryId, t.identity);
    case "prune":
      return vs(e, t.detail);
    case "reset":
      return [];
    default:
      return e;
  }
}
function ca(e, t, n) {
  return t.tagId !== e.tagId || t.reviewState != null && t.reviewState !== e.reviewState;
}
function vu(e) {
  const { acquireSaveLock: t, compatibilityMode: n, getRequestedSelectionId: o, dispatchPendingChanges: i, displayedSelectedSegment: a, enqueueSave: s, getSaveQueueSnapshot: l, pendingChanges: d, retargetSaveTasks: c, currentTime: u, detail: m, editorFilters: b, endInput: h, hideDerivedSegments: g, historyRef: f, mediaDuration: x, onConflict: w, onDetailChange: y, onReload: L, optimisticSegmentIdRef: X, pendingDuplicateRef: Y, pendingFirstSegmentStartSecRef: U, pendingTagEditSegmentIdRef: $, performerSlots: E, replaceSegmentSelection: k, savingSegmentId: p, segments: M, selectedSegment: P, selectedSegmentIdRef: j, selectedSegments: A, selectionAnchorIdRef: _, selectionRangeBaseIdsRef: J, setCreatingSegmentId: q, setEditorFilters: ie, setFirstSegmentTagOpen: pe, setHideDerivedSegments: H, setHistory: ce, setHistoryOpen: ae, setPublishApprovedError: Le, setSaveMessage: be, setSelectedSegmentGroupKey: se, setSelectedSegmentId: ee, setSelectedSegmentIds: ye, setTagEditing: xe, startInput: ke, tagEditingRef: K, timelineDuration: ge, video: de } = e;
  function V(v) {
    f.current = v || rn, ce(f.current);
  }
  async function F(v, D, ne, le, Q = null) {
    var Fe;
    try {
      const Te = await oe(`/videos/${de.id}/history/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          expectedRevision: f.current.revision,
          kind: v,
          label: D,
          beforeState: ne,
          afterState: le,
          receiptId: Q
        })
      });
      return V(Te), !0;
    } catch (Te) {
      return Te.status === 409 && ((Fe = Te.payload) != null && Fe.current) && V(Te.payload.current), be("The change saved, but editor history could not be updated."), !1;
    }
  }
  async function R(v, D, ne = !0, le = null, Q = !1, Fe = D, Te = !0) {
    if (!v || zr(v) || Fn(l())) return null;
    const [$e = v] = ei([v], (d || []).filter((it) => it.op !== "insert")), Oe = Object.fromEntries(Object.entries(D).filter(([it, Pe]) => Pe !== $e[it])), Ue = Q ? Ct() : null, mt = o == null ? void 0 : o();
    Ue && i({
      type: "add",
      entry: {
        id: Ue,
        op: "patch",
        targets: [pt(v)],
        values: Fe === D ? Oe : Fe
      }
    });
    const _e = s({
      kind: "segment",
      lockId: v.id,
      targets: [pt(v)],
      whenBusy: "enqueue",
      // Save against the segment as it is when the task runs, so a save queued behind another
      // save of the same segment sends that save's revision.
      run: (it) => {
        const [Pe] = it.resolveTargets();
        if (!Pe)
          return Ue && i({ type: "discard", key: Ue }), be("The segment changed before its save could run."), null;
        const nt = Object.fromEntries(Object.keys(D).map((xt) => [xt, Pe[xt]]));
        return C(Pe, { ...nt, ...Oe }, {
          recordHistory: ne,
          historyLabel: le,
          pendingChangeId: Ue,
          restoreSelectionOnFailure: Te,
          requestedSelectionId: mt
        });
      }
    });
    if (!_e)
      return Ue && i({ type: "discard", key: Ue }), null;
    const gt = await _e.done;
    return gt.status !== "fulfilled" ? (Ue && i({ type: "discard", key: Ue }), null) : gt.value ?? null;
  }
  async function C(v, D, {
    recordHistory: ne = !0,
    historyLabel: le = null,
    optimisticValues: Q = null,
    pendingChangeId: Fe = null,
    restoreSelectionOnFailure: Te = !0,
    // The selection when the edit was requested, which a queued save captures before it waits.
    requestedSelectionId: $e = o == null ? void 0 : o(),
    onReload: Oe = L,
    onConflict: Ue = w
  } = {}) {
    var xt;
    const mt = A.map((dt) => dt.id), _e = (P == null ? void 0 : P.id) ?? j.current, gt = ne && !n ? Xt() : null;
    be(ne ? "Saving directly to Cove…" : "Restoring history…");
    const it = Fe ?? (Q ? Ct() : null);
    Q && !Fe && i({
      type: "add",
      entry: { id: it, op: "patch", targets: [pt(v)], values: Q }
    });
    const Pe = (dt) => {
      it && i({ type: "confirm", key: it, applied: dt });
    }, nt = async (dt) => {
      if (dt) {
        y((bt) => gn(bt, dt), de.id), Pe(!0);
        return;
      }
      Pe(await Oe() != null);
    };
    try {
      if (n && v.nativeSegmentId == null && v.itemId != null) {
        const at = `draft-update:${de.id}:${v.itemId}:${v.revision}:${D.tagId}:${D.startSec}:${D.endSec ?? "open"}:${D.reviewState ?? v.reviewState}`, z = await oe(`/videos/${de.id}/drafts/${v.itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(at),
            expectedRevision: v.revision,
            startSec: D.startSec,
            endSec: D.endSec,
            tagId: D.tagId,
            reviewState: D.reviewState
          })
        });
        Qe(at), z.performerSlots != null && y((fe) => _n(fe, v.id, z.performerSlots, z.performerSlotRevision), de.id);
        const Z = {
          ...v,
          ...z.draft,
          id: v.id,
          itemId: v.itemId
        };
        return ne && await F(
          "segment.update",
          le || "Changed segment",
          jr(v, n),
          jr(
            Z,
            n
          )
        ), ca(v, D, n) ? await nt(z.editorDelta) : (y((fe) => ({
          ...fe,
          approvedSetVersion: z.approvedSetVersion || fe.approvedSetVersion,
          segments: (fe.segments || []).map((Se) => Se.id === v.id ? Z : Se).sort((Se, he) => Se.startSec - he.startSec || Se.id - he.id)
        }), de.id), Pe(!0)), be(((xt = z.draft) == null ? void 0 : xt.reviewState) === "approved" ? "Approved draft saved" : "Draft saved"), Z;
      }
      const { editorDelta: dt, ...bt } = await oe(`/videos/${de.id}/segments/${v.id}`, {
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
      return ca(v, D, n) ? await nt(dt) : (y((at) => ({
        ...at,
        segments: (at.segments || []).map((z) => z.id === v.id ? Ze : z).sort((z, Z) => z.startSec - Z.startSec || z.id - Z.id)
      }), de.id), Pe(!0)), ne && await F(
        "segment.update",
        le || "Changed segment",
        jr(v, n),
        jr(
          Ze,
          n
        ),
        gt
      ), be(ne ? "Saved to Cove" : "History restored"), Ze;
    } catch (dt) {
      return it && i({ type: "discard", key: it }), it && Te && (o == null || o() === $e) && (ye(mt), ee(_e), _.current = _e, J.current = []), dt.status === 409 ? (be("Conflict — loading the latest segment…"), await Ue()) : be(dt.message || "Unable to save the segment."), null;
    }
  }
  async function S() {
    if (!n) return !1;
    const v = M.filter((le) => Zr(le)).length;
    if (v === 0 || p != null) return !1;
    const D = `complete-review:${de.id}:${m.approvedSetVersion}`, ne = t("publish", -1);
    if (!ne) return !1;
    Le(""), be(`Publishing ${v} Approved draft${v === 1 ? "" : "s"}…`);
    try {
      const le = await oe(`/videos/${de.id}/complete-review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(D),
          expectedApprovedSetVersion: m.approvedSetVersion
        })
      });
      Qe(D), V(rn), ae(!1);
      const Q = await L(), Fe = kd(
        M,
        j.current,
        le.published
      ), Te = Fe ? ut(Q == null ? void 0 : Q.segments, Fe) : null;
      return Te && ee(Te.id), be(`${le.published.length} Approved draft${le.published.length === 1 ? "" : "s"} published to Cove.`), !0;
    } catch (le) {
      const Q = le.status === 409 ? "The approved drafts changed. Review the updated list and try again." : le.message || "Unable to publish the approved drafts.";
      return le.status === 409 && await w(), Le(Q), be(Q), !1;
    } finally {
      ne();
    }
  }
  async function B(v, D, ne) {
    return v ? (y((le) => gn(le, v), de.id), gn(D, v)) : ne();
  }
  async function O(v = null, D = null) {
    const ne = l();
    if (Fn(ne) || Po(ne) || N()) return;
    const le = v != null ? U.current : null, Q = Number.isFinite(le) ? le : u, Fe = Math.min(ge, Q + 20);
    if (Fe <= Q) {
      be("Move the playhead before the end of the video to create a segment.");
      return;
    }
    const Te = hd(M, P, v);
    if (Te.kind === "choose-tag") {
      U.current = Q, be(""), pe(!0);
      return;
    }
    if (Te.kind === "invalid-selection") {
      be("Select a swimlane before creating a segment.");
      return;
    }
    const { tagId: $e } = Te, Oe = `create-draft:${de.id}:${$e}:${Q}`, Ue = n ? null : Xt(), mt = j.current, _e = {
      ...P || {},
      id: X.current--,
      itemId: null,
      nativeSegmentId: null,
      published: !1,
      tagId: $e,
      tagName: D || (P == null ? void 0 : P.tagName) || "Tag segment",
      tagSortName: $e === (P == null ? void 0 : P.tagId) && (P == null ? void 0 : P.tagSortName) || null,
      startSec: Q,
      endSec: Fe,
      // Full mode creates manual drafts already approved; match it so a queued review toggles as displayed.
      reviewState: n ? "approved" : "unreviewed",
      revision: 0,
      updatedAt: null,
      sourceKey: "user",
      sourceRunId: null,
      confidence: null,
      isDerived: !1
    }, gt = au(m, _e), it = Ut(
      kn(gt.segments, gt.segmentGroups || [], gt.performerSlots || []),
      _e.id
    ), Pe = Ct(), nt = s({
      kind: "create",
      lockId: -1,
      whenBusy: "enqueue",
      run: (bt) => dt(bt)
    });
    if (!nt) return;
    i({ type: "add", entry: { id: Pe, taskId: nt.id, op: "insert", segment: _e } }), pe(!1), Te.openTagEditor && (q(_e.id), $.current = _e.id, xe(!0)), k(_e.id), se(it), (await nt.done).status === "cancelled" && (i({ type: "discard", key: Pe }), q(null), j.current === _e.id && k(mt));
    async function dt({ detail: bt, onReload: Ze }) {
      var at;
      try {
        let z, Z = null;
        if (n) {
          const he = await oe(`/videos/${de.id}/drafts`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ operationId: Ye(Oe), tagId: $e, startSec: Q, endSec: Fe })
          });
          Qe(Oe), z = { itemId: (at = he.draft) == null ? void 0 : at.itemId }, Z = he.editorDelta ?? null, he.performerSlots != null && !Z && y((Me) => _n(Me, _e.id, he.performerSlots, he.performerSlotRevision), de.id);
        } else
          z = { nativeSegmentId: (await oe(`/videos/${de.id}/segments`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              tagId: $e,
              startSec: Q,
              endSec: Fe,
              historyReceiptId: Ue
            })
          })).id };
        U.current = null, pe(!1);
        const fe = await B(Z, bt, Ze);
        if (i({ type: "discard", key: Pe }), !fe) {
          y((he) => wo(he, _e.id), de.id), j.current === _e.id && k(mt), be(`Segment created, but the editor could not refresh it. Reload Segment Studio to see the saved segment${Te.openTagEditor ? " and choose its tag again if you picked one" : ""}.`);
          return;
        }
        const Se = ut(fe == null ? void 0 : fe.segments, z);
        Se ? (i({ type: "retarget", temporaryId: _e.id, identity: pt(Se) }), c(_e.id, pt(Se)), Te.openTagEditor && (K.current && ($.current = Se.id), q(Se.id)), j.current === _e.id && (k(Se.id), se(Ut(
          kn(fe.segments || [], fe.segmentGroups || [], fe.performerSlots || []),
          Se.id
        ))), n || await F(
          "segment.create",
          "Created segment",
          Lt([], !1),
          Lt([Se], !1),
          Ue
        )) : (xe(!1), be(`Segment created, but it could not be selected${Te.openTagEditor ? "; choose its tag again if you picked one" : ""}.`));
      } catch (z) {
        throw i({ type: "discard", key: Pe }), y((Z) => wo(Z, _e.id), de.id), j.current === _e.id && k(mt), v != null && pe(!0), be(z.message || "Unable to create the draft."), z;
      } finally {
        q(null);
      }
    }
  }
  function N() {
    return ps(d, P) ? (be("Close the tag field to save the new segment's tag first."), !0) : !1;
  }
  async function I() {
    if (A.length !== 1 || !P || zr(P) || Fn(l()) || N()) return;
    const v = (a == null ? void 0 : a.id) === P.id ? a : P, D = u;
    if (D <= v.startSec || v.endSec != null && D >= v.endSec) {
      be("Move the playhead inside the selected segment before splitting.");
      return;
    }
    const ne = pt(P), le = {
      ...v,
      id: X.current--,
      itemId: null,
      nativeSegmentId: null,
      startSec: D,
      endSec: v.endSec,
      revision: 0,
      updatedAt: null
    }, Q = Ct(), Fe = Ct();
    i({ type: "add", entry: { id: Q, op: "patch", targets: [ne], values: { endSec: D } } }), i({ type: "add", entry: { id: Fe, op: "insert", segment: le } });
    const Te = () => {
      i({ type: "discard", key: Q }), i({ type: "discard", key: Fe });
    }, $e = s({
      kind: "split",
      lockId: P.id,
      targets: [ne],
      whenBusy: "enqueue",
      run: (mt) => Ue(mt)
    });
    if (!$e) {
      Te();
      return;
    }
    (await $e.done).status !== "fulfilled" && Te();
    async function Ue({ detail: mt, resolveTargets: _e, onReload: gt, onConflict: it }) {
      var bt;
      const [Pe] = _e();
      if (!Pe || D <= Pe.startSec || Pe.endSec != null && D >= Pe.endSec) {
        Te(), be(Pe ? "The segment changed before the split could run; move the playhead inside it and split again." : "The segment changed before the split could run.");
        return;
      }
      const nt = `split-draft:${Pe.itemId}:${Pe.revision}:${D}`, xt = n ? null : Lt([Pe], !1), dt = n ? null : Xt();
      try {
        let Ze, at;
        if (n && Pe.nativeSegmentId == null) {
          const fe = await oe(`/videos/${de.id}/drafts/${Pe.itemId}/split`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(nt),
              expectedRevision: Pe.revision,
              splitSec: D
            })
          });
          Qe(nt), Ze = { itemId: (bt = fe.createdDraft) == null ? void 0 : bt.itemId }, at = fe.editorDelta ?? null;
        } else {
          const fe = await oe(`/videos/${de.id}/segments/${Pe.id}/split`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              expectedUpdatedAt: Pe.updatedAt,
              splitSec: D,
              historyReceiptId: dt
            })
          });
          Ze = { nativeSegmentId: fe.id }, at = fe.editorDelta ?? null;
        }
        const z = await B(at, mt, gt), Z = ut(z == null ? void 0 : z.segments, Ze);
        if (Z ? (i({ type: "retarget", temporaryId: le.id, identity: pt(Z) }), c(le.id, pt(Z)), j.current === le.id && k(Z.id)) : j.current === le.id && k(Pe.id), i({ type: "confirm", key: Q, applied: z != null }), i({ type: "discard", key: Fe }), !n) {
          const fe = [
            ut(z == null ? void 0 : z.segments, {
              nativeSegmentId: Pe.nativeSegmentId ?? Pe.id
            }),
            Z
          ].filter(Boolean);
          await F(
            "segment.split",
            "Split segment",
            xt,
            Lt(fe, !1),
            dt
          );
        }
        be(n ? `Segment split; both ranges remain ${Pe.reviewState}.` : "Segment split.");
      } catch (Ze) {
        Te(), j.current === le.id && k(Pe.id), Ze.status === 409 ? await it() : be(Ze.message || "Unable to split the draft.");
      }
    }
  }
  async function ue(v = !1) {
    const D = l();
    if (A.length !== 1 || !P || zr(P) || Fn(D) || Po(D) || N()) return;
    const ne = v ? u : ((a == null ? void 0 : a.id) === P.id ? a : P).startSec, le = n ? null : Xt(), Q = P, Fe = j.current, Te = (a == null ? void 0 : a.id) === Q.id ? a : Q, $e = Te.endSec == null ? null : Te.endSec - Te.startSec, Oe = {
      ...Q,
      id: X.current--,
      itemId: null,
      nativeSegmentId: null,
      startSec: ne,
      endSec: $e == null ? null : ne + $e,
      // Full mode creates the copy as an approved draft, even from a published segment; match it so a
      // queued review toggles as displayed and the copy waits for Publish approved like other drafts.
      reviewState: n ? "approved" : Q.reviewState,
      published: n ? !1 : Q.published,
      revision: 0,
      updatedAt: null
    }, Ue = (E || []).filter((nt) => nt.segmentId === Q.id), mt = Ct(), _e = () => {
      i({ type: "discard", key: mt }), Ue.length > 0 && y((nt) => wo(nt, Oe.id), de.id);
    }, gt = s({
      kind: "duplicate",
      lockId: -1,
      targets: [pt(Q)],
      whenBusy: "enqueue",
      run: (nt) => Pe(nt)
    });
    if (!gt) return;
    i({ type: "add", entry: { id: mt, taskId: gt.id, op: "insert", segment: Oe } }), Ue.length > 0 && y((nt) => _n(nt, Oe.id, Ue), de.id), v || (q(Oe.id), $.current = Oe.id, xe(!0)), k(Oe.id), (await gt.done).status === "cancelled" && (_e(), q(null), j.current === Oe.id && k(Fe));
    async function Pe({ detail: nt, resolveTargets: xt, onReload: dt, onConflict: bt }) {
      var z, Z;
      const [Ze] = xt(), at = Ze ? bd(de.id, Ze, v, ne) : null;
      try {
        if (!Ze) throw new Error("The segment changed before the duplicate could run.");
        const fe = ((z = Y.current) == null ? void 0 : z.operationKey) === at ? Y.current : null;
        let Se = (fe == null ? void 0 : fe.duplicateIdentity) ?? null, he = null;
        if (Se == null && n) {
          const we = Ze.nativeSegmentId == null ? `/videos/${de.id}/drafts/${Ze.itemId}/duplicate` : `/videos/${de.id}/segments/${Ze.nativeSegmentId}/duplicate-draft`, qe = await oe(we, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(at),
              ...Ze.nativeSegmentId == null ? { expectedRevision: Ze.revision } : { expectedUpdatedAt: Ze.updatedAt },
              startSec: v ? ne : null
            })
          });
          Se = zi(!1, qe), he = qe.editorDelta ?? null, Y.current = { operationKey: at, duplicateIdentity: Se };
        } else if (Se == null) {
          const we = await oe(`/videos/${de.id}/segments/${Ze.id}/duplicate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              expectedUpdatedAt: Ze.updatedAt,
              startSec: v ? ne : null,
              historyReceiptId: le
            })
          });
          Se = zi(!0, we), Y.current = { operationKey: at, duplicateIdentity: Se };
        }
        const Me = await B(he, nt, dt);
        _e();
        const Ee = ut(Me == null ? void 0 : Me.segments, Se);
        if (!Ee) {
          j.current === Oe.id && (xe(!1), k(Fe)), be(Me ? "Duplicate created, but it could not be selected; repeat the duplicate shortcut to retry selection." : "Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection.");
          return;
        }
        i({ type: "retarget", temporaryId: Oe.id, identity: pt(Ee) }), c(Oe.id, pt(Ee));
        const Xe = Da(
          Ee,
          Me.performerSlots || [],
          b,
          g,
          Me.segmentGroups || []
        );
        ie(Xe.filters), H(Xe.hideDerivedSegments), !v && K.current && ($.current = Ee.id), j.current === Oe.id && (k(Ee.id), se(Ut(
          kn(Me.segments || [], Me.segmentGroups || [], Me.performerSlots || []),
          Ee.id
        ))), n && Qe(at), Y.current = null, be(v ? "Duplicate created at the playhead." : "Duplicate created in place."), n || await F(
          "segment.duplicate",
          "Duplicated segment",
          Lt([], !1),
          Lt([Ee], !1),
          le
        );
      } catch (fe) {
        throw _e(), j.current === Oe.id && (xe(!1), k(Fe)), at != null && ((Z = Y.current) == null ? void 0 : Z.operationKey) === at ? be("Duplicate created, but the editor could not refresh it; repeat the duplicate shortcut to retry selection.") : fe.status === 409 ? await bt() : be(fe.message || "Unable to duplicate the draft."), fe;
      } finally {
        q(null);
      }
    }
  }
  async function Ie() {
    if (A.length !== 1 || !P) return;
    const v = Number(ke), D = h.trim() === "" ? null : Number(h), ne = Pi(v, D, x);
    if (ne.error) {
      be(ne.error);
      return;
    }
    const le = (a == null ? void 0 : a.id) === P.id ? a : P;
    if (v === le.startSec && D === le.endSec) {
      be("Timing is unchanged.");
      return;
    }
    await R(P, { startSec: v, endSec: D, tagId: le.tagId }, !0, null, !0);
  }
  async function te(v, D) {
    if (A.length !== 1 || !P) return;
    const ne = Pi(v, D, x);
    if (ne.error) {
      be(ne.error);
      return;
    }
    const le = (a == null ? void 0 : a.id) === P.id ? a : P;
    if (v === le.startSec && D === le.endSec) {
      be("Timing is unchanged.");
      return;
    }
    await R(P, { startSec: v, endSec: D, tagId: le.tagId }, !0, null, !0);
  }
  return { acceptHistory: V, recordHistoryAction: F, mutateSegment: R, runSegmentMutation: C, completeReview: S, createSegment: O, splitSegment: I, duplicateSegment: ue, saveTiming: Ie, applyShortcutTiming: te };
}
function Su() {
  const [e, t] = G(() => typeof window < "u" && window.matchMedia(Mi).matches);
  return ve(() => {
    if (typeof window > "u") return;
    const n = window.matchMedia(Mi), o = () => t(n.matches);
    return o(), n.addEventListener("change", o), () => n.removeEventListener("change", o);
  }, []), e;
}
function xu() {
  const [e, t] = G(() => typeof window < "u" && window.matchMedia(Di).matches);
  return ve(() => {
    if (typeof window > "u") return;
    const n = window.matchMedia(Di), o = () => t(n.matches);
    return o(), n.addEventListener("change", o), () => n.removeEventListener("change", o);
  }, []), e;
}
function ku() {
  try {
    return Bl(window.localStorage.getItem(ka));
  } catch {
    return { ...Et };
  }
}
function wu() {
  try {
    return pn(JSON.parse(window.localStorage.getItem(wa) || "[]"));
  } catch {
    return [];
  }
}
function Nu(e) {
  try {
    window.localStorage.setItem(wa, JSON.stringify(pn(e)));
  } catch {
  }
}
function Iu(e) {
  try {
    window.localStorage.setItem(ka, JSON.stringify(e));
  } catch {
  }
}
function Cu() {
  try {
    const e = JSON.parse(window.localStorage.getItem(Ia) || "null");
    return e && Number.isFinite(e.startSec) && (e.endSec == null || Number.isFinite(e.endSec)) ? e : null;
  } catch {
    return null;
  }
}
function $u(e) {
  try {
    return window.localStorage.setItem(Ia, JSON.stringify({
      startSec: e.startSec,
      endSec: e.endSec
    })), !0;
  } catch {
    return !1;
  }
}
function Tu({ status: e }) {
  const t = os[e];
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
function fn({ counts: e }) {
  return r("span", {
    role: "img",
    "aria-label": `${e.unreviewed} unreviewed, ${e.approved} approved, ${e.rejected} rejected`,
    className: "flex shrink-0 items-center gap-0.5 font-mono text-[10px]"
  }, $t.map((t) => r("span", {
    key: t,
    className: "rounded px-1 py-0.5",
    style: {
      ...rs(t),
      filter: e[t] > 0 ? "saturate(1)" : "saturate(0.25)"
    },
    title: `${e[t]} ${t}`
  }, `${zt[t].symbol}${e[t]}`)));
}
function Ru({ videoId: e, segmentId: t, itemId: n, slots: o, revision: i, performerCandidates: a, onOptimisticSave: s = () => {
}, onSaved: l, onRollback: d = null, onConflict: c, confirmRef: u, shortcutRef: m }) {
  const b = Ho(a), [h, g] = G(() => ko(o, b)), [f, x] = G(!1), [w, y] = G(""), L = me(!1), X = o.map((p) => `${p.slotDefinitionId}:${p.performerId || ""}`).join("|"), Y = b.map((p) => yt(p)).join("|"), U = Wa(
    o,
    b
  );
  ve(() => {
    g(ko(o, b)), y("");
  }, [t, n, X, Y]);
  async function $(p = h) {
    if (!L.current) {
      L.current = !0, x(!0), y("Saving performer slots…");
      try {
        const M = ko(o.map((A) => ({
          ...A,
          performerId: p[A.slotDefinitionId] || null
        })), b), P = o.map((A) => {
          const _ = M[A.slotDefinitionId] ? Number(M[A.slotDefinitionId]) : null, J = b.find((q) => String(yt(q)) === String(_));
          return {
            ...A,
            performerId: _,
            performerName: (J == null ? void 0 : J.name) || null
          };
        });
        if (s(P) === !1) {
          y("");
          return;
        }
        const j = await oe(n != null ? `/videos/${e}/drafts/${n}/slots` : `/videos/${e}/segments/${t}/slots`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            revision: i,
            assignments: o.map((A) => ({ slotDefinitionId: A.slotDefinitionId, performerId: M[A.slotDefinitionId] ? Number(M[A.slotDefinitionId]) : null }))
          })
        });
        y("Performer slots saved."), await l(j, {
          beforeState: Vr([{
            segmentId: t,
            itemId: n,
            revision: i,
            slots: o
          }]),
          afterState: Vr([{
            segmentId: t,
            itemId: n,
            revision: j.revision,
            slots: j.slots || []
          }])
        });
      } catch (M) {
        d && await d(o, M), M.status === 409 ? (y("Slot definitions or assignments changed; current values were reloaded."), d || await c()) : y(M.message || "Unable to save performer slots.");
      } finally {
        L.current = !1, x(!1);
      }
    }
  }
  function E(p, M) {
    y(`Option ${M + 1} applied; save to confirm.`), g({ ...h, ...p.assignments });
  }
  async function k(p) {
    const M = { ...h, ...p.assignments };
    g(M), await $(M);
  }
  return ve(() => {
    if (m)
      return m.current = (p) => L.current || !U[p] ? !1 : (k(U[p]), !0), () => {
        m.current = null;
      };
  }), r("div", { className: "space-y-2" }, [
    U.length ? r("section", { key: "recommendations", className: "rounded-md bg-surface p-3", "aria-label": "Auto-assignment options" }, [
      r("h3", { key: "heading", className: "mb-2 text-sm font-semibold text-green-400" }, "Auto-assignment options"),
      r("div", { key: "options", className: "space-y-2" }, U.map((p, M) => r("button", {
        key: M,
        type: "button",
        disabled: f,
        onClick: () => E(p, M),
        className: "flex w-full items-center rounded-md bg-muted/40 px-2 py-1.5 text-left text-xs text-foreground transition-colors hover:bg-muted/70 disabled:opacity-50",
        "aria-label": `Apply option ${M + 1}: ${p.description}`
      }, [
        r("span", { key: "number", className: "mr-2 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded bg-green-600 text-[10px] font-bold text-white" }, M + 1),
        r("span", { key: "description" }, p.description)
      ]))),
      r("p", { key: "hint", className: "mt-2 text-xs text-secondary" }, `Press number keys 1-${U.length} to apply and save`)
    ]) : null,
    r("div", { key: "slots", className: "grid gap-2" }, o.map((p) => r("label", { key: p.slotDefinitionId, className: "space-y-1 rounded-md border border-border bg-surface p-2 text-xs text-secondary" }, [
      r("span", { key: "label", className: "font-semibold uppercase tracking-wide" }, Mt(p)),
      (p.genderHints || []).length ? r("span", { key: "hints", className: "block text-[10px]" }, `Hint: ${(p.genderHints || []).map(to).join(" · ")}`) : null,
      r("select", { key: "select", value: h[p.slotDefinitionId] || "", disabled: f, onChange: (M) => g({ ...h, [p.slotDefinitionId]: M.target.value }), className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm text-foreground" }, [
        r("option", { key: "clear", value: "" }, "No performer assigned"),
        ...Va(b, b, p.genderHints).map((M) => r("option", { key: yt(M), value: yt(M) }, M.name))
      ])
    ]))),
    r("div", { key: "actions", className: "flex items-center gap-3" }, [r("button", { key: "save", ref: u, type: "button", disabled: f, onClick: () => $(), className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50" }, "Save performer slots"), r("span", { key: "message", role: "status", className: "text-xs text-secondary" }, w)])
  ]);
}
function Eu({ videoId: e, targets: t, performerCandidates: n, onSaved: o, onConflict: i, shortcutRef: a, acquireSaveLock: s = () => () => {
} }) {
  var $;
  const l = (($ = t[0]) == null ? void 0 : $.slots) || [], d = Ho(n), c = Wa(
    l,
    d
  ), u = "__mixed__", m = () => Object.fromEntries(l.map((E, k) => {
    const p = t.map((M) => {
      var P;
      return String(((P = M.slots[k]) == null ? void 0 : P.performerId) || "");
    });
    return [E.slotDefinitionId, p.every((M) => M === p[0]) ? p[0] : u];
  })), [b, h] = G(m), [g, f] = G(!1), [x, w] = G(""), y = me(!1), L = t.map((E) => `${E.itemId ?? `native:${E.segmentId}`}:${E.revision}:${E.slots.map((k) => `${k.slotDefinitionId}:${k.performerId || ""}`).join(",")}`).join("|");
  ve(() => {
    h(m());
  }, [L]);
  async function X(E = b) {
    if (y.current) return;
    const k = s();
    if (!k) {
      w("Wait for the current save to finish before saving performer slots.");
      return;
    }
    y.current = !0, f(!0), w(`Saving performer slots for ${t.length} segments…`);
    const p = [];
    try {
      for (const M of t) {
        const P = M.slots.map((A, _) => {
          const J = E[l[_].slotDefinitionId];
          return {
            slotDefinitionId: A.slotDefinitionId,
            performerId: J === u ? A.performerId || null : J ? Number(J) : null
          };
        }), j = await oe(M.itemId != null ? `/videos/${e}/drafts/${M.itemId}/slots` : `/videos/${e}/segments/${M.segmentId}/slots`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ revision: M.revision, assignments: P })
        });
        p.push({
          segmentId: M.segmentId,
          itemId: M.itemId,
          revision: j.revision,
          slots: j.slots || []
        });
      }
      w("Performer slots saved."), await o({
        beforeState: Vr(t),
        afterState: Vr(p)
      });
    } catch (M) {
      const P = await i();
      M.status === 409 ? w(P ? "Slot definitions or assignments changed; current values were reloaded." : "Slot definitions or assignments changed, but the latest values could not be reloaded.") : w(M.message || (P ? "The completed assignments were reloaded after a partial save." : "Some assignments may have saved, but the latest values could not be reloaded."));
    } finally {
      y.current = !1, f(!1), k();
    }
  }
  function Y(E, k) {
    w(`Option ${k + 1} applied; save to confirm.`), h({ ...b, ...E.assignments });
  }
  async function U(E) {
    const k = { ...b, ...E.assignments };
    h(k), await X(k);
  }
  return ve(() => {
    if (a)
      return a.current = (E) => y.current || !c[E] ? !1 : (U(c[E]), !0), () => {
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
        onClick: () => Y(E, k),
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
      r("span", { key: "label", className: "font-semibold uppercase tracking-wide" }, Mt(E)),
      r("select", {
        key: "select",
        value: b[E.slotDefinitionId] || "",
        disabled: g,
        onChange: (k) => h({ ...b, [E.slotDefinitionId]: k.target.value }),
        className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm text-foreground"
      }, [
        b[E.slotDefinitionId] === u ? r("option", { key: "mixed", value: u }, "Mixed — leave unchanged") : null,
        r("option", { key: "clear", value: "" }, "No performer assigned"),
        ...Va(d, d, E.genderHints).map((k) => r("option", {
          key: yt(k),
          value: yt(k)
        }, k.name))
      ])
    ]))),
    r("div", { key: "actions", className: "flex items-center gap-3" }, [
      r("button", {
        key: "save",
        type: "button",
        disabled: g,
        onClick: () => X(),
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
function Au(e, t) {
  if (e != null && e.loading) return "Loading origin…";
  const n = Array.isArray(e == null ? void 0 : e.items) ? e.items : [];
  if (n.length === 0) return Ht(t);
  const o = [...new Set(n.map((i) => Ht(i.sourceKey, i.sourceDisplayName)))];
  return o.length === 1 ? o[0] : `${o[0]} +${o.length - 1}`;
}
function oo() {
  return r("span", {
    title: "Derived segment",
    "aria-label": "Derived segment",
    className: "inline-flex h-4 w-4 shrink-0 items-center justify-center rounded text-xs font-semibold text-accent"
  }, "↳");
}
function cr({ name: e, className: t = "h-3.5 w-3.5" }) {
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
function Mu({ hidden: e }) {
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
function Du({ segment: e, provenance: t }) {
  var u;
  const [n, o] = G(!1), i = e.itemId != null ? `item:${e.itemId}` : e.nativeSegmentId != null ? `native:${e.nativeSegmentId}` : null, a = t.key === i ? t : { loading: !0, error: null, items: [] }, s = Array.isArray(a.items) ? a.items : [], l = `segment-provenance-${e.id}`, d = Au(a, e.sourceKey), c = e.confidence == null ? "" : ` · ${Math.round(e.confidence * 100)}%`;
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
        const b = m.modelIdentifier || m.modelKey, h = m.value == null ? null : typeof m.value == "string" ? m.value : JSON.stringify(m.value);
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
          b ? r(
            "div",
            { key: "model", className: "text-secondary" },
            `Model ${b}${m.modelVersion ? ` · ${m.modelVersion}` : ""}`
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
function Ou({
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
  const [m, b] = G([]), h = e.flatMap((w) => w.lanes.map((y) => y.key)), g = h.join("|");
  ve(() => {
    const w = new Set(h);
    b((y) => y.filter((L) => w.has(L)));
  }, [g]);
  const f = Jr(t), x = !!ds(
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
      a ? r(fn, { key: "counts", counts: f }) : null
    ]),
    r(
      "p",
      { key: "actions", className: "rounded-md border border-border bg-surface px-3 py-2 text-xs text-secondary" },
      Ec({ mergeable: x, reviewable: a, tagEditable: s, slotsEditable: l })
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
    ...e.map((w) => r("section", {
      key: w.key,
      "data-selected-segment-group": w.key,
      className: "space-y-1.5"
    }, [
      r("div", { key: "heading", className: "flex items-center justify-between gap-2 px-1" }, [
        r("h3", { key: "name", className: "truncate text-xs font-semibold uppercase tracking-wide text-secondary" }, w.name),
        r("span", { key: "count", className: "shrink-0 text-[10px] text-secondary" }, `${w.selectedCount} selected`)
      ]),
      ...w.lanes.map((y) => {
        const L = m.includes(y.key), X = y.markers.some(({ segment: U }) => U.id === n), Y = `selected-segment-lane-${y.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
        return r("div", {
          key: y.key,
          "data-selected-segment-lane": y.key,
          className: `rounded-md border ${X ? "border-accent bg-accent/10" : "border-border bg-surface"}`
        }, [
          r("button", {
            key: "toggle",
            type: "button",
            "aria-expanded": L,
            "aria-controls": Y,
            "aria-current": X ? "true" : void 0,
            onClick: () => b((U) => L ? U.filter(($) => $ !== y.key) : [...U, y.key]),
            className: "flex w-full items-center gap-2 px-2 py-2 text-left"
          }, [
            r("span", { key: "indicator", "aria-hidden": "true", className: "text-xs text-secondary" }, L ? "▾" : "▸"),
            r("span", { key: "label", className: "min-w-0 flex-1 truncate text-xs font-semibold text-foreground" }, br(y)),
            r("span", { key: "count", className: "shrink-0 text-[10px] text-secondary" }, String(y.selectedCount)),
            a ? r(fn, { key: "states", counts: y.counts }) : null
          ]),
          L ? r("div", {
            key: "segments",
            id: Y,
            className: "space-y-1 border-t border-border p-1.5"
          }, y.markers.map(({ segment: U }) => {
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
                Ht(U.sourceKey)
              )
            ]);
          })) : null
        ]);
      })
    ]))
  ]);
}
const Qt = {
  resetKey: "segment-studio",
  defaultFilter: { page: 1, perPage: 24, sort: "title", direction: "asc" },
  defaultObjectFilter: {},
  defaultDisplayMode: "grid",
  allowedDisplayModes: ["grid", "list"]
}, ti = "com.midnightrider.segment-studio", Pu = /* @__PURE__ */ new Set(["hasSegments"]), Lu = /* @__PURE__ */ new Set(["segment_count", "unreviewed_count"]), ju = {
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
function mr(e, t, n) {
  return { extensionId: ti, filterId: e, modifier: t, value: n };
}
function ua(e) {
  return typeof e == "boolean" ? e : e === "has" ? !0 : e === "none" ? !1 : null;
}
function ma(e) {
  const t = Qr(e == null ? void 0 : e.value), n = Qr(e == null ? void 0 : e.excludes), o = { INCLUDES_ALL: "includesall", EXCLUDES: "excludes", IS_NULL: "isnull", NOT_NULL: "notnull" }[e == null ? void 0 : e.modifier] ?? "includes";
  return o === "isnull" || o === "notnull" ? mr("segment-tags", o, {}) : t.length === 0 && (o === "excludes" || n.length === 0) ? null : mr("segment-tags", o, {
    ...t.length > 0 ? { value: t } : {},
    ...n.length > 0 && o !== "excludes" ? { excludes: n } : {},
    ...(e == null ? void 0 : e.depth) === -1 ? { depth: -1 } : {}
  });
}
function Lo(e = {}, { fullMode: t = !0 } = {}) {
  var x, w, y;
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
  if (!n.some((L) => Object.hasOwn(e, L))) return e;
  const o = { ...e };
  n.forEach((L) => delete o[L]);
  const i = [], a = ua(((x = e.hasSegmentsCriterion) == null ? void 0 : x.value) ?? e.segments);
  a !== null && i.push(mr("has-segments", "equals", a));
  const s = ((w = e.reviewStateCriterion) == null ? void 0 : w.value) ?? e.reviewState;
  t && ["unreviewed", "approved", "rejected"].includes(s) && i.push(mr("review-state", "equals", s));
  const l = ua(((y = e.shotBoundariesCriterion) == null ? void 0 : y.value) ?? e.shotBoundaries);
  t && l !== null && i.push(mr("has-shot-boundaries", "equals", l));
  const d = Number(e.segmentTagId ?? e.tagId) || null, c = e.segmentTagsCriterion ? ma(e.segmentTagsCriterion) : d ? ma({ value: [d] }) : null;
  c && i.push(c);
  const u = Qr(e.videoTagIds);
  u.length > 0 && !o.tagsCriterion && (o.tagsCriterion = { modifier: "INCLUDES", value: u });
  const m = Qr(e.performerIds);
  m.length > 0 && !o.performersCriterion && (o.performersCriterion = { modifier: "INCLUDES", value: m });
  const b = Number(e.studioId) || null;
  b && !o.studiosCriterion && (o.studiosCriterion = { modifier: "INCLUDES", value: [b] });
  const h = Array.isArray(e.extensionCriteria) ? e.extensionCriteria : [], g = new Set(h.filter((L) => (L == null ? void 0 : L.extensionId) === ti).map((L) => L.filterId)), f = [...h, ...i.filter((L) => !g.has(L.filterId))];
  return f.length > 0 ? o.extensionCriteria = f : delete o.extensionCriteria, o;
}
const Fu = Object.freeze(["review-state", "has-shot-boundaries"]);
function Gu(e = {}) {
  const t = Array.isArray(e.extensionCriteria) ? e.extensionCriteria : [], n = (a) => (a == null ? void 0 : a.extensionId) === ti && Fu.includes(a.filterId);
  if (!t.some(n)) return e;
  const o = { ...e }, i = t.filter((a) => !n(a));
  return i.length > 0 ? o.extensionCriteria = i : delete o.extensionCriteria, o;
}
function jo(e) {
  return Lu.has(e == null ? void 0 : e.sort) ? { ...e, sort: Qt.defaultFilter.sort, direction: Qt.defaultFilter.direction } : e;
}
function Yr(e) {
  return Array.isArray(e) ? e.map(Yr) : !e || typeof e != "object" ? e : Object.fromEntries(Object.entries(e).map(([t, n]) => [
    t,
    t === "modifier" && typeof n == "string" ? ju[n] ?? n : Yr(n)
  ]));
}
function _u(e, t, { fullMode: n = !0 } = {}) {
  var d;
  const o = jo(e), i = {
    page: o.page || 1,
    perPage: o.perPage || Qt.defaultFilter.perPage,
    sort: o.sort || Qt.defaultFilter.sort,
    direction: o.direction || Qt.defaultFilter.direction
  };
  o.q && (i.q = o.q), i.sort === "random" && Number.isInteger(o.seed) && o.seed > 0 && (i.seed = o.seed);
  const a = { ...Lo(t, { fullMode: n }) };
  delete a.includeCompilationGroups;
  const { _filterExpression: s, ...l } = a;
  return {
    findFilter: i,
    objectFilter: Yr(l),
    ...(d = s == null ? void 0 : s.children) != null && d.length ? { filterExpression: Yr(s) } : {}
  };
}
function Bu(e) {
  return e.filter((t) => !Pu.has(t.id));
}
function Ku(e, t) {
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
function xr(e, t, n) {
  e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.preventDefault(), t(n));
}
function Ss(e, t, n) {
  e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || (e.preventDefault(), window.history.length > 1 ? window.history.back() : t(n));
}
function Qr(e) {
  const t = Array.isArray(e) ? e : String(e || "").split(",");
  return [...new Set(t.map(Number).filter((n) => Number.isInteger(n) && n > 0))];
}
function Uu(e, t, n, o = null, i = !1) {
  const a = new Set(e), s = t.indexOf(o), l = t.indexOf(n);
  if (i && s >= 0 && l >= 0) {
    const d = Math.min(s, l), c = Math.max(s, l);
    t.slice(d, c + 1).forEach((u) => a.add(u));
  } else a.has(n) ? a.delete(n) : a.add(n);
  return a;
}
function xs({ item: e, showReviewStates: t = !1 }) {
  return e.segmentCount === 0 ? r("div", { className: "text-[11px]" }, r(Xi, null, "No tag segments")) : t ? r("div", { className: "flex flex-wrap items-center gap-1 text-[11px]" }, $t.flatMap((n) => {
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
    r(Xi, null, `${e.segmentCount} tag segment${e.segmentCount === 1 ? "" : "s"}`)
  );
}
function ks({ item: e, selected: t, selectionActive: n, onSelect: o }) {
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
function zu({ item: e, onNavigate: t, showReviewStates: n = !1, selected: o = !1, selectionActive: i = !1, onSelect: a = null }) {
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
      onClick: (l) => xr(l, t, s),
      className: "absolute inset-0 z-[1] rounded-md focus:outline-none focus:ring-2 focus:ring-accent",
      "aria-label": `Open segment editor for ${e.title}`
    }),
    r("div", { key: "media", className: "relative aspect-video bg-black" }, [
      r("img", { key: "image", src: `/api/videos/${e.videoId}/image?maxDimension=640&v=${encodeURIComponent(e.updatedAt)}`, alt: "", loading: "lazy", className: "h-full w-full object-cover" }),
      r(ks, { key: "selection", item: e, selected: o, selectionActive: i, onSelect: a }),
      e.duration > 0 ? r("span", { key: "duration", className: "absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[11px] font-medium text-white" }, Sl(e.duration)) : null
    ]),
    r("div", { key: "body", className: "flex flex-1 flex-col gap-1.5 p-2.5" }, [
      r("div", { key: "title", className: "line-clamp-2 text-sm font-semibold leading-snug text-foreground" }, e.title),
      r("div", { key: "meta", className: "flex min-h-4 flex-wrap gap-2 text-[11px] text-secondary" }, [
        e.date ? r("span", { key: "date" }, e.date) : null,
        e.organized ? r("span", { key: "organized" }, "Organized") : null,
        e.isVr ? r("span", { key: "vr" }, "VR") : null
      ]),
      r("div", { key: "segments", className: "mt-auto border-t border-border/50 pt-1.5" }, r(xs, { item: e, showReviewStates: n }))
    ])
  ]);
}
function Hu({ item: e, onNavigate: t, showReviewStates: n = !1, selected: o = !1, selectionActive: i = !1, onSelect: a = null }) {
  const s = { page: "segment-studio", id: e.videoId };
  return r("article", {
    onClick: i ? (l) => {
      l.button === 0 && a(e.videoId, l.shiftKey);
    } : void 0,
    className: `group relative overflow-hidden rounded-md border bg-card ${i ? "cursor-pointer" : ""} ${o ? "border-accent ring-2 ring-accent" : "border-border"}`
  }, [
    r(ks, { key: "selection", item: e, selected: o, selectionActive: i, onSelect: a }),
    r(i ? "div" : "a", {
      key: "link",
      href: i ? void 0 : `/segment-studio/${e.videoId}`,
      onClick: i ? void 0 : (l) => xr(l, t, s),
      className: "flex items-center gap-3 text-left hover:bg-muted/20 focus:outline-none focus:ring-2 focus:ring-accent",
      "aria-label": `Open segment editor for ${e.title}`
    }, [
      r("img", { key: "image", src: `/api/videos/${e.videoId}/image?maxDimension=320&v=${encodeURIComponent(e.updatedAt)}`, alt: "", loading: "lazy", className: "aspect-video h-20 shrink-0 bg-black object-cover" }),
      r("div", { key: "copy", className: "min-w-0 flex-1 py-2" }, [
        r("div", { key: "title", className: "truncate text-sm font-semibold text-foreground" }, e.title),
        r(xs, { key: "segments", item: e, showReviewStates: n })
      ]),
      r("span", { key: "action", "aria-hidden": "true", className: "shrink-0 px-3 text-secondary" }, "›")
    ])
  ]);
}
function ni({ active: e, onNavigate: t, showBin: n = !1, profile: o }) {
  const i = Cd(o);
  return r("nav", { "aria-label": "Segment Studio", className: "flex items-end justify-between gap-3 border-b border-border" }, [
    r("div", { key: "tabs", className: "flex gap-1" }, i.map((a) => r("a", {
      key: a.key,
      href: a.href,
      onClick: (s) => xr(s, t, a.route),
      "aria-current": e === a.key ? "page" : void 0,
      className: `border-b-2 px-4 py-2 text-sm font-semibold ${e === a.key ? "border-accent text-foreground" : "border-transparent text-secondary hover:text-foreground"}`
    }, a.label))),
    r("div", { key: "actions", className: "mb-1 flex items-center gap-2" }, [
      n && Kn(
        o,
        on.recyclingBinView
      ) ? r(ws, { key: "bin", onNavigate: t }) : null,
      r(Ns, { key: "settings", onNavigate: t })
    ])
  ]);
}
const Fo = "segment-studio:recycling-bin-changed";
function qu(e) {
  if (e == null) return "Recycling bin";
  const t = Number(e);
  return !Number.isFinite(t) || t < 0 ? "Recycling bin" : `Recycling bin (${Math.trunc(t)})`;
}
function gr() {
  window.dispatchEvent(new CustomEvent(Fo));
}
function ws({ onNavigate: e, compact: t = !1 }) {
  const [n, o] = G(null);
  ve(() => {
    let a = !1, s = 0;
    const l = async () => {
      const c = ++s;
      try {
        const u = await oe("/bin"), m = Number(u == null ? void 0 : u.totalCount);
        !a && c === s && o(Number.isFinite(m) && m >= 0 ? Math.trunc(m) : null);
      } catch {
        !a && c === s && o(null);
      }
    }, d = () => {
      l();
    };
    return l(), window.addEventListener(Fo, d), window.addEventListener("focus", d), () => {
      a = !0, window.removeEventListener(Fo, d), window.removeEventListener("focus", d);
    };
  }, []);
  const i = qu(n);
  return r("a", {
    href: "/segment-studio/bin",
    onClick: (a) => xr(a, e, { page: "segment-studio", slug: "bin" }),
    "aria-label": n == null ? "Open recycling bin" : `Open recycling bin, ${n} item${n === 1 ? "" : "s"}`,
    className: `inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 ${t ? "text-xs" : "text-sm"} font-medium text-foreground hover:border-accent/60 hover:bg-muted/40`
  }, [r("span", { key: "icon", "aria-hidden": "true" }, "♲"), r("span", { key: "label" }, i)]);
}
function Ns({ onNavigate: e, compact: t = !1 }) {
  return r("a", {
    href: "/segment-studio/settings",
    onClick: (n) => xr(n, e, { page: "segment-studio", slug: "settings" }),
    "aria-label": "Segment Studio settings",
    className: `inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 ${t ? "text-xs" : "text-sm"} font-medium text-foreground hover:border-accent/60 hover:bg-muted/40`
  }, [r("span", { key: "icon", "aria-hidden": "true" }, "⚙"), r("span", { key: "label" }, "Settings")]);
}
function Wu({ mode: e, onModeChange: t, disabled: n = !1 }) {
  function o(i) {
    const a = Eo(i.target.value);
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
function Vu({ minimum: e, maximum: t, onChange: n }) {
  const o = me(null), [i, a] = G("maximum"), s = (b, h) => {
    const g = Yl(e, t, b, h);
    a(g.coincidentTop), n({ minimum: g.minimum, maximum: g.maximum });
  }, l = (b, h) => {
    var f;
    const g = (f = o.current) == null ? void 0 : f.getBoundingClientRect();
    g && s(b, Jl(h.clientX, g.left, g.width));
  }, d = (b, h) => {
    var g, f;
    h.preventDefault(), (f = (g = h.currentTarget).setPointerCapture) == null || f.call(g, h.pointerId), l(b, h);
  }, c = (b, h) => {
    var g, f;
    (f = (g = h.currentTarget).hasPointerCapture) != null && f.call(g, h.pointerId) && l(b, h);
  }, u = (b, h) => {
    const g = b === "minimum" ? e : t, f = b === "minimum" ? 0 : e, x = b === "minimum" ? t : 1, w = h.shiftKey ? 0.1 : 0.01;
    let y = null;
    ["ArrowLeft", "ArrowDown"].includes(h.key) && (y = g - w), ["ArrowRight", "ArrowUp"].includes(h.key) && (y = g + w), h.key === "PageDown" && (y = g - 0.1), h.key === "PageUp" && (y = g + 0.1), h.key === "Home" && (y = f), h.key === "End" && (y = x), y != null && (h.preventDefault(), s(b, Math.min(x, Math.max(f, y))));
  }, m = (b, h) => r("span", {
    key: b,
    role: "slider",
    tabIndex: 0,
    "aria-label": b === "minimum" ? "Minimum AI confidence" : "Maximum AI confidence",
    "aria-valuemin": Math.round((b === "minimum" ? 0 : e) * 100),
    "aria-valuemax": Math.round((b === "minimum" ? t : 1) * 100),
    "aria-valuenow": Math.round(h * 100),
    "aria-valuetext": `${Math.round(h * 100)} percent`,
    onPointerDown: (g) => d(b, g),
    onPointerMove: (g) => c(b, g),
    onKeyDown: (g) => u(b, g),
    className: "absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize rounded-full border-2 border-accent bg-card shadow focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-card",
    style: {
      left: `${h * 100}%`,
      touchAction: "none",
      zIndex: e === t && i === b ? 2 : 1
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
function Ju({ saving: e, error: t, onSelect: n, onClose: o }) {
  const i = me(null);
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
    onKeyDownCapture: (s) => At(s, { onCancel: a })
  }, r("section", {
    ref: i,
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-first-segment-tag-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
    r(pr, {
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
function Yu({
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
  const m = jt(e), b = [...new Map((a || []).map((y) => [
    Number(y.tagId),
    y.tagName || `Tag ${y.tagId}`
  ])).entries()].sort((y, L) => y[1].localeCompare(L[1]) || y[0] - L[0]), h = new Set((a || []).map((y) => Number(y.tagId))), g = (s || []).filter((y) => Number(y.id) === m.segmentGroupId || (y.tags || []).some((L) => h.has(Number(L.tagId)))), f = (y) => d(jt({ ...m, ...y })), x = (y) => f({
    reviewStates: m.reviewStates.includes(y) ? m.reviewStates.filter((L) => L !== y) : [...m.reviewStates, y]
  }), w = (y) => `rounded-md border px-2.5 py-1.5 text-xs font-medium ${y ? "border-accent bg-accent/20 text-foreground" : "border-border bg-card text-secondary hover:bg-muted/40"}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (y) => {
      y.target === y.currentTarget && u();
    },
    onKeyDownCapture: (y) => At(y, { onCancel: u })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-editor-filters-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
        r("div", { className: "flex flex-wrap gap-2" }, $t.map((y) => {
          const L = m.reviewStates.includes(y), X = zt[y];
          return r("button", {
            key: y,
            type: "button",
            onClick: () => x(y),
            "aria-pressed": L,
            className: w(L)
          }, `${X.symbol} ${y} (${i[y] || 0})`);
        }))
      ]) : null,
      l ? r("fieldset", { key: "performer", className: "space-y-2" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "Performer"),
        r("p", { className: "text-xs text-secondary" }, "Any assigned slot may match the selected performer."),
        r("div", { className: "flex flex-wrap gap-2" }, [
          r("button", {
            key: "any",
            type: "button",
            onClick: () => f({ performerId: null }),
            "aria-pressed": m.performerId == null,
            className: w(m.performerId == null)
          }, "All performers"),
          ...n.map((y) => {
            const L = Number(yt(y));
            return r("button", {
              key: L,
              type: "button",
              onClick: () => f({ performerId: L }),
              "aria-pressed": m.performerId === L,
              className: w(m.performerId === L)
            }, y.name);
          })
        ])
      ]) : null,
      r("div", { key: "native-scope", className: "grid gap-3 sm:grid-cols-2" }, [
        r("label", { key: "tag", className: "space-y-1 text-xs text-secondary" }, [
          r("span", { key: "label" }, "Tag"),
          r("select", {
            key: "select",
            value: m.tagId ?? "",
            onChange: (y) => f({
              tagId: y.target.value === "" ? null : Number(y.target.value)
            }),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "all", value: "" }, "All tags"),
            ...b.map(([y, L]) => r("option", { key: y, value: y }, L))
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
            onChange: (y) => f({
              segmentGroupId: y.target.value === "" ? null : y.target.value === "ungrouped" ? "ungrouped" : Number(y.target.value)
            }),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "all", value: "" }, "All Segment groups"),
            ...g.map((y) => r("option", { key: y.id, value: y.id }, y.name)),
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
            onClick: () => f({ sourceKey: null }),
            "aria-pressed": m.sourceKey == null,
            className: w(m.sourceKey == null)
          }, "All provenance"),
          ...o.map((y) => r("button", {
            key: y,
            type: "button",
            onClick: () => f({ sourceKey: y }),
            "aria-pressed": m.sourceKey === y,
            title: y,
            className: w(m.sourceKey === y)
          }, Ht(y)))
        ])
      ]),
      r("fieldset", { key: "confidence", className: "space-y-3" }, [
        r("legend", { className: "text-sm font-semibold text-foreground" }, "AI confidence"),
        r(
          "p",
          { className: "text-xs text-secondary" },
          "The confidence range applies only to AI segments that record confidence; manual and unscored segments remain visible."
        ),
        r(Vu, {
          minimum: m.confidenceMin,
          maximum: m.confidenceMax,
          onChange: ({ minimum: y, maximum: L }) => f({
            confidenceMin: y,
            confidenceMax: L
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
            onChange: (y) => f({
              includeUnscored: y.target.checked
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
          onChange: (y) => c(y.target.checked),
          className: "h-4 w-4 accent-[var(--color-accent)]"
        }),
        r(Mu, { key: "icon", hidden: t }),
        r("span", { key: "label" }, "Hide derived segments")
      ]) : null
    ]),
    r("footer", { key: "footer", className: "flex items-center justify-between gap-3 border-t border-border px-5 py-4" }, [
      r("button", {
        key: "reset",
        type: "button",
        onClick: () => {
          d(jt({})), l && c(!1);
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
const Is = "segment-studio-editor-history";
function Qu({ history: e, historySaving: t, anchorRef: n, onRestore: o, onClose: i }) {
  const a = me(null);
  return ve(() => {
    const s = (d) => {
      Ic(d.target, a.current, n == null ? void 0 : n.current) && i();
    }, l = (d) => {
      var m, b, h;
      if (d.key !== "Escape" || d.defaultPrevented || document.querySelector("[role='dialog'], [aria-modal='true']")) return;
      const c = document.activeElement, u = c instanceof Element && (((m = a.current) == null ? void 0 : m.contains(c)) || ((b = n == null ? void 0 : n.current) == null ? void 0 : b.contains(c)));
      d.preventDefault(), i(), u && ((h = n == null ? void 0 : n.current) == null || h.focus({ preventScroll: !0 }));
    };
    return document.addEventListener("pointerdown", s), document.addEventListener("keydown", l), () => {
      document.removeEventListener("pointerdown", s), document.removeEventListener("keydown", l);
    };
  }, [n, i]), r("div", {
    ref: a,
    id: Is,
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
function Xu({ reviewMode: e, bindings: t, onClose: n }) {
  const o = vr.filter((l) => Bn(l, e)), i = Bi(o, 1)[0], a = Bi(o), s = ({ category: l, shortcuts: d }) => {
    const c = d.map((u) => r("div", { key: u.id, className: "flex items-center justify-between text-sm" }, [
      r("span", { key: "description", className: "min-w-0 flex-1 text-foreground" }, u.description),
      r(
        "span",
        { key: "bindings", className: "ml-4 flex shrink-0 flex-wrap justify-end gap-2" },
        (t[u.id] ? t[u.id].length > 0 ? t[u.id] : ["Unassigned"] : u.bindings.map(La)).map((m, b) => r("kbd", { key: `${u.id}:${b}`, className: "rounded bg-surface px-2 py-0.5 font-mono text-xs text-foreground" }, m))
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
    onKeyDownCapture: (l) => At(l, { onCancel: n })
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
function Zu({
  examples: e,
  exporting: t,
  removingExampleId: n,
  onExport: o,
  onRemove: i,
  onClose: a
}) {
  const s = Jc(e), [l, d] = G([]), c = s.map((u) => u.tagName).join("|");
  return ve(() => {
    const u = new Set(s.map((m) => m.tagName));
    d((m) => m.filter((b) => u.has(b)));
  }, [c]), r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (u) => {
      u.target === u.currentTarget && !t && n == null && a();
    },
    onKeyDownCapture: (u) => At(u, {
      onCancel: t || n != null ? void 0 : a
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-examples-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
    className: "flex max-h-[82vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    style: { maxHeight: "calc(100dvh - 2rem)" }
  }, [
    r("header", { key: "header", className: "border-b border-border px-5 py-4" }, [
      r("h2", { key: "title", id: "segment-studio-examples-title", className: "text-lg font-semibold text-foreground" }, "AI Feedback"),
      r("p", { key: "description", className: "mt-1 text-sm text-secondary" }, `${e.length} registered-AI example${e.length === 1 ? "" : "s"} in this video. Expand a tag to inspect or restore examples before export.`)
    ]),
    r("div", { key: "body", className: "min-h-0 flex-1 overflow-y-auto p-5" }, [
      r("div", { key: "items", className: "space-y-3" }, e.length ? s.map((u, m) => {
        const b = l.includes(u.tagName), h = `incorrect-example-tag-${m}`;
        return r("section", {
          key: u.tagName,
          className: "overflow-hidden rounded-md border border-border bg-card"
        }, [
          r("button", {
            key: "toggle",
            type: "button",
            "aria-expanded": b,
            "aria-controls": h,
            onClick: () => d((g) => b ? g.filter((f) => f !== u.tagName) : [...g, u.tagName]),
            className: "flex w-full items-center gap-2 px-3 py-2 text-left",
            style: { background: eo(!1) }
          }, [
            r(
              "span",
              { key: "indicator", "aria-hidden": "true", className: "text-xs text-secondary" },
              b ? "▾" : "▸"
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
          b ? r("div", {
            key: "examples",
            id: h,
            className: "divide-y divide-border border-t border-border"
          }, u.examples.map((g) => {
            const f = `${Ge(g.startSec)}${g.endSec == null ? "" : ` – ${Ge(g.endSec)}`}`, x = n === g.id;
            return r("div", {
              key: g.id,
              className: "flex items-center justify-between gap-3 px-3 py-2 text-sm"
            }, [
              r(
                "span",
                { key: "time", className: "font-mono text-xs text-secondary" },
                f
              ),
              r("button", {
                key: "remove",
                type: "button",
                disabled: t || n != null,
                onClick: () => i(g),
                "aria-label": `${x ? "Restoring" : "Restore to review"} ${u.tagName} example at ${f}`,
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
function em({ segments: e, onSelect: t, onClose: n }) {
  const [o, i] = G(""), [a, s] = G(0), l = me(null), d = We(() => Xd(e, o), [e, o]), c = Math.min(a, Math.max(0, d.length - 1)), u = ec(d);
  ve(() => {
    var b;
    (b = l.current) == null || b.scrollIntoView({ block: "nearest" });
  }, [c, o]);
  const m = () => {
    const b = d[c];
    b && t(b.segment || b);
  };
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-start justify-center bg-black/70 p-4 pt-[10vh]",
    onMouseDown: (b) => {
      b.target === b.currentTarget && n();
    }
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-quick-search-title",
    tabIndex: -1,
    className: "flex max-h-[75vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg border border-border bg-card shadow-2xl",
    onKeyDownCapture: (b) => {
      var h;
      if (b.key === "Tab")
        Zt(b);
      else if (b.key === "Escape")
        b.preventDefault(), b.stopPropagation(), n();
      else if (b.key === "ArrowDown" || b.key === "ArrowUp") {
        b.preventDefault(), b.stopPropagation();
        const g = b.key === "ArrowDown" ? 1 : -1;
        s((f) => d.length ? (f + g + d.length) % d.length : 0);
      } else b.key === "Enter" && !((h = b.nativeEvent) != null && h.isComposing) && (b.preventDefault(), b.stopPropagation(), m());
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
        onChange: (b) => {
          i(b.target.value), s(0);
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
    }, d.length ? d.flatMap((b, h) => {
      var Y;
      const g = b.segment || b, f = g.endSec == null ? Ge(g.startSec) : `${Ge(g.startSec)} – ${Ge(g.endSec)}`, x = `${Ht(g.sourceKey)}${g.confidence == null ? "" : ` · ${Math.round(g.confidence * 100)}%`}`, w = h === c, y = h > 0 ? d[h - 1].groupKey : null, L = u && b.groupKey !== y ? r("div", {
        key: `group:${b.groupKey}`,
        role: "presentation",
        className: "mb-1 mt-2 rounded-md border border-border bg-muted/30 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-secondary first:mt-0"
      }, b.groupName) : null, X = r("button", {
        key: g.id,
        id: `segment-quick-search-${g.id}`,
        ref: w ? l : null,
        type: "button",
        role: "option",
        "aria-selected": w,
        onMouseEnter: () => s(h),
        onClick: () => t(g),
        className: `mb-1 flex w-full min-w-0 items-center gap-1.5 rounded-md border px-2 py-1.5 text-left last:mb-0 ${w ? "border-accent bg-accent/15" : "border-border bg-surface hover:bg-muted/40"}`
      }, [
        u ? r("span", { key: "group", className: "sr-only" }, `${b.groupName} group`) : null,
        r(Nn, { key: "review", state: g.reviewState, includeLabel: !1 }),
        r(
          "span",
          { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
          g.tagName || "Tag segment"
        ),
        (Y = b.performers) != null && Y.length ? r(no, {
          key: "performers",
          performers: b.performers,
          performerAssignments: b.performerAssignments
        }) : null,
        r(
          "span",
          { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" },
          f
        ),
        r("span", {
          key: "provenance",
          className: "max-w-28 shrink truncate text-right text-[10px] text-secondary",
          title: x
        }, x)
      ]);
      return L ? [L, X] : [X];
    }) : r("p", { className: "p-6 text-center text-sm text-secondary" }, "No visible segments match that search."))
  ]));
}
function tm(e) {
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
function nm({
  drafts: e,
  processing: t,
  error: n,
  cancelButtonRef: o,
  onConfirm: i,
  onClose: a
}) {
  const s = We(() => tm(e), [e]), [l, d] = G([]), c = s.reduce((h, g) => h + g.drafts.length, 0), u = me(null);
  Jo({ confirmRef: u, cancelRef: o, confirmReady: !t && c > 0 });
  const m = (h) => d((g) => g.includes(h) ? g.filter((f) => f !== h) : [...g, h]), b = (h) => `segment-studio-publish-approved-${h.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (h) => {
      h.target === h.currentTarget && !t && a();
    },
    onKeyDownCapture: (h) => At(h, {
      onCancel: t ? void 0 : a,
      onConfirm: c > 0 && !t ? i : void 0
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-publish-approved-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
            "aria-controls": b(h),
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
            id: b(h),
            className: "divide-y divide-border border-t border-border"
          }, h.drafts.map((f) => {
            const x = f.endSec == null ? Ge(f.startSec) : `${Ge(f.startSec)} – ${Ge(f.endSec)}`, w = `${Ht(f.sourceKey)}${f.confidence == null ? "" : ` · ${Math.round(f.confidence * 100)}%`}`;
            return r("div", { key: f.id, className: "flex min-w-0 items-center gap-1.5 bg-card px-2 py-1.5" }, [
              r(Nn, { key: "review", state: f.reviewState, includeLabel: !1 }),
              r("span", { key: "time", className: "min-w-0 flex-1 whitespace-nowrap font-mono text-xs text-foreground" }, x),
              r("span", {
                key: "provenance",
                className: "max-w-36 shrink truncate text-right text-[10px] text-secondary",
                title: w
              }, w)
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
function rm({ candidates: e, processing: t, error: n, onConfirm: o, onClose: i }) {
  const a = Qd(e), [s, l] = G(() => /* @__PURE__ */ new Set()), [d, c] = G(() => new Set(a.map((f) => f.key))), u = a.flatMap((f) => d.has(f.key) ? f.candidates : []), m = (f) => l((x) => {
    const w = new Set(x);
    return w.has(f) ? w.delete(f) : w.add(f), w;
  }), b = (f) => c((x) => {
    const w = new Set(x);
    return w.has(f) ? w.delete(f) : w.add(f), w;
  }), h = (f) => f.assignment.map(({ slot: x, performer: w }) => `${x.label || `Slot ${x.sortOrder + 1}`}: ${w.name}`).join(", "), g = (f) => `segment-studio-auto-assign-${f.key.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (f) => {
      f.target === f.currentTarget && !t && i();
    },
    onKeyDownCapture: (f) => {
      f.key === "Enter" && f.target instanceof HTMLInputElement || At(f, {
        onCancel: t ? void 0 : i,
        onConfirm: u.length && !t ? () => o(u) : void 0
      });
    }
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-auto-assign-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
      e.length ? r("div", { className: "space-y-3" }, a.map((f) => r("section", { key: f.key, className: "overflow-hidden rounded-md border border-border bg-surface" }, [
        r("header", {
          key: "header",
          className: "flex min-w-0 flex-wrap items-center gap-2 border-b border-border px-3 py-2",
          style: { background: eo(!1) }
        }, [
          r("input", {
            key: "selected",
            type: "checkbox",
            checked: d.has(f.key),
            disabled: t,
            onChange: () => b(f.key),
            "aria-label": `Include ${f.tagName} assignment: ${h(f)}`,
            className: "h-4 w-4 shrink-0 accent-violet-500"
          }),
          r("button", {
            key: "toggle",
            type: "button",
            disabled: t,
            "aria-expanded": s.has(f.key),
            "aria-controls": g(f),
            "aria-label": `${s.has(f.key) ? "Collapse" : "Expand"} ${f.tagName} assignment: ${h(f)}`,
            onClick: () => m(f.key),
            className: "shrink-0 rounded px-1 text-sm text-secondary hover:bg-muted/50 hover:text-foreground disabled:opacity-50"
          }, s.has(f.key) ? "▾" : "▸"),
          r(
            "span",
            { key: "tag", className: "min-w-24 flex-1 truncate text-sm font-semibold text-foreground" },
            f.tagName
          ),
          r(
            "span",
            { key: "performers", className: "flex min-w-0 flex-wrap items-center gap-2" },
            f.assignment.map(({ slot: x, performer: w }) => {
              const y = x.label || `Slot ${x.sortOrder + 1}`;
              return r("span", {
                key: x.slotDefinitionId,
                className: "flex items-center gap-1",
                "aria-label": `${y}: ${w.name}`
              }, [
                r("span", {
                  key: "assignment",
                  "aria-hidden": "true",
                  className: "max-w-28 truncate text-[10px] font-medium text-secondary",
                  title: `${y}: ${w.name}`
                }, `${y}: ${w.name}`),
                r(hr, {
                  key: "avatar",
                  performer: { id: w.performerId, name: w.name },
                  compact: !0
                })
              ]);
            })
          ),
          r(fn, { key: "states", counts: f.counts }),
          r("button", {
            key: "assign-group",
            type: "button",
            disabled: t,
            onClick: () => o(f.candidates),
            "aria-label": `Auto-Assign ${f.tagName}: ${h(f)}`,
            className: "shrink-0 rounded-md border border-violet-400/60 bg-violet-500/15 px-2 py-1 text-[10px] font-medium text-foreground hover:bg-violet-500/25 disabled:opacity-50"
          }, `Auto-Assign (${f.candidates.length})`)
        ]),
        s.has(f.key) ? r(
          "div",
          { key: "segments", id: g(f), className: "divide-y divide-border/70" },
          f.candidates.map((x) => {
            const w = x.endSec == null ? Ge(x.startSec) : `${Ge(x.startSec)} – ${Ge(x.endSec)}`, y = `${Ht(x.sourceKey)}${x.confidence == null ? "" : ` · ${Math.round(x.confidence * 100)}%`}`;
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
                w
              ),
              r("span", {
                key: "provenance",
                className: "max-w-28 shrink truncate text-right text-[10px] text-secondary",
                title: y
              }, y)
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
function om({ preview: e, onConfirm: t, onClose: n }) {
  const o = Number(e.selectedSegmentCount) || 0, i = Number(e.dependentSegmentCount) || 0, a = Number(e.deletedSegmentCount) || o + i, s = Number(e.retainedSharedSegmentCount) || 0, l = Number(e.deferredRejectedSegmentCount) || 0;
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (d) => {
      d.target === d.currentTarget && n();
    },
    onKeyDownCapture: (d) => At(d, { onCancel: n, onConfirm: t })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-delete-rejected-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
function im({
  merge: e,
  processing: t,
  undoable: n = !1,
  cancelButtonRef: o,
  onConfirm: i,
  onClose: a
}) {
  const [s, l] = G(!1), d = me(null);
  if (Jo({ confirmRef: d, cancelRef: o, confirmReady: !t }), !e) return null;
  const c = e.endSec == null ? "open end" : Ge(e.endSec);
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (u) => {
      u.target === u.currentTarget && !t && a();
    },
    onKeyDownCapture: (u) => At(u, {
      onCancel: t ? void 0 : a,
      onConfirm: t ? void 0 : () => i(s)
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-merge-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
function am(e) {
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
function sm({ preview: e, loading: t, processing: n, error: o, cancelButtonRef: i, onConfirm: a, onClose: s }) {
  var m, b;
  const l = e ? e.createCount + e.linkCount : 0, d = me(null);
  Jo({ confirmRef: d, cancelRef: i, confirmReady: !t && !n && l > 0 && !o });
  const c = ((m = e == null ? void 0 : e.outputs) == null ? void 0 : m.slice(0, 200)) || [], u = am(c);
  return r("div", {
    className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
    onMouseDown: (h) => {
      h.target === h.currentTarget && !n && s();
    },
    onKeyDownCapture: (h) => At(h, {
      onCancel: n ? void 0 : s,
      onConfirm: e && l > 0 && !n ? a : void 0
    })
  }, r("section", {
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-materialize-derived-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
              h.outputs.map((g, f) => r("div", {
                key: `${g.ruleId}:${g.depth}:${f}`,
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
          (((b = e.outputs) == null ? void 0 : b.length) || 0) > c.length ? r(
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
function lm({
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
  selectedPerformerSlots: b,
  performerSlots: h,
  detail: g,
  video: f,
  slotButtonRef: x,
  tagSearchRef: w,
  onDetailChange: y,
  setSaveMessage: L,
  acquireSaveLock: X,
  onSlotsChanged: Y,
  onRecordHistory: U,
  onCancelQueuedReview: $,
  splitSegment: E,
  duplicateSegment: k,
  provenance: p,
  lineage: M,
  onNavigateLineageItem: P,
  tagEditing: j,
  onCancelTagEditing: A,
  detailPanelRef: _,
  onReduceSelection: J
}) {
  var ye, xe, ke;
  const q = me(null), ie = me(null), pe = () => {
    var K;
    (K = ie.current) == null || K.call(ie), ie.current = null;
  }, H = me(null), ce = me(null), ae = me(null), Le = me(null), [be, se] = G(!1);
  ve(() => {
    q.current && (q.current.scrollTop = 0), se(!1);
  }, [t == null ? void 0 : t.id]), ve(() => {
    var K, ge;
    be && ((ge = (K = H.current) == null ? void 0 : K.querySelector("input, select, button")) == null || ge.focus({ preventScroll: !0 }));
  }, [be]);
  function ee() {
    se(!1), requestAnimationFrame(() => {
      var K;
      return (K = x.current) == null ? void 0 : K.focus({ preventScroll: !0 });
    });
  }
  if (n.length > 1) {
    const K = !n.some((V) => V.isDerived), ge = e && m ? Rc(h, n) : null, de = (ge == null ? void 0 : ge.map((V, F) => {
      var C;
      const R = n[F];
      return {
        segmentId: R.nativeSegmentId,
        itemId: R.published ? null : R.itemId,
        revision: (C = g.performerSlotRevisions) == null ? void 0 : C[R.id],
        slots: V
      };
    })) || [];
    return r(Go.Fragment, null, [
      r(Ou, {
        key: "details",
        selectedGroups: o,
        selectedSegments: n,
        activeSegmentId: t == null ? void 0 : t.id,
        detailPanelRef: _,
        onReduceSelection: J,
        reviewable: e,
        tagEditable: K,
        slotsEditable: de.length > 0 && a == null,
        onEditSlots: () => se(!0),
        slotButtonRef: x,
        saveMessage: i
      }),
      j && K ? r("div", {
        key: "multi-tag-dialog-overlay",
        className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
        onMouseDown: (V) => {
          V.target === V.currentTarget && A();
        },
        onKeyDownCapture: (V) => At(V, { onCancel: A })
      }, r("section", {
        ref: w,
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
        r(pr, {
          key: "tag",
          entityType: "tag",
          value: null,
          selectedDisplay: "input",
          selectedLabel: "",
          onChange: (V, F) => V == null ? A() : d(V, F == null ? void 0 : F.label),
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
      be && de.length > 0 ? r("div", {
        key: "performer-slot-dialog-overlay",
        className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
        onMouseDown: (V) => {
          V.target === V.currentTarget && ee();
        },
        onKeyDownCapture: (V) => {
          var R, C;
          if (!(typeof ((R = V.target) == null ? void 0 : R.closest) == "function" ? V.target.closest("input, textarea, select, [contenteditable='true']") : null) && !V.repeat && !V.ctrlKey && !V.altKey && !V.metaKey && !V.shiftKey && /^[1-9]$/.test(V.key) && ((C = Le.current) != null && C.call(Le, Number(V.key) - 1))) {
            V.preventDefault(), V.stopPropagation();
            return;
          }
          At(V, { onCancel: ee });
        }
      }, r("section", {
        ref: H,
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
        r("div", { key: "body", className: "min-h-0 overflow-y-auto p-4" }, r(Eu, {
          videoId: f.id,
          targets: de,
          performerCandidates: g.performerCandidates || [],
          shortcutRef: Le,
          acquireSaveLock: () => X("slots", -1),
          onSaved: async ({ beforeState: V, afterState: F }) => {
            await U(
              "performer-slots.assign",
              `Assigned performers to ${de.length} segments`,
              V,
              F
            ), ee(), await Y();
          },
          onConflict: Y
        }))
      ])) : null
    ]);
  }
  return r("div", {
    ref: (K) => {
      q.current = K, _ && (_.current = K);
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
        t && j ? r("div", {
          key: "tag-editor",
          ref: w,
          className: "min-w-0 flex-1",
          onKeyDownCapture: (K) => {
            K.key === "Escape" && (K.preventDefault(), K.stopPropagation(), A());
          },
          onKeyDown: (K) => {
            Cc(K, t.tagName) && (K.preventDefault(), K.stopPropagation(), d(t.tagId));
          }
        }, r(pr, {
          entityType: "tag",
          value: t.tagId,
          selectedDisplay: "input",
          selectedLabel: t.tagName,
          onChange: (K, ge) => K == null ? A() : d(K, ge == null ? void 0 : ge.label),
          // Until lineage loads, the projection's derived flag says whether a rule sets the tag.
          disabled: vd(s ? a ?? -1 : null, t.id, l) || (M.data ? M.data.tagReadOnly === !0 : t.isDerived === !0),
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
      e && t && (u === "empty" || u === "partial") ? r("div", { key: "slots-row" }, r(Tu, { status: u })) : null,
      t && m && b.length > 0 ? r("div", {
        key: "slot-assignments",
        role: "group",
        "aria-label": "Performer slots",
        className: "rounded-md border border-border bg-surface p-2"
      }, r(cs, {
        assignments: b.map((K) => {
          const ge = Dc(K);
          return {
            key: String(K.slotDefinitionId),
            label: ge.label,
            performer: ge.filled ? { id: Number(K.performerId), name: ge.performer } : null,
            title: ge.title
          };
        })
      })) : null,
      i ? r("span", { key: "save", role: "status", "aria-live": "polite", className: "block text-xs text-secondary" }, i) : null
    ]),
    t ? r(Du, {
      key: `provenance:${t.id}`,
      segment: t,
      provenance: p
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
          (ye = M.data.parents) != null && ye.length ? r("div", { key: "parents" }, [
            r("span", { key: "label" }, "Parents: "),
            ...M.data.parents.map((K) => r("button", {
              key: K.nodeId,
              type: "button",
              onClick: () => P(K.itemId),
              className: "mr-1 underline decoration-dotted hover:text-foreground"
            }, `${K.ruleKey} ${K.ruleVersion}`))
          ]) : null,
          (xe = M.data.children) != null && xe.length ? r("p", { key: "children" }, `Children: ${M.data.children.length}`) : null
        ]) : r("p", { key: "empty", className: "mt-1 text-xs text-secondary" }, "No lineage recorded.")
      ]),
      r("div", { key: "actions", className: "flex flex-wrap items-center gap-2" }, [
        r("button", { key: "apply", type: "button", disabled: s, onClick: c, className: "rounded-md border border-accent bg-accent/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-accent/25 disabled:opacity-50" }, "Save timing"),
        e ? r("button", {
          key: "slots",
          ref: x,
          type: "button",
          disabled: a != null || !m || b.length === 0,
          onClick: () => se(!0),
          className: "rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50",
          title: m ? b.length === 0 ? "No performer slots are defined for this segment tag." : "Assign performers; candidates matching each slot's gender hints are ranked first." : "Performer slot details are unavailable for your current access."
        }, b.length === 0 ? "No performer slots" : "Edit performer slots") : null,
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
    be && e && t && m && b.length > 0 ? r("div", {
      key: "performer-slot-dialog-overlay",
      className: "fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4",
      onMouseDown: (K) => {
        K.target === K.currentTarget && ee();
      },
      onKeyDownCapture: (K) => {
        var de, V;
        if (!(typeof ((de = K.target) == null ? void 0 : de.closest) == "function" ? K.target.closest("input, textarea, select, [contenteditable='true']") : null) && !K.repeat && !K.ctrlKey && !K.altKey && !K.metaKey && !K.shiftKey && /^[1-9]$/.test(K.key) && ((V = ae.current) != null && V.call(ae, Number(K.key) - 1))) {
          K.preventDefault(), K.stopPropagation();
          return;
        }
        At(K, {
          onCancel: ee,
          onConfirm: () => {
            var F;
            return (F = ce.current) == null ? void 0 : F.click();
          }
        });
      }
    }, r("section", {
      ref: H,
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
      r("div", { key: "body", className: "min-h-0 overflow-y-auto p-4" }, r(Ru, {
        key: `${t.id}:${g.performerSlotsRevision || g.slotRevision || ""}`,
        videoId: f.id,
        segmentId: t.nativeSegmentId,
        itemId: t.published ? null : t.itemId,
        slots: b,
        revision: (ke = g.performerSlotRevisions) == null ? void 0 : ke[t.id],
        performerCandidates: g.performerCandidates || [],
        confirmRef: ce,
        shortcutRef: ae,
        onOptimisticSave: (K) => {
          const ge = X("slots", t.id);
          if (!ge)
            return L("Wait for the current save to finish before saving performer slots."), !1;
          ie.current = ge, y((de) => _n(
            de,
            t.id,
            K
          ), f.id), L("Saving performer slots…"), ee();
        },
        onSaved: async (K, { beforeState: ge, afterState: de }) => {
          y((V) => _n(
            V,
            t.id,
            K.slots || [],
            K.revision
          ), f.id), L("Performer slots saved.");
          try {
            await U(
              "performer-slots.assign",
              "Assigned performers",
              ge,
              de
            ), await Y(K) || $([t]);
          } finally {
            pe();
          }
        },
        onRollback: async (K, ge) => {
          $([t]), y((de) => {
            var V;
            return _n(
              de,
              t.id,
              K,
              (V = g.performerSlotRevisions) == null ? void 0 : V[t.id]
            );
          }, f.id), L(ge.message || "Unable to save performer slots.");
          try {
            ge.status === 409 && await Y();
          } finally {
            pe();
          }
        },
        onConflict: Y
      }))
    ])) : null
  ]);
}
function dm({ segments: e, shotBoundaries: t = [], segmentGroups: n, performerSlots: o = [], collapsedGroupKeys: i = [], selectedGroupKey: a, selectedSegmentId: s, selectedSegmentIds: l = [], duration: d, currentTime: c, zoom: u, onZoomChange: m, onSelectGroup: b, onToggleGroup: h, onSelect: g, onSelectSegments: f, onSelectAll: x, onConfigureTag: w, onSeekTime: y, centerRef: L, showReviewState: X = !0, swimlaneTitleWidth: Y, onSwimlaneTitleWidthChange: U }) {
  const $ = me(null), E = me(null), [k, p] = G(0), [M, P] = G({ scrollTop: 0, height: 320 }), [j, A] = G(null), _ = We(
    () => kn(e, n, o),
    [e, n, o]
  ), J = We(
    () => as(o),
    [o]
  ), q = We(() => Xo(_), [_]), ie = We(
    () => Fc(q, i, ss(q)),
    [q, i]
  ), pe = We(
    () => ls(ie.rows, Math.max(0, M.scrollTop - 24), M.height),
    [ie, M]
  ), H = Math.max(0, Number(d) || 0), ce = _l(k), ae = Br(Y, ce), Le = ae / 16, be = Fl(c, H, Le), se = Dl(H), ee = Ol(H, Math.max(1, k - Le * 16), u), ye = se.filter((C, S) => S === 0 || S % ee === 0), xe = We(() => _.map((C) => `${C.key}:${C.trackCount}:${C.markers.map(({ segment: S, track: B }) => `${S.id}:${S.startSec}:${S.endSec ?? ""}:${B}`).join(",")}`).join("|"), [_]);
  function ke() {
    const C = E.current;
    if (!C) return;
    const S = C.querySelector("[data-timeline-track]"), B = C.firstElementChild, O = S == null ? void 0 : S.getBoundingClientRect(), N = B == null ? void 0 : B.getBoundingClientRect(), I = O && N ? Math.max(0, O.left - N.left) : Le * 16, ue = (N == null ? void 0 : N.width) ?? C.scrollWidth;
    C.scrollTo({
      left: jl(c, H, ue, C.clientWidth, I, Ta),
      behavior: "smooth"
    });
  }
  ve(() => (L.current = ke, () => {
    L.current === ke && (L.current = null);
  })), ve(() => {
    ke();
  }, [u]);
  function K() {
    const C = E.current, S = ie.rows.find((ue) => ue.kind === "lane" && ue.lane.markers.some(({ segment: Ie }) => Ie.id === s));
    if (!C || !S) return;
    const B = 24, O = S.top + B, N = O + S.height;
    let I = C.scrollTop;
    O < C.scrollTop + B ? I = Math.max(0, O - B) : N > C.scrollTop + C.clientHeight && (I = Math.max(0, N - C.clientHeight)), I !== C.scrollTop && (C.scrollTop = I), P({ scrollTop: I, height: C.clientHeight });
  }
  ve(() => {
    K();
  }, [s, xe, ie]), ve(() => {
    const C = E.current, S = ie.rows.find((ue) => ue.kind === "group" && ue.group.key === a);
    if (!C || !S) return;
    const B = 24, O = S.top + B, N = O + S.height;
    let I = C.scrollTop;
    O < C.scrollTop + B ? I = Math.max(0, O - B) : N > C.scrollTop + C.clientHeight && (I = Math.max(0, N - C.clientHeight)), I !== C.scrollTop && (C.scrollTop = I), P({ scrollTop: I, height: C.clientHeight });
  }, [a, ie]), ve(() => {
    const C = E.current;
    if (!C || typeof ResizeObserver > "u") return;
    const S = () => {
      p(C.clientWidth), P({ scrollTop: C.scrollTop, height: C.clientHeight }), K();
    }, B = new ResizeObserver(S);
    return B.observe(C), S(), () => B.disconnect();
  }, [s, xe, ie]);
  function ge(C) {
    if (!(H > 0)) return;
    const S = C.currentTarget.getBoundingClientRect(), B = Math.min(1, Math.max(0, (C.clientX - S.left) / S.width));
    y(B * H);
  }
  function de(C) {
    const S = {
      ArrowLeft: -1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowUp: 1,
      PageDown: -10,
      PageUp: 10
    };
    let B = null;
    Object.hasOwn(S, C.key) && (B = c + S[C.key]), C.key === "Home" && (B = 0), C.key === "End" && (B = H), B != null && (C.preventDefault(), C.stopPropagation(), y(Math.min(H, Math.max(0, B))));
  }
  function V(C) {
    var B;
    const S = (B = $.current) == null ? void 0 : B.getBoundingClientRect();
    S && U(Br(C.clientX - S.left, ce));
  }
  function F(C) {
    const S = C.shiftKey ? 40 : 16;
    let B = null;
    C.key === "ArrowLeft" && (B = ae - S), C.key === "ArrowRight" && (B = ae + S), C.key === "Home" && (B = 160), C.key === "End" && (B = ce), B != null && (C.preventDefault(), C.stopPropagation(), U(Br(B, ce)));
  }
  const R = "rounded-md border border-border bg-card px-2 py-1 text-xs font-medium text-foreground hover:bg-muted/40 disabled:opacity-50";
  return r("section", {
    ref: $,
    "aria-label": "Segment swimlane timeline",
    className: "relative flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-border bg-surface"
  }, [
    r("header", { key: "header", className: "flex h-9 items-center gap-2 border-b border-border px-2" }, [
      r("button", {
        key: "title",
        type: "button",
        onClick: (C) => {
          (C.metaKey || C.ctrlKey) && (C.preventDefault(), x == null || x());
        },
        onKeyDown: (C) => {
          C.key !== "Enter" && C.key !== " " || (C.preventDefault(), x == null || x());
        },
        title: "Cmd/Ctrl+click or press Enter to select every segment in this video",
        "aria-label": "Swimlanes; Command or Control click, Enter, or Space selects every segment",
        className: "mr-auto text-xs font-semibold text-foreground hover:underline focus:outline-none focus:underline"
      }, "Swimlanes"),
      r("button", { key: "out", type: "button", className: R, disabled: u <= 1, onClick: () => m(Wr(u - 0.5)), "aria-label": "Zoom out", title: "Zoom out (-)" }, "−"),
      r("button", { key: "fit", type: "button", className: R, disabled: u === 1, onClick: () => m(1), "aria-label": "Fit timeline", title: "Fit timeline (0)" }, `${Math.round(u * 100)}%`),
      r("button", { key: "in", type: "button", className: R, disabled: u >= 8, onClick: () => m(Wr(u + 0.5)), "aria-label": "Zoom in", title: "Zoom in (+)" }, "+"),
      r("button", { key: "center", type: "button", className: R, onClick: ke, "aria-label": "Center playhead", title: "Center playhead (H)" }, "◎")
    ]),
    r("div", {
      key: "title-separator",
      role: "separator",
      tabIndex: 0,
      "aria-label": "Resize swimlane titles",
      "aria-orientation": "vertical",
      "aria-valuemin": 160,
      "aria-valuemax": Math.round(ce),
      "aria-valuenow": Math.round(ae),
      "aria-valuetext": `${Math.round(ae)} pixels wide`,
      title: "Drag or use Left/Right to resize · Shift for larger steps · double-click to reset",
      onPointerDown: (C) => {
        C.currentTarget.setPointerCapture(C.pointerId), V(C);
      },
      onPointerMove: (C) => {
        C.currentTarget.hasPointerCapture(C.pointerId) && V(C);
      },
      onKeyDown: F,
      onDoubleClick: () => U(Et.swimlaneTitleWidth),
      className: "absolute bottom-0 z-50 flex w-2 items-center justify-center hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent",
      style: { top: "2.25rem", left: `${ae - 4}px`, touchAction: "none", cursor: "col-resize" }
    }, r("span", { className: "h-16 w-1 rounded-full bg-border" })),
    r("div", {
      key: "scroll",
      ref: E,
      onScroll: (C) => P({
        scrollTop: C.currentTarget.scrollTop,
        height: C.currentTarget.clientHeight
      }),
      className: "min-h-0 flex-1 overflow-x-auto overflow-y-auto"
    }, r("div", { style: Gl(u) }, [
      r("div", { key: "axis", "data-timeline-axis": "true", className: "sticky top-0 z-30 grid border-b border-border bg-surface", style: { gridTemplateColumns: `${Le}rem minmax(0,1fr)`, height: "1.5rem" } }, [
        r("div", { key: "axis-label", "data-timeline-label-gutter": "true", "aria-hidden": "true", className: "sticky left-0 z-40 border-r border-border", style: { backgroundColor: "var(--color-surface)" } }),
        r("div", {
          key: "ticks",
          role: "slider",
          tabIndex: 0,
          "data-timeline-seeker": "true",
          "data-timeline-track": "true",
          "aria-label": "Timeline seek",
          "aria-valuemin": 0,
          "aria-valuemax": H,
          "aria-valuenow": Math.min(H, Math.max(0, c)),
          "aria-valuetext": Ge(c),
          className: "relative cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent",
          onClick: ge,
          onKeyDown: de
        }, ye.map((C, S) => r("span", {
          key: C,
          className: `absolute top-0 ${Pl(S, ye.length, H > 0 ? C / H * 100 : 0)} font-mono text-[10px] text-secondary`,
          style: Ll(S, ye.length, H > 0 ? C / H * 100 : 0)
        }, Ge(C))).concat(t.map((C) => {
          const S = H > 0 ? C.startSec / H * 100 : 0;
          return r("button", {
            key: `shot-boundary:${C.startSec}`,
            type: "button",
            "data-shot-boundary-marker": "true",
            "aria-label": `Shot ${Ge(C.startSec)} – ${Ge(C.endSec)}`,
            title: `Shot boundary · ${C.source || "manual"} · ${Ge(C.startSec)} – ${Ge(C.endSec)}`,
            className: "group absolute top-0 z-10 h-full cursor-pointer border-0 bg-transparent p-0",
            style: { left: `${S}%`, width: "2px" },
            onClick: (B) => {
              B.stopPropagation(), y(C.startSec);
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
            ...Li(be),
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
        style: _.length > 0 ? { height: ie.height } : void 0
      }, [
        _.length > 0 ? r("span", {
          key: "playhead",
          "data-timeline-playhead": "body",
          "aria-hidden": "true",
          className: "pointer-events-none absolute inset-y-0 z-30",
          style: {
            ...Li(be, !0),
            width: "2px",
            backgroundColor: "var(--color-accent)"
          }
        }) : null,
        _.length === 0 ? r("p", { key: "empty", className: "px-3 py-4 text-xs text-secondary" }, "No segments match the current filter.") : pe.map((C) => {
          var te;
          const S = C.group, B = i.includes(S.key), O = a === S.key, N = eo(O, S.color);
          if (C.kind === "group") return r("div", {
            key: C.key,
            "data-segment-group": S.key,
            "data-segment-group-collapsed": B ? "true" : "false",
            className: "absolute left-0 right-0 grid border-b border-border",
            style: {
              gridTemplateColumns: `${Le}rem minmax(0,1fr)`,
              backgroundColor: N,
              top: C.top,
              height: C.height
            }
          }, [
            r("button", {
              key: "name",
              type: "button",
              onClick: (v) => {
                if (v.metaKey || v.ctrlKey) {
                  f(S.lanes.flatMap((D) => D.markers.map((ne) => ne.segment.id)));
                  return;
                }
                b(S.key), h(S.key);
              },
              "aria-expanded": !B,
              "aria-current": O ? "true" : void 0,
              "data-selected-timeline-group": O ? "true" : "false",
              className: "sticky left-0 z-40 flex min-w-0 items-center gap-1.5 border-l-4 border-r border-border px-2 text-left hover:ring-1 hover:ring-inset hover:ring-accent/50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent",
              style: {
                borderLeftColor: Sc(S),
                backgroundColor: N,
                // Headers are tinted by their own group colors, so selection needs the accent to stand out.
                // An outline leaves the box-shadow hover and focus rings free.
                ...O ? { outline: "1px solid var(--color-accent)", outlineOffset: "-1px" } : {}
              },
              title: `${B ? "Expand" : "Collapse"} ${S.name}`
            }, [
              r("span", { key: "chevron", "aria-hidden": "true", className: "shrink-0 text-[10px] text-secondary" }, B ? "▶" : "▼"),
              r("span", { key: "label", className: "truncate text-xs font-semibold capitalize text-foreground" }, S.name)
            ]),
            r(
              "div",
              { key: "summary", className: "flex min-w-0 items-center justify-between gap-2 px-2" },
              B ? [
                r(
                  "span",
                  { key: "lanes", className: "truncate rounded-full bg-card px-2 py-0.5 text-[10px] text-secondary" },
                  `${S.lanes.length} swimlane${S.lanes.length === 1 ? "" : "s"} hidden`
                ),
                X ? r(fn, { key: "states", counts: S.counts }) : null
              ] : null
            )
          ]);
          const I = C.lane, ue = vc(C.laneIndex), Ie = I.markers.some(({ segment: v }) => v.id === s);
          return r("div", {
            key: C.key,
            "data-grouped-swimlane": S.key,
            className: "absolute left-0 right-0 grid border-b border-border",
            style: {
              gridTemplateColumns: `${Le}rem minmax(0,1fr)`,
              top: C.top,
              height: C.height,
              backgroundColor: ue
            }
          }, [
            r("div", {
              key: "label",
              "data-timeline-label-gutter": "true",
              "data-active-swimlane": Ie ? "true" : void 0,
              className: "sticky left-0 z-40 flex min-w-0 items-center gap-2 border-r border-border px-3 pl-5",
              style: xc(Ie, ue, S.color),
              title: `${br(I)} · Cmd/Ctrl+click to toggle all segments`,
              "aria-label": br(I),
              onClick: (v) => {
                (v.metaKey || v.ctrlKey) && f(I.markers.map((D) => D.segment.id));
              },
              onMouseEnter: () => A(I.key),
              onMouseLeave: () => A((v) => v === I.key ? null : v)
            }, [
              I.tagId != null ? r("button", {
                key: "configure",
                type: "button",
                onClick: (v) => {
                  v.stopPropagation(), w({ tagId: I.tagId, tagName: I.label, trigger: v.currentTarget });
                },
                "aria-label": `Configure ${I.label}`,
                title: "Configure tag",
                className: "absolute left-0.5 flex items-center justify-center rounded text-secondary opacity-0 transition-opacity hover:bg-muted/60 hover:text-foreground focus:opacity-100 focus:outline-none focus:ring-2 focus:ring-accent",
                style: { width: "1.125rem", height: "1.125rem", fontSize: "1rem", lineHeight: 1, opacity: j === I.key ? 1 : void 0 }
              }, "⚙") : null,
              r("span", { key: "name", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" }, I.label),
              (te = I.performers) != null && te.length ? r(no, {
                key: "performers",
                performers: I.performers,
                performerAssignments: I.performerAssignments
              }) : null,
              X ? r(fn, { key: "counts", counts: I.counts }) : null
            ]),
            r("div", { key: "track", className: "relative" }, I.markers.map(({ segment: v, track: D }) => {
              var mt;
              const ne = Io(v.startSec, H), le = v.endSec == null ? v.startSec : Math.max(v.startSec, v.endSec), Q = Math.max(0, Io(le, H) - ne), Fe = l.includes(v.id), Te = v.id === s, $e = Qo(J.get(v.id)), Oe = v.endSec == null ? Ge(v.startSec) : `${Ge(v.startSec)} – ${Ge(v.endSec)}`, Ue = (mt = os[$e]) == null ? void 0 : mt.label;
              return r("button", {
                key: v.id,
                type: "button",
                onClick: (_e) => {
                  _e.stopPropagation(), g(v, {
                    additive: _e.metaKey || _e.ctrlKey,
                    rangeSegmentIds: _e.shiftKey ? I.markers.map((gt) => gt.segment.id) : null
                  });
                },
                "aria-pressed": Fe,
                "aria-current": Te ? "true" : void 0,
                "data-selected-timeline-marker": Te ? "true" : void 0,
                "data-selected-segment-shortcut-target": Te ? "true" : void 0,
                "aria-label": X ? `${v.tagName || "Tag segment"}${I.performerLabel ? `, ${I.performerLabel}` : ""}, ${v.reviewState}${Ue ? `, ${Ue}` : ""}, ${Oe}` : `${v.tagName || "Tag segment"}${I.performerLabel ? `, ${I.performerLabel}` : ""}, ${Oe}`,
                title: X ? `${v.tagName || "Tag segment"}${I.performerLabel ? ` · ${I.performerLabel}` : ""} · ${v.reviewState}${Ue ? ` · ${Ue}` : ""} · ${Oe}` : `${v.tagName || "Tag segment"}${I.performerLabel ? ` · ${I.performerLabel}` : ""} · ${Oe}`,
                className: "absolute rounded-sm border",
                style: {
                  borderColor: "var(--color-border)",
                  ...X ? yc(v.reviewState, Fe, $e, Te) : bc(Fe, Te),
                  left: `${ne}%`,
                  top: `${kc(D)}rem`,
                  width: hc(v.endSec, Q),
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
function ri({
  tagId: e,
  tagName: t,
  performerSlotsEnabled: n = !0,
  onSaved: o,
  onClose: i
}) {
  const [a, s] = G(null), [l, d] = G([]), [c, u] = G(null), [m, b] = G(""), [h, g] = G(!0), [f, x] = G(null), [w, y] = G(""), [L, X] = G(!1), [Y, U] = G(!1), $ = me(null), E = me(0);
  ve(() => {
    const _ = requestAnimationFrame(() => {
      var J;
      return (J = $.current) == null ? void 0 : J.focus({ preventScroll: !0 });
    });
    return () => cancelAnimationFrame(_);
  }, [e]), ve(() => {
    const _ = new AbortController();
    return g(!0), y(""), Promise.all([
      n ? oe(`/slot-definitions/${e}`, { signal: _.signal }) : Promise.resolve(null),
      oe("/segment-groups", { signal: _.signal })
    ]).then(([J, q]) => {
      const ie = q.find((pe) => (pe.tags || []).some((H) => Number(H.tagId) === Number(e)));
      s(J), d(q), u((ie == null ? void 0 : ie.id) ?? null), b(ie == null ? "" : String(ie.id)), X(!1), U(!1);
    }).catch((J) => {
      J.name !== "AbortError" && y(J.message || "Unable to load tag configuration.");
    }).finally(() => {
      _.signal.aborted || g(!1);
    }), () => _.abort();
  }, [n, e]);
  function k(_, J) {
    s({
      ...a,
      definitions: a.definitions.map((q, ie) => ie === _ ? { ...q, ...J } : q)
    });
  }
  function p(_, J) {
    const q = _ + J;
    if (q < 0 || q >= a.definitions.length) return;
    const ie = [...a.definitions];
    [ie[_], ie[q]] = [ie[q], ie[_]], s({
      ...a,
      definitions: ie.map((pe, H) => ({ ...pe, sortOrder: H }))
    });
  }
  function M(_) {
    const J = a.definitions[_], q = Number(J.assignmentCount) || 0, ie = q === 0 ? "" : ` and its ${q} assignment${q === 1 ? "" : "s"}`, pe = J.derivationRules || [], H = pe.length === 0 ? "" : `

Its performer slot mapping will also be removed from ${pe.length === 1 ? "this derivation rule" : `these ${pe.length} derivation rules`}:
${pe.map((ce) => `• ${ce}`).join(`
`)}`;
    window.confirm(`Delete “${Mt(J)}”${ie}?${H}`) && (q > 0 && X(!0), pe.length > 0 && U(!0), s({
      ...a,
      definitions: a.definitions.filter((ce, ae) => ae !== _).map((ce, ae) => ({ ...ce, sortOrder: ae }))
    }));
  }
  async function P() {
    var J;
    x("slots"), y("Saving performer slots…");
    let _;
    try {
      _ = await oe(`/slot-definitions/${e}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: a.revision,
          allowSamePerformerInMultipleSlots: !!a.allowSamePerformerInMultipleSlots,
          confirmDeleteAssigned: L,
          confirmRemoveDerivationRuleMappings: Y,
          definitions: a.definitions.map((q, ie) => {
            var pe;
            return {
              id: q.id || void 0,
              label: ((pe = q.label) == null ? void 0 : pe.trim()) || null,
              sortOrder: ie,
              genderHints: q.genderHints || []
            };
          })
        })
      }), s(_), X(!1), U(!1);
    } catch (q) {
      q.status === 409 ? (y("Performer slots changed elsewhere; current values were reloaded."), (J = q.payload) != null && J.current && (s(q.payload.current), X(!1), U(!1))) : y(q.message || "Unable to save performer slots."), x(null);
      return;
    }
    try {
      await o(), y("Performer slots saved.");
    } catch {
      y("Performer slots saved, but the editor could not be refreshed.");
    } finally {
      x(null);
    }
  }
  async function j() {
    const _ = m === "" ? null : Number(m);
    if (_ !== c) {
      x("group"), y("Saving tag group…");
      try {
        await oe(`/segment-groups/tags/${e}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ groupId: _ })
        });
      } catch (J) {
        y(J.message || "Unable to assign the tag group."), x(null);
        return;
      }
      try {
        const [J, q] = await Promise.allSettled([
          oe("/segment-groups"),
          o()
        ]);
        if (J.status === "fulfilled") {
          d(J.value);
          const ie = J.value.find((H) => (H.tags || []).some((ce) => Number(ce.tagId) === Number(e))), pe = (ie == null ? void 0 : ie.id) ?? null;
          u(pe), b(pe == null ? "" : String(pe));
        }
        y(
          J.status === "fulfilled" && q.status === "fulfilled" ? "Tag group saved." : "Tag group saved, but the configuration could not be fully refreshed."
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
      _.target === _.currentTarget && !f && i();
    },
    onKeyDownCapture: (_) => At(_, {
      onCancel: f ? void 0 : i
    })
  }, r("section", {
    ref: $,
    role: "dialog",
    "aria-modal": "true",
    "aria-labelledby": "segment-studio-inline-tag-configuration-title",
    tabIndex: -1,
    onKeyDownCapture: Zt,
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
            disabled: f != null,
            onChange: (_) => b(_.target.value),
            className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground"
          }, [
            r("option", { key: "ungrouped", value: "" }, "Ungrouped"),
            ...l.map((_) => r("option", { key: _.id, value: String(_.id) }, _.name))
          ])
        ]),
        h ? null : r("button", {
          key: "save",
          type: "button",
          disabled: f != null || (m === "" ? null : Number(m)) === c,
          onClick: j,
          className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
        }, f === "group" ? "Saving…" : "Save tag group")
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
              disabled: f != null,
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
                disabled: f != null,
                onChange: (q) => k(J, { label: q.target.value }),
                className: "w-full rounded-md border border-border bg-card px-2 py-1.5 text-sm"
              })
            ]),
            r("fieldset", { key: "hints", className: "space-y-1 text-xs text-secondary" }, [
              r("legend", { key: "label" }, "Gender hints"),
              r("div", { key: "choices", className: "flex flex-wrap gap-x-3 gap-y-1" }, Rl.map((q) => r("label", { key: q, className: "inline-flex items-center gap-1" }, [
                r("input", {
                  key: "input",
                  type: "checkbox",
                  disabled: f != null,
                  checked: (_.genderHints || []).includes(q),
                  onChange: (ie) => k(J, {
                    genderHints: ie.target.checked ? [.../* @__PURE__ */ new Set([..._.genderHints || [], q])] : (_.genderHints || []).filter((pe) => pe !== q)
                  })
                }),
                r("span", { key: "text" }, to(q))
              ])))
            ]),
            r("div", { key: "actions", className: "flex items-end gap-1" }, [
              r("span", { key: "count", className: "mr-1 text-xs text-secondary" }, `${_.assignmentCount || 0} assigned`),
              r("button", { key: "up", type: "button", disabled: f != null || J === 0, onClick: () => p(J, -1), className: A, "aria-label": `Move ${Mt(_)} up` }, "↑"),
              r("button", { key: "down", type: "button", disabled: f != null || J === a.definitions.length - 1, onClick: () => p(J, 1), className: A, "aria-label": `Move ${Mt(_)} down` }, "↓"),
              r("button", { key: "delete", type: "button", disabled: f != null, onClick: () => M(J), className: `${A} text-red-300` }, "Delete")
            ])
          ])),
          r("div", { key: "buttons", className: "flex items-center gap-2" }, [
            r("button", {
              key: "add",
              type: "button",
              disabled: f != null,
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
              disabled: f != null,
              onClick: P,
              className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium disabled:opacity-50"
            }, f === "slots" ? "Saving…" : "Save performer slots")
          ])
        ]) : null
      ]) : null,
      w ? r("p", { key: "message", role: "status", className: "text-sm text-secondary" }, w) : null
    ]),
    r(
      "footer",
      { key: "footer", className: "flex items-center justify-end border-t border-border px-5 py-4" },
      r("button", {
        type: "button",
        disabled: f != null,
        onClick: i,
        className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50"
      }, "Close")
    )
  ]));
}
function cm(e, t, n) {
  if (!(e != null && e.disabled) || !n) return !1;
  const o = (t == null ? void 0 : t.querySelector(`[data-action-id="${n}"]:not(:disabled)`)) || (t == null ? void 0 : t.querySelector("button:not(:disabled)"));
  return o ? (o.focus(), !0) : !1;
}
function um(e) {
  const { acquireSaveLock: t, activeFilterCount: n, allSwimlanes: o, approvalFacetCounts: i, autoAssignCandidates: a, autoAssignError: s, autoAssignOpen: l, autoAssignPerformers: d, autoAssigning: c, cancelQueuedReviewsForSegments: u, canMoveSelectionToBin: m, captureTrainingExport: b, centerTimelineRef: h, closeEditorFilters: g, closeFirstSegmentTagDialog: f, closeMaterializeDialog: x, closeMergeConfirmation: w, closePublishApprovedDialog: y, closeTagEditing: L, collapsedSegmentGroups: X, commonActionsRef: Y, compatibilityMode: U, configuringTag: $, createSegment: E, creatingSegmentId: k, currentTime: p, deleteRejectedSegments: M, detail: P, detailPanelRef: j, detailWidth: A, duplicateSegment: _, editorFilters: J, editorLayout: q, editorRef: ie, exportingExamples: pe, filtersButtonRef: H, filtersOpen: ce, firstSegmentTagOpen: ae, focusRowRef: Le, handleSeparatorKeyDown: be, handleSeparatorPointerDown: se, handleSeparatorPointerMove: ee, hasNextUnreviewed: ye, hasPreviousUnreviewed: xe, hideDerivedSegments: ke, history: K, historyOpen: ge, historySaving: de, horizontalLayoutSize: V, importNativeSegments: F, incorrectExamples: R, incorrectExamplesOpen: C, lineage: S, markerRailWidth: B, materializeButtonRef: O, materializeCancelButtonRef: N, materializeDerivedSegments: I, materializeError: ue, materializeLoading: Ie, materializeOpen: te, materializePreview: v, materializing: D, mediaStackRef: ne, mergeCancelButtonRef: le, mergeConfirmation: Q, mergeSaving: Fe, mergeSelectedSwimlane: Te, nativeImportState: $e, onDetailChange: Oe, onNavigate: Ue, onReload: mt, onSlotsChanged: _e, openPublishApprovedDialog: gt, panelSeparatorProps: it, pendingInitialSeekRef: Pe, performerSlots: nt, performerSlotsAvailable: xt, playbackControlsRef: dt, previewDerivedSegments: bt, provenance: Ze, provenanceSources: at, publishApprovedCancelButtonRef: z, publishApprovedDrafts: Z, publishApprovedError: fe, publishApprovedOpen: Se, quickSearchOpen: he, railScrollRef: Me, railToggleRef: Ee, recordHistoryAction: Xe, rejectedDeletionPreview: we, removeIncorrectExample: qe, removingExampleId: Ve, restoreHistoryTarget: Je, runEditorAction: De, saveMessage: et, saveTag: Ke, saveTiming: Be, savingSegmentId: Ce, editorHeldByOtherWork: Ft, segmentCreationPending: He, selectionBusy: ht, seekFromTimeline: qt, seekRef: rt, segmentGroups: Re, segmentRailLayout: Ae, segments: tt, selectAllVideoSegments: Tt, selectSegment: ft, selectSegmentCollection: Wt, selectedGroups: vt, selectedPerformerSlots: an, selectedSegment: Dt, selectedSegmentGroupKey: sn, selectedSegmentIds: kr, selectedSegments: Vt, selectedSlotStatus: zn, setAutoAssignError: io, setAutoAssignOpen: wr, setConfiguringTag: In, setCurrentTime: Nr, setEditorFilters: Hn, setEditorLayout: yn, setFiltersOpen: Cn, setHideDerivedSegments: Ir, setHistoryOpen: qn, setIncorrectExamplesOpen: Wn, setQuickSearchOpen: Cr, setRailViewport: Vn, setRejectedDeletionPreview: Gt, setSaveMessage: $n, setSelectedSegmentGroupKey: $r, setSelectedSegmentId: ao, setShortcutsOpen: _t, setTimelineZoom: so, shotBoundaries: lo, shortcutsOpen: Tn, slotButtonRef: co, splitLayout: Jt, splitSegment: Jn, stepVideoFrame: ln, tagEditing: Yn, tagSearchRef: Qn, timelineDuration: Nt, timelineRatioBounds: Xn, timelineZoom: Zn, toggleSegmentGroup: er, toggleSegmentRail: Tr, updateTimelineRatio: tr, video: st, videoPerformers: Rr, visibleCounts: uo, visibleSegmentRailRows: nr, visibleSegments: Rn, wideLayout: en, workspaceRef: lt } = e;
  ac(st ? st.title || `Video ${st.id}` : null);
  const St = We(
    () => tt.filter((W) => Zr(W)),
    [tt]
  ), Er = xl(Bo), rr = St.length, Bt = me(null), Rt = We(() => () => qn(!1), [qn]), or = v ? v.createCount + v.linkCount : null, tn = Vt.length > 0, bn = Vt.length === 1, ir = tn && Vt.every((W) => W.reviewState === "approved"), Ar = tn && Vt.every((W) => W.reviewState === "rejected"), mo = [
    // Segment edits queue behind saves of other segments; only saves of the selection, or work that
    // holds the whole editor, disable them.
    // A create already waiting would be repeated by a second press, so it waits for that one.
    { id: "marker.create", label: "New segment", disabled: Ft || He },
    // Retagging several segments at once holds the whole editor, so it waits for every save.
    { id: "marker.editTag", label: "Edit tag", disabled: ht || !tn || Vt.length > 1 && Ce != null },
    { id: "marker.setStart", label: "Set start", disabled: ht || !bn },
    { id: "marker.setEnd", label: "Set end", disabled: ht || !bn },
    { id: "marker.split", label: "Split", disabled: ht || !bn },
    ...U ? [
      { id: "navigation.previousUnreviewedGlobal", label: "Previous unreviewed", disabled: !xe, focusWhenDisabled: "navigation.nextUnreviewedGlobal" },
      { id: "marker.confirm", label: ir ? "Unapprove" : "Approve", disabled: ht || !tn, tone: "approve" },
      { id: "marker.reject", label: Ar ? "Unreject" : "Reject", disabled: ht || !tn, tone: "reject" },
      { id: "navigation.nextUnreviewedGlobal", label: "Next unreviewed", disabled: !ye, focusWhenDisabled: "navigation.previousUnreviewedGlobal" }
    ] : [],
    ...U ? [] : [
      { id: "marker.moveToBin", label: "Move to bin", disabled: Ce != null || !m, tone: "reject" }
    ]
  ];
  function Mr(W) {
    const ze = kr.includes(W.id), Ot = W.id === (Dt == null ? void 0 : Dt.id), Pt = W.endSec == null ? Ge(W.startSec) : `${Ge(W.startSec)} – ${Ge(W.endSec)}`, dn = `${Ht(W.sourceKey)}${W.confidence != null ? ` · ${Math.round(W.confidence * 100)}%` : ""}`;
    return r("button", {
      key: W.id,
      type: "button",
      onClick: (Yt) => ft(W, { additive: Yt.metaKey || Yt.ctrlKey, playTrigger: Yt.shiftKey ? null : "pointer" }),
      "aria-pressed": ze,
      "aria-current": Ot ? "true" : void 0,
      "data-selected-segment-shortcut-target": Ot ? "true" : void 0,
      "aria-label": U ? `${W.tagName || "Tag segment"}, ${W.reviewState}${W.isDerived ? ", derived segment" : ""}, ${Pt}` : `${W.tagName || "Tag segment"}${W.isDerived ? ", derived segment" : ""}, ${Pt}`,
      className: "relative mb-1 w-full rounded-md border border-border bg-card px-2 py-1.5 text-left transition-colors hover:bg-muted/40 last:mb-0",
      style: pc(ze, Ot)
    }, [
      r("div", { key: "row", className: "flex min-w-0 items-center gap-1.5" }, [
        U ? r(Nn, { key: "review", state: W.reviewState, includeLabel: !1 }) : null,
        W.isDerived ? r(oo, { key: "derived" }) : null,
        r(
          "span",
          { key: "tag", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" },
          W.tagName || "Tag segment"
        ),
        r("span", { key: "time", className: "shrink-0 whitespace-nowrap font-mono text-[10px] text-secondary" }, Pt),
        r("span", {
          key: "provenance",
          className: "max-w-24 shrink truncate text-right text-[10px] text-secondary",
          title: dn
        }, dn)
      ])
    ]);
  }
  const En = "inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-secondary hover:bg-muted/40 hover:text-foreground disabled:opacity-50", An = [...K.actions || []].reverse().find((W) => W.sequence <= K.cursorSequence);
  return r("section", {
    ref: ie,
    tabIndex: -1,
    "aria-label": "Segment Studio segment editor",
    className: `${Jt ? "min-h-0 flex-1" : ""} flex flex-col gap-2 outline-none`
  }, [
    r("header", { key: "header", className: "relative flex shrink-0 flex-col items-stretch gap-2 rounded-md border border-border bg-surface px-3 py-2" }, [
      r("div", { key: "title-row", className: "flex min-w-0 items-center gap-3" }, [
        r("div", { key: "identity", className: "flex min-w-0 flex-1 items-center gap-1.5" }, [
          r("a", {
            key: "exit",
            href: "/segment-studio",
            onClick: (W) => Ss(W, Ue, { page: "segment-studio" }),
            "aria-label": "Go back",
            title: "Go back",
            className: "shrink-0 px-1 text-lg leading-none text-secondary hover:text-foreground focus:outline-none focus:ring-2 focus:ring-accent"
          }, "←"),
          r("h1", { key: "title", className: "min-w-0 truncate text-lg font-semibold text-foreground" }, r("a", {
            href: `/video/${st.id}`,
            className: "hover:underline focus:underline focus:outline-none",
            title: st.title || `Video ${st.id}`
          }, st.title || `Video ${st.id}`)),
          ...Rr.map((W) => r(hr, {
            key: yt(W),
            performer: { id: yt(W), name: W.name },
            compact: !0,
            tooltip: W.name
          })),
          U ? r(fn, { key: "review-counts", counts: uo }) : null
        ]),
        r("div", { key: "actions", className: "flex shrink-0 items-center gap-1.5" }, [
          U ? null : r(ws, { key: "bin", onNavigate: Ue, compact: !0 }),
          r(Ns, { key: "settings", onNavigate: Ue, compact: !0 })
        ])
      ]),
      U && P.nativeImportCount > 0 ? r("div", {
        key: "native-import",
        className: "flex flex-wrap items-center gap-2 rounded-md border border-amber-400/50 bg-amber-500/10 px-3 py-2 text-xs"
      }, [
        r(
          "span",
          { key: "message", className: "mr-auto text-amber-100" },
          `${P.nativeImportCount} Cove segment${P.nativeImportCount === 1 ? "" : "s"} ${P.nativeImportCount === 1 ? "is" : "are"} not in Segment Studio.`
        ),
        $e.busy ? r("span", {
          key: "progress",
          role: "status",
          className: "font-medium text-foreground"
        }, $e.reviewState === "approved" ? "Importing as approved…" : "Importing for review…") : [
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
        $e.error ? r("span", {
          key: "error",
          role: "alert",
          className: "w-full text-red-300"
        }, $e.error) : null
      ]) : null,
      r("div", { key: "toolbar", className: "flex flex-wrap items-center justify-between gap-2" }, [
        r("div", { key: "workflow", className: "flex flex-wrap items-center gap-1.5" }, [
          // Run AI and any other contributed video action, rendered by the host
          // exactly as they are on a video's own page rather than reimplemented here.
          // The host queues the run and returns at once. In Full mode,
          // useSegmentAnalysis reloads the editor when Segment Studio's review
          // results for the run arrive.
          st != null && st.id ? r(nc, {
            key: "extension-actions",
            entityType: "video",
            entityId: st.id,
            pageType: Tl,
            renderMode: "toolbar"
          }) : null,
          U ? r("button", {
            key: "auto-assign-performers",
            type: "button",
            disabled: Ce != null || a.length === 0,
            onClick: () => {
              io(""), wr(!0);
            },
            title: "Auto-assign performers to segments with one valid complete slot match",
            className: "rounded-md border border-violet-400/60 bg-violet-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-violet-500/25 disabled:opacity-50"
          }, `Auto-Assign Performers${a.length ? ` (${a.length})` : ""}`) : null,
          U ? r("button", {
            key: "materialize-derived",
            ref: O,
            type: "button",
            disabled: Ce != null || Ie || D || or === 0,
            onClick: bt,
            title: "Preview and materialize segments implied by derivation rules",
            className: "rounded-md border border-indigo-400/60 bg-indigo-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-indigo-500/25 disabled:opacity-50"
          }, Ie ? "Analyzing…" : `Auto-Materialize${or != null ? ` (${or})` : ""}`) : null,
          U ? r("button", {
            key: "complete-review",
            type: "button",
            disabled: Ce != null || rr === 0,
            onClick: (W) => gt(W.currentTarget),
            "aria-haspopup": "dialog",
            "aria-expanded": Se,
            className: "rounded-md border border-emerald-500/60 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-emerald-500/25 disabled:opacity-50"
          }, `Publish approved${rr ? ` (${rr})` : ""}`) : null,
          r("button", {
            key: "feedback",
            type: "button",
            disabled: pe || Ve != null || R.length === 0,
            onClick: () => Wn(!0),
            "aria-haspopup": "dialog",
            "aria-expanded": C,
            "aria-label": `Open AI feedback collection, ${R.length} example${R.length === 1 ? "" : "s"}`,
            title: "Manage incorrect examples (Shift+C)",
            className: "rounded-md border border-cyan-400/60 bg-cyan-500/15 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-cyan-500/25 disabled:opacity-50"
          }, `AI Feedback${R.length ? ` (${R.length})` : ""}`)
        ]),
        r("div", { key: "utilities", className: "ml-auto flex flex-wrap items-center justify-end gap-1.5" }, [
          r("button", {
            key: "filters",
            ref: H,
            type: "button",
            onClick: () => Cn(!0),
            "aria-haspopup": "dialog",
            "aria-expanded": ce,
            className: `${En} ${n ? "border-accent bg-accent/20 text-foreground" : ""}`
          }, [
            r(cr, { key: "icon", name: "filter" }),
            r("span", { key: "label" }, `Filter${n ? ` (${n})` : ""}`)
          ]),
          r("button", {
            key: "shortcuts",
            type: "button",
            onClick: () => _t(!0),
            className: En
          }, [r(cr, { key: "icon", name: "keyboard" }), r("span", { key: "label" }, "Shortcuts")]),
          r("button", {
            key: "history",
            ref: Bt,
            type: "button",
            disabled: (U ? K.actions.length === 0 : An == null) || Ce != null || de,
            onClick: U ? () => qn((W) => !W) : () => Je(
              An.sequence - 1
            ),
            "aria-controls": U ? Is : void 0,
            "aria-expanded": U ? ge : void 0,
            className: En
          }, [
            r(cr, { key: "icon", name: "history" }),
            r("span", { key: "label" }, U ? `History${K.actions.length ? ` (${K.actions.length})` : ""}` : An ? `Undo ${An.label}` : "Undo")
          ]),
          r("button", {
            key: "rail",
            ref: Ee,
            type: "button",
            onClick: Tr,
            "aria-controls": "segment-studio-segment-rail",
            "aria-expanded": q.markerRailOpen,
            className: En
          }, [
            r(cr, { key: "icon", name: "list" }),
            r("span", { key: "label" }, q.markerRailOpen ? "Hide segment rail" : "Show segment rail")
          ])
        ])
      ]),
      U && ge ? r(Qu, {
        key: "history-popover",
        history: K,
        historySaving: de,
        anchorRef: Bt,
        onRestore: Je,
        onClose: Rt
      }) : null
    ]),
    ce ? r(Yu, {
      key: "editor-filters",
      filters: J,
      hideDerivedSegments: ke,
      performers: Rr,
      provenanceSources: at,
      reviewCounts: i,
      segments: tt,
      segmentGroups: Re,
      reviewMode: U,
      onChange: Hn,
      onHideDerivedChange: Ir,
      onClose: g
    }) : null,
    ae ? r(Ju, {
      key: "first-segment-tag-dialog",
      saving: Ce != null,
      error: et,
      onSelect: (W, ze) => E(W, ze),
      onClose: f
    }) : null,
    he ? r(em, {
      key: "quick-search-dialog",
      segments: Zd(o),
      onSelect: (W) => {
        Cr(!1), ft(W, { focusEditor: !0, seekToSegment: !1, playTrigger: "pointer" });
      },
      onClose: () => {
        Cr(!1), requestAnimationFrame(() => {
          var W;
          return (W = ie.current) == null ? void 0 : W.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    l ? r(rm, {
      key: "auto-assign-dialog",
      candidates: a,
      processing: c,
      error: s,
      onConfirm: d,
      onClose: () => wr(!1)
    }) : null,
    Q ? r(im, {
      key: "merge-selection-dialog",
      merge: Q,
      processing: Fe,
      undoable: !U,
      cancelButtonRef: le,
      onConfirm: (W) => Te(!0, W, Q),
      onClose: w
    }) : null,
    te ? r(sm, {
      key: "materialize-derived-dialog",
      preview: v,
      loading: Ie,
      processing: D,
      error: ue,
      cancelButtonRef: N,
      onConfirm: I,
      onClose: () => {
        D || x();
      }
    }) : null,
    r("div", {
      key: "workspace",
      ref: lt,
      className: `${Jt ? "min-h-0 flex-1" : ""} relative grid gap-2`
    }, [
      q.markerRailOpen ? r("aside", {
        key: "segment-rail",
        id: "segment-studio-segment-rail",
        "aria-label": "Segment rail",
        className: "order-2 flex min-h-[24rem] flex-col overflow-hidden rounded-md border border-border bg-surface lg:min-h-0",
        style: en ? { position: "absolute", top: 0, right: 0, width: B, height: V.focusRowHeight || "16rem", zIndex: 1 } : { height: "32rem" }
      }, [
        tt.length === 0 ? r("p", { key: "empty", className: "p-4 text-sm text-secondary" }, "This video has no ordinary tag segments.") : Rn.length === 0 ? r(
          "p",
          { key: "filtered-empty", className: "p-4 text-sm text-secondary" },
          "No segments match the current editor filters."
        ) : r("div", {
          key: "segments",
          ref: Me,
          onScroll: (W) => Vn({
            scrollTop: W.currentTarget.scrollTop,
            height: W.currentTarget.clientHeight
          }),
          className: "min-h-0 flex-1 overflow-y-auto p-2"
        }, r("div", {
          className: "relative",
          style: { height: Ae.height }
        }, nr.map((W) => {
          var Ot;
          let ze;
          if (W.kind === "group") {
            const Pt = X.includes(W.group.key), dn = W.group.lanes.reduce((Yt, go) => Yt + go.markers.length, 0);
            ze = r("button", {
              type: "button",
              onClick: () => {
                $r(W.group.key), er(W.group.key);
              },
              "aria-expanded": !Pt,
              "aria-current": sn === W.group.key ? "true" : void 0,
              "data-segment-rail-group": W.group.key,
              className: `flex w-full items-center gap-2 rounded-md border px-2 py-1.5 text-left text-xs font-semibold text-foreground hover:bg-muted/50 ${sn === W.group.key ? "border-accent bg-accent/15" : "border-border bg-muted/30"}`
            }, [
              r("span", { key: "toggle", "aria-hidden": "true", className: "w-3 shrink-0 text-center" }, Pt ? "▸" : "▾"),
              r("span", { key: "name", className: "min-w-0 flex-1 truncate", title: W.group.name }, W.group.name),
              r("span", { key: "count", className: "shrink-0 tabular-nums text-secondary" }, dn),
              U && Pt ? r(fn, { key: "states", counts: W.group.counts }) : null
            ]);
          } else W.kind === "lane" ? ze = r("div", {
            className: "flex min-w-0 items-center gap-2 rounded-md border border-border bg-muted/30 px-2 py-1.5",
            title: br(W.lane),
            "aria-label": br(W.lane)
          }, [
            r("span", { key: "name", className: "min-w-0 flex-1 truncate text-xs font-medium text-foreground" }, W.lane.label),
            (Ot = W.lane.performers) != null && Ot.length ? r(no, {
              key: "performers",
              performers: W.lane.performers,
              performerAssignments: W.lane.performerAssignments
            }) : null,
            U ? r(fn, { key: "states", counts: W.lane.counts }) : null
          ]) : ze = Mr(W.segment);
          return r("div", {
            key: W.key,
            className: "absolute left-0 right-0",
            style: { top: W.top, height: W.height }
          }, ze);
        })))
      ]) : null,
      r("div", { key: "review-pane", className: `${Jt ? "min-h-0" : ""} order-1 flex min-w-0 flex-col gap-2 lg:order-1` }, [
        r("div", {
          key: "media-stack",
          ref: ne,
          className: `${Jt ? "min-h-0 flex-1" : ""} grid`,
          style: Jt ? {
            gridTemplateRows: `minmax(16rem, ${(1 - q.timelineRatio) * 100}fr) auto 0.5rem minmax(14rem, ${q.timelineRatio * 100}fr)`
          } : { rowGap: "0.5rem" }
        }, [
          r("div", {
            key: "focus-row",
            ref: Le,
            className: "grid min-h-0 gap-2",
            style: en ? {
              gridTemplateColumns: q.markerRailOpen ? `${A}px 0.5rem minmax(0,1fr) 0.5rem ${B}px` : `${A}px 0.5rem minmax(0,1fr)`
            } : void 0
          }, [
            r(lm, {
              key: "tools",
              compatibilityMode: U,
              selectedSegment: Dt,
              selectedSegments: Vt,
              selectedGroups: vt,
              saveMessage: et,
              savingSegmentId: Ce,
              selectionBusy: ht,
              creatingSegmentId: k,
              acquireSaveLock: t,
              setSaveMessage: $n,
              saveTag: Ke,
              slotStatus: zn,
              performerSlotsAvailable: xt,
              selectedPerformerSlots: an,
              performerSlots: nt,
              detail: P,
              onDetailChange: Oe,
              onCancelQueuedReview: u,
              video: st,
              slotButtonRef: co,
              tagSearchRef: Qn,
              tagEditing: Yn,
              onCancelTagEditing: L,
              detailPanelRef: j,
              onReduceSelection: (W) => {
                ft(W), requestAnimationFrame(() => {
                  var ze;
                  return (ze = j.current) == null ? void 0 : ze.focus({ preventScroll: !0 });
                });
              },
              saveTiming: Be,
              onSlotsChanged: _e,
              onRecordHistory: Xe,
              splitSegment: Jn,
              duplicateSegment: _,
              provenance: Ze,
              lineage: S,
              onNavigateLineageItem: (W) => {
                const ze = tt.find((Ot) => Ot.itemId === W);
                ze && ao(ze.id);
              }
            }),
            en ? r(
              "div",
              { key: "detail-separator", ...it("detailWidth", "Resize segment details") },
              r("span", { className: "h-16 w-1 rounded-full bg-border" })
            ) : null,
            st.videoFile ? r(
              "div",
              { key: "player", "data-segment-player": "true", className: "flex min-h-0 items-center overflow-hidden rounded-md border border-border bg-black", style: { minHeight: "16rem" } },
              r("div", { className: "h-full min-h-0 w-full" }, r(ba, {
                streamUrl: `/api/stream/video/${st.id}`,
                posterUrl: `/api/stream/video/${st.id}/screenshot?v=${encodeURIComponent(st.updatedAt || "")}`,
                format: st.videoFile.format,
                audioCodec: st.videoFile.audioCodec,
                duration: st.videoFile.duration,
                videoId: st.id,
                trackingEnabled: !1,
                onSeekRegister: (W) => {
                  rt.current = W, Jd(Pe.current, tt, W) && (Pe.current = null);
                },
                onPlaybackControlRegister: (W) => {
                  dt.current = W;
                },
                onTimeUpdate: Nr
              }))
            ) : r("p", { key: "no-player", className: "flex min-h-0 items-center justify-center rounded-md border border-dashed border-border p-4 text-sm text-secondary", style: { minHeight: "16rem" } }, "This video has no playable file."),
            en && q.markerRailOpen ? r(
              "div",
              { key: "rail-separator", ...it("markerRailWidth", "Resize segment rail") },
              r("span", { className: "h-16 w-1 rounded-full bg-border" })
            ) : null,
            en && q.markerRailOpen ? r("div", { key: "rail-placeholder", "aria-hidden": "true" }) : null
          ]),
          r("div", {
            key: "common-actions",
            ref: Y,
            role: "toolbar",
            "aria-label": "Common segment actions",
            className: "flex flex-wrap items-center gap-1.5 rounded-md border border-border bg-surface px-2 py-1.5"
          }, [
            ...mo.map((W) => {
              var Pt;
              const ze = (Pt = Er[W.id]) == null ? void 0 : Pt[0], Ot = W.tone === "approve" ? "border-emerald-500/60 bg-emerald-500/10 hover:bg-emerald-500/20" : W.tone === "reject" ? "border-red-500/50 bg-red-500/10 hover:bg-red-500/20" : "border-border bg-card hover:bg-muted/50";
              return r("button", {
                key: W.id,
                type: "button",
                disabled: W.disabled,
                "data-action-id": W.id,
                onClick: (dn) => {
                  const Yt = dn.currentTarget;
                  De(W.id, { target: Yt, preserveFocus: !0 }), W.focusWhenDisabled && requestAnimationFrame(() => {
                    cm(Yt, Y.current, W.focusWhenDisabled);
                  });
                },
                title: ze ? `${W.label} (${ze})` : W.label,
                className: `inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium text-foreground disabled:cursor-not-allowed disabled:opacity-40 ${Ot}`
              }, [
                r("span", { key: "label" }, W.label),
                ze ? r("kbd", {
                  key: "shortcut",
                  className: "rounded border border-border/70 bg-background/70 px-1 py-0.5 font-mono text-[10px] leading-none text-secondary"
                }, ze) : null
              ]);
            }),
            r("div", { key: "frame-actions", className: "ml-auto flex items-center gap-1" }, [
              r("button", {
                key: "previous-frame",
                type: "button",
                disabled: !st.videoFile,
                onClick: () => ln(-1),
                title: "Previous frame",
                "aria-label": "Previous frame",
                className: "inline-flex rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
              }, r(Il, { className: "h-4 w-4", "aria-hidden": !0 })),
              r("button", {
                key: "next-frame",
                type: "button",
                disabled: !st.videoFile,
                onClick: () => ln(1),
                title: "Next frame",
                "aria-label": "Next frame",
                className: "inline-flex rounded-md border border-border bg-card p-1.5 text-foreground hover:bg-muted/50 disabled:cursor-not-allowed disabled:opacity-40"
              }, r(Cl, { className: "h-4 w-4", "aria-hidden": !0 }))
            ])
          ]),
          Jt ? r("div", {
            key: "separator",
            role: "separator",
            tabIndex: 0,
            "aria-label": "Resize player and swimlanes",
            "aria-orientation": "horizontal",
            "aria-valuemin": Math.round(Xn.minimum * 100),
            "aria-valuemax": Math.round(Xn.maximum * 100),
            "aria-valuenow": Math.round(q.timelineRatio * 100),
            "aria-valuetext": `Swimlanes use ${Math.round(q.timelineRatio * 100)} percent of the media area`,
            title: "Drag or use Up/Down to resize · Shift for larger steps · double-click to reset",
            onPointerDown: se,
            onPointerMove: ee,
            onKeyDown: be,
            onDoubleClick: () => tr(Et.timelineRatio),
            className: "flex items-center justify-center rounded-sm hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent",
            style: { touchAction: "none", cursor: "row-resize" }
          }, r("span", { className: "h-1 w-16 rounded-full bg-border" })) : null,
          r("div", { key: "timeline", className: "min-h-0", style: Jt ? void 0 : { height: "20rem" } }, r(dm, {
            segments: Rn,
            shotBoundaries: lo,
            segmentGroups: Re,
            performerSlots: nt,
            collapsedGroupKeys: X,
            selectedGroupKey: sn,
            selectedSegmentId: Dt == null ? void 0 : Dt.id,
            selectedSegmentIds: kr,
            duration: Nt,
            currentTime: p,
            zoom: Zn,
            onZoomChange: so,
            onSelectGroup: $r,
            onToggleGroup: er,
            onSelect: (W, ze) => ft(W, { ...ze, playTrigger: "pointer" }),
            onSelectSegments: Wt,
            onSelectAll: Tt,
            onConfigureTag: (W) => In(W),
            onSeekTime: qt,
            centerRef: h,
            showReviewState: U,
            swimlaneTitleWidth: q.swimlaneTitleWidth,
            onSwimlaneTitleWidthChange: (W) => yn((ze) => ({ ...ze, swimlaneTitleWidth: W }))
          }))
        ])
      ])
    ]),
    $ ? r(ri, {
      key: `configure-tag:${$.tagId}`,
      tagId: $.tagId,
      tagName: $.tagName,
      performerSlotsEnabled: U,
      onSaved: mt,
      onClose: () => {
        const W = $.trigger;
        In(null), requestAnimationFrame(() => {
          var ze;
          W != null && W.isConnected ? W.focus({ preventScroll: !0 }) : (ze = ie.current) == null || ze.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    Se ? r(nm, {
      key: "publish-approved-dialog",
      drafts: St,
      processing: Ce === -1,
      error: fe,
      cancelButtonRef: z,
      onConfirm: Z,
      onClose: y
    }) : null,
    we ? r(om, {
      key: "rejected-deletion-dialog",
      preview: we,
      onConfirm: () => {
        M(we), requestAnimationFrame(() => {
          var W;
          return (W = ie.current) == null ? void 0 : W.focus({ preventScroll: !0 });
        });
      },
      onClose: () => {
        Gt(null), requestAnimationFrame(() => {
          var W;
          return (W = ie.current) == null ? void 0 : W.focus({ preventScroll: !0 });
        });
      }
    }) : null,
    Tn ? r(Xu, {
      key: "shortcuts-dialog",
      reviewMode: U,
      bindings: Er,
      onClose: () => _t(!1)
    }) : null,
    C ? r(Zu, {
      key: "incorrect-examples-dialog",
      examples: R,
      exporting: pe,
      removingExampleId: Ve,
      onExport: b,
      onRemove: qe,
      onClose: () => Wn(!1)
    }) : null
  ]);
}
function mm(e) {
  const { allSwimlanes: t, editorRef: n, performerSlots: o, playOnSelectEnabled: i = !1, playOnSelectRef: a, seekRef: s, segmentGroups: l, segments: d, selectedSegmentId: c, selectedSegmentIds: u, selectionAnchorIdRef: m, selectionRangeBaseIdsRef: b, setCollapsedSegmentGroups: h, setEditorFilters: g, setHideDerivedSegments: f, setSaveMessage: x, setSelectedSegmentGroupKey: w, setSelectedSegmentId: y, setSelectedSegmentIds: L } = e;
  function X(k) {
    const p = Ut(t, k);
    p && h((M) => us(M, p));
  }
  function Y(k) {
    var p;
    (p = a == null ? void 0 : a.current) == null || p.cancelPending(), y(k), L(k == null ? [] : [k]), m.current = k, b.current = [];
  }
  function U(k, {
    focusEditor: p = !1,
    seekToSegment: M = !1,
    additive: P = !1,
    rangeSegmentIds: j = null,
    // "pointer" or "keyboard" when the user picked this one segment, so that play-on-select applies.
    playTrigger: A = null
  } = {}) {
    var J, q, ie;
    const _ = td({
      selectedSegmentIds: u,
      activeSegmentId: c,
      anchorSegmentId: m.current,
      rangeBaseSegmentIds: b.current
    }, k.id, j, P);
    L(_.selectedSegmentIds), y(_.activeSegmentId), m.current = _.anchorSegmentId, b.current = _.rangeBaseSegmentIds, _.activeSegmentId != null && w(Ut(t, _.activeSegmentId)), X(k.id), p && ((J = n.current) == null || J.focus({ preventScroll: !0 })), M && ((q = s.current) == null || q.call(s, k.startSec, !1)), (ie = a == null ? void 0 : a.current) == null || ie.select(k, tu({
      enabled: i,
      trigger: A,
      additive: P,
      rangeSegmentIds: j
    }));
  }
  function $(k) {
    var M;
    (M = a == null ? void 0 : a.current) == null || M.cancelPending();
    const p = Zl(
      u,
      c,
      k
    );
    L(p.selectedSegmentIds), y(p.activeSegmentId), m.current = p.activeSegmentId, b.current = [], p.activeSegmentId != null && (w(Ut(t, p.activeSegmentId)), X(p.activeSegmentId));
  }
  function E() {
    var M, P;
    (M = a == null ? void 0 : a.current) == null || M.cancelPending();
    const k = rd(d), p = k.includes(c) ? c : k[0] ?? null;
    g(jt({})), f(!1), L(k), y(p), m.current = p, b.current = [], p != null && w(Ut(
      kn(d, l, o),
      p
    )), x(k.length === 0 ? "There are no segments to select." : `${k.length} segments selected. Collapsed Segment groups keep their selected segments.`), (P = n.current) == null || P.focus({ preventScroll: !0 });
  }
  return { revealSegmentGroupForSelection: X, replaceSegmentSelection: Y, selectSegment: U, selectSegmentCollection: $, selectAllVideoSegments: E };
}
function gm(e) {
  const { acceptHistory: t, acquireSaveLock: n, compatibilityMode: o, detail: i, detailPanelRef: a, dispatchPendingChanges: s, enqueueSave: l, getSaveQueueSnapshot: d, pendingChanges: c, stableSaveIdentity: u, historyRef: m, onConflict: b, onDetailChange: h, onReload: g, recordHistoryAction: f, revealSegmentGroupForSelection: x, savingSegmentId: w, selectedGroups: y, selectedSegment: L, selectedSegmentIdRef: X, selectedSegments: Y, selectionAnchorIdRef: U, selectionRangeBaseIdsRef: $, setMergeConfirmation: E, setSaveMessage: k, setSelectedSegmentId: p, setSelectedSegmentIds: M, video: P } = e;
  function j() {
    E(null), requestAnimationFrame(() => {
      var q;
      return (q = a.current) == null ? void 0 : q.focus({ preventScroll: !0 });
    });
  }
  async function A(q = !1, ie = !1, pe = null) {
    if (w != null) return;
    const H = pe || ds(
      y,
      { nativeOnly: !o }
    );
    if (!H) {
      k("Select at least two segments from one swimlane.");
      return;
    }
    if (!q && Aa()) {
      E(H);
      return;
    }
    ie && Ma(!1);
    const ce = H.endSec == null ? "open end" : Ge(H.endSec);
    let ae = H.segments[0];
    const Le = o ? null : Lt(H.segments, !1), be = o ? null : Xt(), se = H.segments.map((K) => K.id), ee = su(i, H.segments).segments.find((K) => K.id === ae.id), ye = {
      startSec: ee.startSec,
      endSec: ee.endSec,
      sourceKey: ee.sourceKey,
      sourceRunId: ee.sourceRunId,
      confidence: ee.confidence,
      isDerived: ee.isDerived
    }, xe = n("merge", H.segments[0].id);
    if (!xe) return;
    j();
    const ke = Ct();
    s({
      type: "add",
      entry: { id: ke, op: "merge", targets: H.segments.map(pt), values: ye }
    }), M([ae.id]), p(ae.id), U.current = ae.id, $.current = [];
    try {
      const K = H.segments.slice(1);
      if (!o || ae.nativeSegmentId != null) {
        const ge = K.map((V) => {
          const F = `merge-native-selection:${P.id}:${ae.id}:${V.id}:${ae.updatedAt}:${V.updatedAt}`;
          return { key: F, operationId: Ye(F), segmentId: V.id, expectedUpdatedAt: V.updatedAt };
        }), de = await oe(`/videos/${P.id}/segments/merge-selection`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            survivorSegmentId: ae.id,
            expectedSurvivorUpdatedAt: ae.updatedAt,
            consumedSegments: ge.map(({ key: V, ...F }) => F),
            historyReceiptId: be
          })
        });
        ae = de.survivor, h((V) => ta(V, de), P.id), s({ type: "confirm", key: ke, applied: !0 }), ge.forEach(({ key: V }) => Qe(V));
      } else {
        const ge = K.map((V) => {
          const F = `merge-draft-selection:${P.id}:${ae.itemId}:${V.itemId}:${ae.revision}:${V.revision}`;
          return { key: F, operationId: Ye(F), itemId: V.itemId, expectedRevision: V.revision };
        }), de = await oe(`/videos/${P.id}/drafts/merge-selection`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            survivorItemId: ae.itemId,
            expectedSurvivorRevision: ae.revision,
            consumedDrafts: ge.map(({ key: V, ...F }) => F)
          })
        });
        ae = de.survivor, h((V) => ta(V, de), P.id), s({ type: "confirm", key: ke, applied: !0 }), ge.forEach(({ key: V }) => Qe(V));
      }
      M([ae.id]), p(ae.id), U.current = ae.id, $.current = [], o ? t(rn) : await f(
        "segments.merge",
        `Merged ${H.segments.length} segments`,
        Le,
        Lt([ae], !1),
        be
      ), x(ae.id), k(`${H.segments.length} segments merged into ${Ge(H.startSec)} – ${ce}.`);
    } catch (K) {
      s({ type: "discard", key: ke }), M(se), p((L == null ? void 0 : L.id) ?? se[0] ?? null), U.current = (L == null ? void 0 : L.id) ?? se[0] ?? null, $.current = [], K.status === 409 ? await b() : k(K.message || "Unable to merge selected segments.");
    } finally {
      xe();
    }
  }
  function _(q, ie = Y, pe = L) {
    if (ie.length === 0) return Promise.resolve(null);
    const H = fd(q, ie, pe), ce = Math.max(0, H.identities.indexOf(H.activeIdentity)), ae = d(), Le = fs(ae) != null || ae.queued.some((K) => ro(K.targets, H.identities.map(u))), be = ei(ie, (c || []).filter((K) => K.op !== "insert")), se = Ui(be, q), ee = be.filter((K) => K.reviewState !== se).map(pt), ye = ee.length > 0 ? Ct() : null;
    ye && s({
      type: "add",
      entry: { id: ye, op: "patch", targets: ee, values: { reviewState: se } }
    });
    const xe = () => {
      ye && s({ type: "discard", key: ye });
    }, ke = l({
      kind: "review",
      lockId: H.activeIdentity.id,
      targets: H.identities,
      whenBusy: "enqueue",
      // The queue may retarget identities (a created segment receiving its saved id), so read them when the task runs.
      run: (K) => (xe(), J(K, {
        ...H,
        identities: K.targets,
        activeIdentity: K.targets[ce]
      }))
    });
    return ke ? (Le && k(`${q === "approved" ? "Approval" : "Rejection"} queued…`), ke.done.then((K) => (K.status !== "fulfilled" && xe(), K))) : (xe(), k("Wait for the history restore to finish."), Promise.resolve(null));
  }
  async function J({ detail: q, segments: ie, onConflict: pe, onReload: H }, ce) {
    var de;
    const ae = pd(ce, ie);
    if (!ae) {
      k("The queued review could not find its segment after refreshing.");
      return;
    }
    const { requestedState: Le, selectedSegments: be, selectedSegment: se } = ae, ee = Ui(be, Le), ye = be.filter((V) => V.reviewState !== ee);
    if (ye.length === 0) return;
    const xe = be.map((V) => ({
      id: V.id,
      itemId: V.itemId,
      nativeSegmentId: V.nativeSegmentId
    })), ke = xe.find((V) => V.id === (se == null ? void 0 : se.id)) || xe[0], K = (V, F = !1) => {
      if (!(V != null && V.segments) || !F && !Ro(X.current, ke.id))
        return;
      const R = xe.map((S) => ut(V == null ? void 0 : V.segments, S)).filter(Boolean), C = ut(V == null ? void 0 : V.segments, ke) || R[0] || null;
      M(R.map((S) => S.id)), p((C == null ? void 0 : C.id) ?? null), U.current = (C == null ? void 0 : C.id) ?? null, $.current = [];
    };
    k(`Updating ${ye.length} selected segment${ye.length === 1 ? "" : "s"}…`);
    const ge = Ct();
    s({
      type: "add",
      entry: { id: ge, op: "patch", targets: ye.map(pt), values: { reviewState: ee } }
    });
    try {
      const V = await oe(`/videos/${P.id}/segments/review-state`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Xt(),
          expectedHistoryRevision: m.current.revision,
          reviewState: ee,
          segments: be.map((S) => S.published ? {
            nativeSegmentId: S.nativeSegmentId,
            expectedUpdatedAt: S.updatedAt
          } : {
            itemId: S.itemId,
            expectedRevision: S.revision
          })
        })
      }), F = new Map((V.items || []).map((S) => [
        S.requestedNativeSegmentId != null ? `native:${S.requestedNativeSegmentId}` : `item:${S.requestedItemId}`,
        S
      ]));
      if (xe.forEach((S) => {
        const B = F.get(S.nativeSegmentId != null ? `native:${S.nativeSegmentId}` : `item:${S.itemId}`);
        B && (S.nativeSegmentId = B.nativeSegmentId, S.itemId = B.itemId);
      }), V.history && t(V.history), ee === "rejected" && !V.editorDelta || (V.items || []).some((S) => S.requestedNativeSegmentId != null && S.nativeSegmentId !== S.requestedNativeSegmentId)) {
        const S = await H();
        s({ type: "confirm", key: ge, applied: S != null }), K(S), k(`${V.updatedCount} selected segment${V.updatedCount === 1 ? "" : "s"} ${ee === "rejected" ? "rejected" : "reset to unreviewed"}.`);
        return;
      }
      const C = V.editorDelta ? (S) => gn(S, V.editorDelta) : (S) => ({
        ...S,
        approvedSetVersion: V.approvedSetVersion || S.approvedSetVersion,
        segments: (S.segments || []).map((B) => {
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
      h(C, P.id), s({ type: "confirm", key: ge, applied: !0 }), K(C(q)), k(`${V.updatedCount} selected segment${V.updatedCount === 1 ? "" : "s"} ${ee === "approved" ? "approved" : ee === "rejected" ? "rejected" : "reset to unreviewed"}.`);
    } catch (V) {
      s({ type: "discard", key: ge }), V.status === 409 && ((de = V.payload) != null && de.currentHistory) && t(V.payload.currentHistory);
      const F = V.status === 409 ? await pe() : q;
      K(F, !0), k(V.message || "Unable to update the selected segments.");
    }
  }
  return { closeMergeConfirmation: j, mergeSelectedSwimlane: A, saveSelectedReviewState: _ };
}
function fm(e) {
  const { acceptHistory: t, acquireSaveLock: n, allSwimlanes: o, autoAssignCandidates: i, autoAssigning: a, binEmptyingRef: s, canMoveSelectionToBin: l, closeTagEditing: d, compatibilityMode: c, creatingSegmentId: u, detail: m, displayedSelectedSegment: b, editorFilters: h, editorRef: g, cancelSaveTasks: f, dispatchPendingChanges: x, enqueueSave: w, stableSaveIdentity: y, exportingExamples: L, hideDerivedSegments: X, incorrectExamples: Y, lineage: U, materializeButtonRef: $, materializePreview: E, materializeRestoreFocusRef: k, materializing: p, mutateSegment: M, runSegmentMutation: P, pendingChanges: j, onConflict: A, onDetailChange: _, onReload: J, performerSlots: q, recordHistoryAction: ie, refreshMaterializationPreview: pe, removingExampleId: H, revealSegmentGroupForSelection: ce, savingSegmentId: ae, segmentGroups: Le, segments: be, selectedSegment: se, selectedSegmentIdRef: ee, selectedSegments: ye, selectionAnchorIdRef: xe, selectionRangeBaseIdsRef: ke, setAutoAssignError: K, setAutoAssignOpen: ge, setAutoAssigning: de, setEditorFilters: V, setExportingExamples: F, setHideDerivedSegments: R, setIncorrectExamples: C, setMaterializeError: S, setMaterializeLoading: B, setMaterializeOpen: O, setMaterializePreview: N, setMaterializing: I, setRejectedDeletionPreview: ue, setRemovingExampleId: Ie, setSaveMessage: te, setSelectedSegmentGroupKey: v, setSelectedSegmentId: D, setSelectedSegmentIds: ne, swimlanes: le, video: Q } = e;
  async function Fe() {
    var Je, De, et;
    if (ye.length === 0 || !se || ae != null) return;
    const z = Wc(ye, Y), Z = z.segments;
    if (Z.length === 0) return;
    const fe = ye.map((Ke) => ({
      id: Ke.id,
      itemId: Ke.itemId,
      nativeSegmentId: Ke.nativeSegmentId
    })), Se = fe.find((Ke) => Ke.id === se.id) || fe[0], he = [], Me = [];
    let Ee = !1, Xe = m, we = !1;
    const qe = [], Ve = n("feedback", Se.id);
    if (Ve) {
      te(z.action === "remove" ? `Removing ${Z.length} selected incorrect example${Z.length === 1 ? "" : "s"}…` : `Collecting ${Z.length} selected segment${Z.length === 1 ? "" : "s"} as incorrect AI feedback…`);
      try {
        const Ke = async (Re, Ae) => {
          const tt = Re.nativeSegmentId != null, Tt = z.action === "remove" ? `incorrect-example-remove:${Q.id}:${Ae == null ? void 0 : Ae.id}:${Ae == null ? void 0 : Ae.revision}:${Ae == null ? void 0 : Ae.representationRevision}` : `incorrect-example-collect:${Q.id}:${tt ? `native:${Re.nativeSegmentId}:${Re.updatedAt}` : `item:${Re.itemId}:${Re.revision}`}`;
          if (z.action === "remove" && !Ae)
            throw new Error("The incorrect-example collection changed. Reload and try again.");
          let ft;
          try {
            ft = z.action === "remove" ? await oe(
              `/videos/${Q.id}/incorrect-examples/${Ae.id}/remove`,
              {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  operationId: Ye(Tt),
                  expectedExampleRevision: Ae.revision,
                  expectedRepresentationRevision: Ae.representationRevision
                })
              }
            ) : await oe(`/videos/${Q.id}/incorrect-examples/collect`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                operationId: Ye(Tt),
                nativeSegmentId: tt ? Re.nativeSegmentId : null,
                itemId: tt ? null : Re.itemId,
                expectedUpdatedAt: tt ? Re.updatedAt : null,
                expectedRevision: tt ? null : Re.revision
              })
            });
          } catch (Wt) {
            throw Wt.operationKey = Tt, Wt;
          }
          if (!Vc(z.action, ft))
            throw new Error("The server returned an unexpected incorrect-example state. Reload and try again.");
          return Qe(Tt), ft;
        };
        for (const Re of Z) {
          const Ae = z.action === "remove" ? Y.find((tt) => tt.itemId != null && tt.itemId === Re.itemId) : null;
          try {
            const tt = fe.find((vt) => vt.id === Re.id);
            let Tt = ut(
              Xe == null ? void 0 : Xe.segments,
              tt
            ) || Re, ft;
            try {
              ft = await Ke(Tt, Ae);
            } catch (vt) {
              if (vt.status === 409 && ((De = (Je = vt.payload) == null ? void 0 : Je.result) == null ? void 0 : De.code) === "OPERATION_REPLAYED")
                Xe = await oe(
                  `/videos/${Q.id}/editor`
                ), we = !0, qe.length = 0, Qe(vt.operationKey), ft = vt.payload.result;
              else {
                if (z.action !== "collect" || vt.status !== 409) throw vt;
                const an = await oe(
                  `/videos/${Q.id}/editor`
                );
                Xe = an, we = !0, qe.length = 0;
                const Dt = ut(
                  an == null ? void 0 : an.segments,
                  tt
                );
                if (!Dt) throw vt;
                Tt = Dt, ft = await Ke(Tt, null);
              }
            }
            tt && ft.itemId != null && (tt.itemId = ft.itemId), Xe = gn(
              Xe,
              ft.editorDelta
            ), qe.push(ft.editorDelta);
            const Wt = { segment: Re, result: ft, example: Ae };
            he.push(Wt);
          } catch (tt) {
            if (Me.push(tt), ![400, 404, 409].includes(tt.status)) break;
          }
        }
        if (c && he.length > 0) {
          const Re = z.action === "remove", Ae = he.length;
          await ie(
            Re ? "feedback.remove" : "feedback.collect",
            Re ? `Removed ${Ae} incorrect AI example${Ae === 1 ? "" : "s"}` : `Collected ${Ae} incorrect AI example${Ae === 1 ? "" : "s"}`,
            Fr(he, Re),
            Fr(he, !Re)
          ) || (Ee = !0);
        }
        he.some(({ result: Re }) => Re.representation === "basicNativeBin") && gr();
        const Be = Ro(
          ee.current,
          Se.id
        ), Ce = z.action === "collect" && he.some(({ segment: Re }) => Re.id === Se.id), Ft = he.map(({ segment: Re }) => Re.id), He = Ce ? Ur(
          le,
          Kr(o, Se.id),
          { removedIds: Ft }
        ) : null, ht = Ce ? (He == null ? void 0 : He.id) ?? null : Se.id;
        Be && Ce && (ne(He ? [He.id] : []), D((He == null ? void 0 : He.id) ?? jn), xe.current = (He == null ? void 0 : He.id) ?? null, ke.current = []);
        const qt = await oe(`/videos/${Q.id}/incorrect-examples`);
        C(qt);
        const rt = Xe;
        if (_(we ? rt : (Re) => qe.reduce(gn, Re), Q.id), Be && Ro(
          ee.current,
          ht
        )) {
          let Re, Ae;
          Ce ? (Ae = He ? ut(rt == null ? void 0 : rt.segments, {
            id: He.id,
            itemId: He.itemId,
            nativeSegmentId: He.nativeSegmentId
          }) : null, Re = Ae ? [Ae] : []) : (Re = fe.map((tt) => ut(rt == null ? void 0 : rt.segments, tt)).filter(Boolean), Ae = ut(rt == null ? void 0 : rt.segments, Se) || Re[0] || null), ne(Re.map((tt) => tt.id)), D((Ae == null ? void 0 : Ae.id) ?? (Ce ? jn : null)), xe.current = (Ae == null ? void 0 : Ae.id) ?? null, ke.current = [], v(Ae ? Ut(o, Ae.id) : null), Ae && ce(Ae.id);
        }
        if (Me.length > 0) {
          const Re = ((et = Me[0]) == null ? void 0 : et.message) || "Only segments with registered AI provenance can be collected.";
          he.length === 0 ? te(Re) : z.action === "remove" ? te(
            `Partially removed ${he.length} of ${Z.length} selected incorrect examples. ${Re}`
          ) : te(
            `Partially collected ${he.length} of ${Z.length} selected segments. ${Re}`
          );
        } else if (z.action === "remove")
          te(
            `${he.length} incorrect example${he.length === 1 ? "" : "s"} removed and ${he.length === 1 ? "segment returned" : "segments returned"} to unreviewed.`
          );
        else {
          const Re = he.filter(({ result: Ae }) => Ae.representation === "basicNativeBin").length;
          te(Re === he.length ? `${he.length} incorrect AI example${he.length === 1 ? "" : "s"} collected and moved to the recycling bin.` : `${he.length} incorrect AI example${he.length === 1 ? "" : "s"} collected and ${he.length === 1 ? "segment rejected" : "segments rejected"}.`);
        }
        Ee && te("The change saved, but editor history could not be updated.");
      } catch (Ke) {
        te(Ke.message || "Unable to update the selected incorrect examples.");
      } finally {
        Ve();
      }
    }
  }
  async function Te(z) {
    if (!z || H != null || L) return;
    const Z = n("feedback", -1);
    if (!Z) {
      te("Wait for the current save to finish before removing the incorrect example.");
      return;
    }
    try {
      await $e(z);
    } finally {
      Z();
    }
  }
  async function $e(z) {
    var fe, Se;
    Ie(z.id);
    const Z = `incorrect-example-remove:${Q.id}:${z.id}:${z.revision}:${z.representationRevision}`;
    try {
      let he, Me = !1;
      try {
        he = await oe(
          `/videos/${Q.id}/incorrect-examples/${z.id}/remove`,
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
        if (we.status !== 409 || ((Se = (fe = we.payload) == null ? void 0 : fe.result) == null ? void 0 : Se.code) !== "OPERATION_REPLAYED")
          throw we;
        he = we.payload.result, Me = !0;
      }
      Qe(Z);
      let Ee = !0;
      if (c) {
        const qe = [{ segment: ut(m.segments, {
          itemId: z.itemId
        }) || {
          id: z.itemId == null ? null : -z.itemId,
          itemId: z.itemId,
          nativeSegmentId: null,
          published: !1,
          revision: z.representationRevision
        }, result: he, example: z }];
        Ee = await ie(
          "feedback.remove",
          "Removed 1 incorrect AI example",
          Fr(qe, !0),
          Fr(qe, !1)
        );
      }
      const Xe = await oe(
        `/videos/${Q.id}/incorrect-examples`
      );
      C(Xe), Me ? await J() : _(
        (we) => gn(we, he.editorDelta),
        Q.id
      ), z.representation === "basicNativeBin" && gr(), te(Ee ? Me ? c ? "Incorrect example removal was already applied and added to history." : "Incorrect example removal was already applied." : z.representation === "basicNativeBin" ? "Incorrect example removed and its native segment restored." : "Incorrect example removed and segment returned to unreviewed." : "The change saved, but editor history could not be updated.");
    } catch (he) {
      he.status === 409 && await A(), te(he.message || "Unable to remove the incorrect example.");
    } finally {
      Ie(null);
    }
  }
  async function Oe() {
    if (L || H != null || Y.length === 0) return;
    F(!0);
    const z = `incorrect-example-export:${Q.id}:${Y.map((Z) => `${Z.id}:${Z.revision}:${Z.representationRevision}`).join(",")}`;
    try {
      const Z = await Yc(
        Q.id,
        Y
      ), fe = new FormData();
      fe.append("metadata", JSON.stringify({
        operationId: Ye(z),
        examples: Z.captures
      }));
      for (const we of Z.files)
        fe.append(we.fieldName, we.file);
      const Se = await oe(
        `/videos/${Q.id}/incorrect-examples/export`,
        { method: "POST", body: fe }
      ), he = await uc(Se.downloadUrl), Me = URL.createObjectURL(he.blob), Ee = document.createElement("a");
      Ee.href = Me, Ee.download = he.fileName, Ee.click(), setTimeout(() => URL.revokeObjectURL(Me), 1e3);
      const Xe = await oe(
        `/training-exports/${Se.id}/complete`,
        { method: "POST" }
      );
      Qe(z), C(await oe(
        `/videos/${Q.id}/incorrect-examples`
      )), te(
        `Downloaded ${Se.exampleCount} incorrect example${Se.exampleCount === 1 ? "" : "s"} in an AI Feedback ZIP and cleared ${Xe.clearedExampleCount} from the working collection.`
      );
    } catch (Z) {
      te(Z.message || "Unable to capture and download the training export. The working collection was kept.");
    } finally {
      F(!1);
    }
  }
  async function Ue(z = null) {
    const Z = be.filter((De) => De.reviewState === "rejected"), fe = Z.length, Se = Y.some((De) => De.representation === "fullItem");
    if (z == null && fe === 0 && !Se) {
      te("There are no rejected segments to delete.");
      return;
    }
    if (z == null) {
      const De = n("delete-rejected", -1);
      if (!De) return;
      te("Preparing deletion summary…");
      try {
        const et = await oe(`/videos/${Q.id}/rejected/deletion/preview`, { method: "POST" }), Ke = Number(et.deletedSegmentCount) || 0, Be = Number(et.deferredRejectedSegmentCount) || 0, Ce = Number(et.protectedIncorrectExampleCount) || 0;
        if (Ke === 0) {
          Be > 0 ? te(
            `${Be} feedback-protected rejected segment${Be === 1 ? "" : "s"} kept. ${Ce} AI feedback example${Ce === 1 ? "" : "s"} must be exported before ${Be === 1 ? "this segment can" : "these segments can"} be deleted.`
          ) : te("There are no rejected segments to delete.");
          return;
        }
        if (!es(et, te)) return;
        ue(et), te("");
      } catch (et) {
        te(et.message || "Unable to prepare rejected segment deletion.");
      } finally {
        De();
      }
      return;
    }
    const he = z, Me = Number(he.deferredRejectedSegmentCount) || 0, Ee = ee.current, Xe = Z.map((De) => De.id), we = Me === 0 && Xe.includes(Ee), qe = we ? Ur(
      le,
      Kr(o, Ee),
      { removedIds: Xe }
    ) : null, Ve = n("delete-rejected", -1);
    if (!Ve) return;
    ue(null), te("Deleting rejected segments…");
    const Je = Me === 0 ? Ct() : null;
    Je && x({
      type: "add",
      entry: { id: Je, op: "remove", targets: Z.map(pt) }
    }), we && (ne(qe ? [qe.id] : []), D((qe == null ? void 0 : qe.id) ?? jn), xe.current = (qe == null ? void 0 : qe.id) ?? null, ke.current = []);
    try {
      const De = `rejected-dependency-delete:${Q.id}:${he.fingerprint}`, et = await oe(`/videos/${Q.id}/rejected/deletion/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(De),
          fingerprint: he.fingerprint
        })
      });
      Qe(De);
      const Ke = await J();
      Je && x({ type: "confirm", key: Je, applied: Ke != null }), et.deletedSegmentCount > 0 && t(rn);
      const Be = Me > 0 ? ` ${Me} feedback-protected rejected segment${Me === 1 ? " was" : "s were"} kept for a later post-export batch.` : "";
      te(`${et.deletedSegmentCount} segment${et.deletedSegmentCount === 1 ? "" : "s"} permanently deleted.${Be}`);
    } catch (De) {
      Je && x({ type: "discard", key: Je }), we && (ne(Ee == null ? [] : [Ee]), D(Ee), xe.current = Ee, ke.current = []), te(De.message || "Unable to delete rejected segments.");
    } finally {
      Ve();
    }
  }
  async function mt(z = i) {
    if (a || z.length === 0) return;
    const Z = n("auto-assign", -1);
    if (!Z) {
      K("Wait for the current save to finish before assigning performers.");
      return;
    }
    try {
      await _e(z);
    } finally {
      Z();
    }
  }
  async function _e(z) {
    de(!0), K("");
    try {
      const Z = await oe(`/videos/${Q.id}/segments/auto-assign-performer-slots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nativeSegmentIds: z.flatMap((fe) => fe.nativeSegmentId == null ? [] : [fe.nativeSegmentId]),
          itemIds: z.flatMap((fe) => fe.published || fe.itemId == null ? [] : [fe.itemId])
        })
      });
      ge(!1), await J(), te(`${Z.assignedSegmentCount} segment${Z.assignedSegmentCount === 1 ? "" : "s"} received ${Z.assignedSlotCount} performer-slot assignment${Z.assignedSlotCount === 1 ? "" : "s"}.`);
    } catch (Z) {
      K(Z.message || "Unable to auto-assign performers.");
    } finally {
      de(!1);
    }
  }
  async function gt() {
    O(!0), S(""), !E && (B(!0), pe());
  }
  function it() {
    k.current = !0, O(!1), requestAnimationFrame(() => {
      var z;
      return (z = $.current) == null ? void 0 : z.focus({ preventScroll: !0 });
    });
  }
  async function Pe() {
    if (!E || p || E.createCount + E.linkCount === 0)
      return;
    const z = n("materialize", -1);
    if (!z) {
      S("Wait for the current save to finish before materializing derived segments.");
      return;
    }
    try {
      await nt();
    } finally {
      z();
    }
  }
  async function nt() {
    I(!0), S("");
    let z;
    try {
      const Z = `materialize-derived:${Q.id}:${E.fingerprint}`;
      z = await oe(`/videos/${Q.id}/derived-segments/materialize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(Z),
          fingerprint: E.fingerprint,
          maxDepth: 3
        })
      }), Qe(Z);
    } catch (Z) {
      Z.status === 409 && N(null), S(Z.message || "Unable to materialize derived segments."), I(!1);
      return;
    }
    N((Z) => Z && { ...Z, createCount: 0, linkCount: 0 });
    try {
      await J(), it(), N(null);
      const Z = z.createdCount + z.linkedCount;
      te(`${z.createdCount} derived segment${z.createdCount === 1 ? "" : "s"} created and ${z.linkedCount} existing segment${z.linkedCount === 1 ? "" : "s"} linked.`), Z === 0 && te("Every applicable derivation was already materialized.");
    } catch {
      S("Derived segments were materialized, but the editor could not refresh. Close this dialog and reload Segment Studio.");
    }
    I(!1);
  }
  async function xt(z, Z = null) {
    var Ee, Xe, we, qe;
    const fe = {
      tagId: z,
      ...Z ? { tagName: Z } : {},
      // The previous tag's sort name would misplace the destination lane until the reload.
      tagSortName: null
    };
    if (ye.length > 1) {
      const Ve = ye.filter((Ce) => Ce.tagId !== z);
      if (Ve.length === 0) {
        d();
        return;
      }
      const Je = ye.map((Ce) => ({
        id: Ce.id,
        itemId: Ce.itemId,
        nativeSegmentId: Ce.nativeSegmentId
      })), De = ye.map((Ce) => !c || Ce.nativeSegmentId != null ? `native:${Ce.nativeSegmentId}:${Ce.updatedAt}` : `item:${Ce.itemId}:${Ce.revision}`).sort().join(","), et = `bulk-tag:${Q.id}:${z}:${De}`, Ke = n("tag", (se == null ? void 0 : se.id) ?? Ve[0].id);
      if (!Ke) return;
      te(`Changing tag for ${Ve.length} selected segment${Ve.length === 1 ? "" : "s"}…`);
      const Be = Ct();
      x({
        type: "add",
        entry: { id: Be, op: "patch", targets: Ve.map(pt), values: fe }
      }), d();
      try {
        const Ce = c ? null : Xt();
        await oe(`/videos/${Q.id}/segments/tag`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(et),
            tagId: z,
            historyReceiptId: Ce,
            segments: ye.map((rt) => {
              const Re = !c || rt.nativeSegmentId != null;
              return {
                nativeSegmentId: Re ? rt.nativeSegmentId : null,
                itemId: Re ? null : rt.itemId,
                expectedUpdatedAt: Re ? rt.updatedAt : null,
                expectedRevision: Re ? null : rt.revision
              };
            })
          })
        }), Qe(et);
        const Ft = Lt(
          ye,
          c
        ), He = await J();
        x({ type: "confirm", key: Be, applied: He != null });
        const ht = Je.map((rt) => ut(He == null ? void 0 : He.segments, rt)).filter(Boolean);
        await ie(
          "segments.tag",
          `Changed tag for ${Ve.length} segment${Ve.length === 1 ? "" : "s"}`,
          Ft,
          Lt(ht, c),
          Ce
        );
        const qt = Je.map((rt) => ut(He == null ? void 0 : He.segments, rt)).filter(Boolean);
        ne(qt.map((rt) => rt.id)), D(((Ee = qt.find((rt) => rt.id === (se == null ? void 0 : se.id))) == null ? void 0 : Ee.id) ?? ((Xe = qt[0]) == null ? void 0 : Xe.id) ?? null), d(), te(`${Ve.length} selected segment${Ve.length === 1 ? "" : "s"} retagged.`);
      } catch (Ce) {
        x({ type: "discard", key: Be });
        const Ft = Je.map((ht) => ut(m.segments, ht)).filter(Boolean), He = ut(m.segments, {
          id: se == null ? void 0 : se.id,
          itemId: se == null ? void 0 : se.itemId,
          nativeSegmentId: se == null ? void 0 : se.nativeSegmentId
        }) || Ft[0] || null;
        ne(Ft.map((ht) => ht.id)), D((He == null ? void 0 : He.id) ?? null), xe.current = (He == null ? void 0 : He.id) ?? null, ke.current = [], Ce.status === 409 && await A(), te(Ce.message || "Unable to change the selected segment tags.");
      } finally {
        Ke();
      }
      return;
    }
    if (ye.length !== 1 || !se) return;
    const Se = ps(j, se);
    if (se.id === u || Se) {
      const Ve = Se ? { segmentId: se.id, tagId: Se.values.tagId, tagName: Se.meta.tagName } : null, Je = Sd(Ve, se, z, Z);
      if (Je && !dt(se, Je)) {
        d();
        return;
      }
      if (Se && (f((De) => {
        var et;
        return ((et = De.meta) == null ? void 0 : et.pendingChangeId) === Se.id;
      }), x({ type: "discard", key: Se.id })), Je) {
        const De = Da(
          { ...se, tagId: Je.tagId },
          q,
          h,
          X,
          Le
        );
        V(De.filters), R(De.hideDerivedSegments), te("Tag change queued…");
      } else Se && te("");
      d();
      return;
    }
    if (z === se.tagId) {
      d();
      return;
    }
    let he = ((we = U.data) == null ? void 0 : we.children) ?? null;
    if (he == null && U.loading && se.itemId != null) {
      d();
      try {
        const Ve = await oe(`/videos/${Q.id}/items/${se.itemId}/metadata`);
        he = ((qe = Ve == null ? void 0 : Ve.lineage) == null ? void 0 : qe.children) ?? null;
      } catch {
      }
    }
    if (se.itemId != null && (he == null ? void 0 : he.length) > 0) {
      const Ve = n("lineage-tag", se.id);
      if (!Ve) {
        te("Wait for the current save to finish, then choose the tag again.");
        return;
      }
      te("Checking lineage impact…");
      let Je = null;
      try {
        const De = await oe(`/items/${se.itemId}/tag-change/preview`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ expectedRevision: se.revision, tagId: z })
        }), et = De.deletedItemIds.length > 0 || De.removedEdgeIds.length > 0;
        if (et && !window.confirm(
          `Changing this tag removes ${De.removedEdgeIds.length} lineage edge${De.removedEdgeIds.length === 1 ? "" : "s"} and permanently deletes ${De.deletedItemIds.length} derived segment${De.deletedItemIds.length === 1 ? "" : "s"}. Continue?`
        )) {
          te("Tag change canceled.");
          return;
        }
        Je = Ct(), x({
          type: "add",
          entry: { id: Je, op: "patch", targets: [pt(se)], values: fe }
        }), d();
        const Ke = `tag-change:${se.itemId}:${se.revision}:${De.componentFingerprint}:${z}`;
        await oe(`/items/${se.itemId}/tag-change/execute`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye(Ke),
            expectedRevision: se.revision,
            componentFingerprint: De.componentFingerprint,
            tagId: z
          })
        }), Qe(Ke);
        const Be = await J();
        x({ type: "confirm", key: Je, applied: Be != null }), d(), te(et ? "Tag changed and lineage reconciled." : "Tag changed.");
      } catch (De) {
        Je && x({ type: "discard", key: Je }), ne([se.id]), D(se.id), xe.current = se.id, ke.current = [], De.status === 409 ? (te("Lineage changed — loading the latest segments…"), await A()) : te(De.message || "Unable to reconcile the lineage.");
      } finally {
        Ve();
      }
      return;
    }
    d();
    const Me = (b == null ? void 0 : b.id) === se.id ? b : se;
    await M(se, {
      startSec: Me.startSec,
      endSec: Me.endSec,
      tagId: z
    }, !0, null, !0, fe);
  }
  function dt(z, Z) {
    const fe = Ct(), Se = y(pt(z));
    x({
      type: "add",
      entry: {
        id: fe,
        op: "patch",
        targets: [Se],
        values: { tagId: Z.tagId, tagName: Z.tagName || "Tag segment", tagSortName: null },
        meta: { kind: "held-tag", tagName: Z.tagName }
      }
    });
    const he = j.find((Ee) => Ee.op === "insert" && Ee.segment.id === z.id);
    return w({
      kind: "held-tag",
      whenBusy: "enqueue",
      targets: [Se],
      dependsOn: (he == null ? void 0 : he.taskId) ?? null,
      meta: { pendingChangeId: fe },
      ready: (Ee, Xe) => {
        const we = gs(Ee.segments, Xe.targets[0]);
        return !we || xd(Ee, we.id);
      },
      run: (Ee) => bt(Ee, fe, Z)
    }) ? !0 : (x({ type: "discard", key: fe }), te("Wait for the history restore to finish."), !1);
  }
  async function bt(z, Z, fe) {
    const [Se] = z.resolveTargets();
    if (!Se) {
      x({ type: "discard", key: Z }), te(`The new segment was not retagged${fe.tagName ? ` to ${fe.tagName}` : ""}. Choose its tag again.`);
      return;
    }
    if (Se.tagId === fe.tagId) {
      x({ type: "discard", key: Z });
      return;
    }
    await P(Se, {
      startSec: Se.startSec,
      endSec: Se.endSec,
      tagId: fe.tagId
    }, {
      pendingChangeId: Z,
      restoreSelectionOnFailure: !1,
      onReload: z.onReload,
      onConflict: z.onConflict
    }) || te(`The new segment was not retagged${fe.tagName ? ` to ${fe.tagName}` : ""}. Choose its tag again.`);
  }
  async function Ze() {
    var he, Me, Ee, Xe;
    if (!l || !se || ae != null) return;
    const z = [...ye].sort((we, qe) => Number(we.nativeSegmentId ?? we.id) - Number(qe.nativeSegmentId ?? qe.id)), Z = new Set(z.map((we) => we.id)), fe = z.map((we) => `${we.nativeSegmentId ?? we.id}:${we.updatedAt}`).join("|"), Se = n("bin", se.id);
    if (Se) {
      te(`Moving ${z.length} segment${z.length === 1 ? "" : "s"} to recycling bin…`);
      try {
        const we = `bulk-move:${Q.id}:${fe}`, qe = Ye(we), Ve = c ? null : Xt(), Je = (Be = !1) => oe(`/videos/${Q.id}/segments/move-to-bin`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: qe,
            segments: z.map((Ce) => ({
              segmentId: Ce.nativeSegmentId ?? Ce.id,
              expectedUpdatedAt: Ce.updatedAt
            })),
            discardMissingImage: Be,
            ...c ? { reviewState: "rejected" } : {},
            historyReceiptId: Ve
          })
        });
        let De;
        try {
          De = await Je(
            qo(we)
          );
        } catch (Be) {
          if (((he = Be.payload) == null ? void 0 : he.code) !== "missing-image" || !window.confirm(`${Be.message}

Continue and discard the missing image reference?`)) throw Be;
          Wo(we), De = await Je(!0);
        }
        Qe(we), gr();
        const et = new Map((De.items || []).map((Be) => [
          Number(Be.segmentId),
          Be
        ]));
        await ie(
          "segments.moveToBin",
          `Moved ${z.length} segment${z.length === 1 ? "" : "s"} to recycling bin`,
          Lt(z, !1),
          Lt(z.map((Be) => {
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
          Ve
        );
        const Ke = Ur(
          le,
          Kr(o, se.id),
          { removedIds: [...Z] }
        );
        _((Be) => ({
          ...Be,
          segments: (Be.segments || []).filter((Ce) => !Z.has(Ce.id))
        }), Q.id), ne(Ke ? [Ke.id] : []), D((Ke == null ? void 0 : Ke.id) ?? jn), xe.current = (Ke == null ? void 0 : Ke.id) ?? null, ke.current = [], Ke && (v(Ut(o, Ke.id)), ce(Ke.id)), requestAnimationFrame(() => {
          var Be;
          return (Be = g.current) == null ? void 0 : Be.focus({ preventScroll: !0 });
        }), te(`Moved ${z.length} segment${z.length === 1 ? "" : "s"} to recycling bin.`);
      } catch (we) {
        const qe = ((Me = we.payload) == null ? void 0 : Me.code) || ((Xe = (Ee = we.payload) == null ? void 0 : Ee.result) == null ? void 0 : Xe.code);
        we.status === 409 && qe === "CANONICAL_SEGMENT_CHANGED" ? await A() : te(we.message || "Unable to move the selected segments to the recycling bin.");
      } finally {
        Se();
      }
    }
  }
  async function at() {
    if (!(c || s.current || ae != null)) {
      s.current = !0, te("Checking the recycling bin…");
      try {
        const z = await oe("/bin"), Z = await ns(z, () => te("Emptying the recycling bin…"));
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
  return { toggleIncorrectExample: Fe, removeIncorrectExample: Te, captureTrainingExport: Oe, deleteRejectedSegments: Ue, autoAssignPerformers: mt, previewDerivedSegments: gt, closeMaterializeDialog: it, materializeDerivedSegments: Pe, saveTag: xt, moveToBin: Ze, emptyRecyclingBin: at };
}
function pm(e) {
  const { acceptHistory: t, acquireSaveLock: n, enqueueSave: o, getSaveQueueSnapshot: i, commonActionsRef: a, compatibilityMode: s, currentTime: l, detail: d, editorLayout: c, focusRowRef: u, history: m, historyRef: b, historySaving: h, horizontalLayoutSize: g, mediaStackHeight: f, mediaStackRef: x, onDetailChange: w, onReload: y, railToggleRef: L, recordHistoryAction: X, savingSegmentId: Y, setCollapsedSegmentGroups: U, setEditorLayout: $, setHistorySaving: E, setIncorrectExamples: k, setSaveMessage: p, shotBoundaries: M, timelineDuration: P, video: j, workspaceRef: A } = e;
  async function _(F, R, C) {
    var N, I, ue, Ie;
    const S = F.type === "segment" ? [F] : F.segments || [], B = (R == null ? void 0 : R.type) === "segment" ? [R] : (R == null ? void 0 : R.segments) || [];
    let O = C;
    for (const [te, v] of S.entries()) {
      const D = B[te], ne = ((N = v.identity) == null ? void 0 : N.nativeSegmentId) != null || ((I = v.identity) == null ? void 0 : I.published) === !0, le = ((ue = D == null ? void 0 : D.identity) == null ? void 0 : ue.recycleBinItemId) ?? ((Ie = D == null ? void 0 : D.identity) == null ? void 0 : Ie.itemId);
      let Q = ut(O.segments, D == null ? void 0 : D.identity) || ut(O.segments, v.identity);
      if (!Q && ne && le != null && D.identity.revision != null) {
        const $e = `history-restore:${j.id}:${le}:${D.identity.revision}`;
        await oe(`/bin/${le}/restore`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye($e),
            expectedRevision: D.identity.revision
          })
        }), Qe($e), O = await y(), Q = O.segments.find((Oe) => Oe.tagId === v.values.tagId && Oe.startSec === v.values.startSec && Oe.endSec === v.values.endSec);
      }
      if (!Q)
        throw new Error("A segment in this history state no longer exists.");
      if ((Q.nativeSegmentId != null || Q.published === !0) !== ne) {
        if (ne) {
          const $e = Q.recycleBinItemId ?? Q.itemId ?? le;
          if ($e == null)
            throw new Error("This recycled segment can no longer be restored.");
          const Oe = `history-restore:${j.id}:${$e}:${Q.revision}:${v.values.reviewState ?? "native"}`;
          await oe(`/bin/${$e}/restore`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye(Oe),
              expectedRevision: Q.revision
            })
          }), Qe(Oe);
        } else {
          const $e = `history-bin:${j.id}:${Q.nativeSegmentId}:${Q.updatedAt}:${v.values.reviewState}`;
          await oe(`/videos/${j.id}/segments/${Q.nativeSegmentId}/move-to-bin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              operationId: Ye($e),
              expectedUpdatedAt: Q.updatedAt,
              reviewState: v.values.reviewState
            })
          }), Qe($e);
        }
        if (O = await y(), !ne)
          continue;
        if (Q = ut(O.segments, v.identity) || O.segments.find(($e) => $e.tagId === v.values.tagId && $e.startSec === v.values.startSec && $e.endSec === v.values.endSec), !Q)
          throw new Error("The restored segment could not be found.");
      }
      const Te = v.values;
      if (Q.nativeSegmentId == null && Q.itemId != null) {
        const $e = `history-draft-update:${j.id}:${Q.itemId}:${Q.revision}:${Te.tagId}:${Te.startSec}:${Te.endSec ?? "open"}:${Te.reviewState}`;
        await oe(`/videos/${j.id}/drafts/${Q.itemId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Ye($e),
            expectedRevision: Q.revision,
            ...Te
          })
        }), Qe($e);
      } else
        await oe(`/videos/${j.id}/segments/${Q.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...Te, expectedUpdatedAt: Q.updatedAt })
        });
      O = await y();
    }
    return O;
  }
  async function J(F, R) {
    var C;
    for (const S of F.targets || []) {
      const B = ut(R.segments, S.identity);
      if (!B)
        throw new Error("A segment in this performer-assignment history no longer exists.");
      const O = (C = R.performerSlotRevisions) == null ? void 0 : C[B.id];
      await oe(B.published ? `/videos/${j.id}/segments/${B.nativeSegmentId}/slots` : `/videos/${j.id}/drafts/${B.itemId}/slots`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          revision: O,
          assignments: S.assignments
        })
      }), R = await y();
    }
    return R;
  }
  async function q(F, R, C) {
    if (!s)
      throw new Error("AI feedback history is only available in Full mode.");
    let S = R, B = await oe(`/videos/${j.id}/incorrect-examples`);
    const O = (N) => B.find((I) => {
      var ue;
      return I.id === N.exampleId || ((ue = N.collectedIdentity) == null ? void 0 : ue.itemId) != null && I.itemId === N.collectedIdentity.itemId;
    });
    for (const [N, I] of (F.entries || []).entries()) {
      const ue = `history-feedback:${j.id}:${C.action.sequence}:${C.direction}:${N}`, Ie = O(I);
      if (F.collected && Ie) {
        Qe(ue);
        continue;
      }
      let te;
      if (F.collected) {
        const v = ut(
          S.segments,
          I.collectedIdentity
        ) || ut(
          S.segments,
          I.originalIdentity
        );
        if (!v)
          throw new Error("A segment in this AI feedback history no longer exists.");
        const D = v.nativeSegmentId != null;
        te = await oe(`/videos/${j.id}/incorrect-examples/collect`, {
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
        te = await oe(
          `/videos/${j.id}/incorrect-examples/${Ie.id}/remove`,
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
      Qe(ue), S = gn(
        S,
        te.editorDelta
      ), B = await oe(
        `/videos/${j.id}/incorrect-examples`
      );
    }
    return k(B), S;
  }
  async function ie(F, R, C = []) {
    const S = F.state;
    if (!s && ((S == null ? void 0 : S.type) === "segment" || (S == null ? void 0 : S.type) === "segments")) {
      const O = `basic-history:${j.id}:${b.current.revision}:${F.action.sequence}:${F.direction}`, N = await oe(`/videos/${j.id}/history/native-state`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(O),
          expectedHistoryRevision: b.current.revision,
          actionSequence: F.action.sequence,
          direction: F.direction
        })
      });
      return t(N.history), C.push(O), y();
    }
    const B = F.direction === "backward" ? F.action.afterState : F.action.beforeState;
    if ((S == null ? void 0 : S.type) === "composite") {
      let O = R;
      const N = (B == null ? void 0 : B.type) === "composite" ? B.states || [] : [];
      for (const [I, ue] of (S.states || []).entries()) {
        const Ie = N[I];
        O = await ie({
          ...F,
          state: ue,
          action: {
            ...F.action,
            beforeState: F.direction === "backward" ? ue : Ie,
            afterState: F.direction === "backward" ? Ie : ue
          }
        }, O, C);
      }
      return O;
    }
    if ((S == null ? void 0 : S.type) === "segment" || (S == null ? void 0 : S.type) === "segments")
      return _(
        S,
        B,
        R
      );
    if ((S == null ? void 0 : S.type) === "performerSlots")
      return J(S, R);
    if ((S == null ? void 0 : S.type) === "incorrectExamples")
      return q(S, R, F);
    if ((S == null ? void 0 : S.type) === "shots") {
      const O = xo(R.shotBoundaries || []), N = await oe(`/videos/${j.id}/shot-boundaries/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(`history-shots:${j.id}:${O}:${S.fingerprint}`),
          expectedFingerprint: O,
          boundaries: S.boundaries
        })
      });
      return { ...R, shotBoundaries: N };
    }
    throw new Error("This history action cannot be restored.");
  }
  async function pe(F) {
    if (h || F === m.cursorSequence) return;
    if (Y != null) {
      p("Finish the pending saves before restoring history.");
      return;
    }
    if (Zi(m, F).length === 0) return;
    const C = o({
      kind: "history",
      lockId: -1,
      exclusive: !0,
      run: (S) => H(S.detail, F)
    });
    if (!C) {
      p("Finish the pending saves before restoring history.");
      return;
    }
    await C.done;
  }
  async function H(F, R) {
    var S;
    const C = Zi(b.current, R);
    if (C.length !== 0) {
      E(!0), p(`Restoring ${C.length} history ${C.length === 1 ? "action" : "actions"}…`);
      try {
        let B = F;
        const O = [];
        for (const I of C)
          B = await ie(
            I,
            B,
            O
          );
        const N = s ? await oe(`/videos/${j.id}/history/cursor`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            operationId: Xt(),
            expectedRevision: b.current.revision,
            targetSequence: R
          })
        }) : b.current;
        O.forEach(Qe), t(N), await y(), p("History restored.");
      } catch (B) {
        B.status === 409 && ((S = B.payload) != null && S.current) && t(B.payload.current), await y(), p(B.message || "Unable to restore editor history.");
      } finally {
        E(!1);
      }
    }
  }
  function ce(F) {
    $((R) => ({ ...R, timelineRatio: zo(F, f) }));
  }
  function ae(F) {
    var S, B;
    const R = (S = x.current) == null ? void 0 : S.getBoundingClientRect();
    if (!R) return;
    const C = ((B = a.current) == null ? void 0 : B.offsetHeight) || 0;
    ce(Kl(
      F.clientY,
      R.top + C,
      Math.max(0, R.height - C)
    ));
  }
  function Le(F) {
    F.currentTarget.setPointerCapture(F.pointerId), ae(F);
  }
  function be(F) {
    F.currentTarget.hasPointerCapture(F.pointerId) && ae(F);
  }
  function se(F) {
    const R = F.shiftKey ? 0.1 : 0.05;
    let C = null;
    F.key === "ArrowUp" && (C = c.timelineRatio + R), F.key === "ArrowDown" && (C = c.timelineRatio - R);
    const S = Uo(f);
    F.key === "Home" && (C = S.minimum), F.key === "End" && (C = S.maximum), C != null && (F.preventDefault(), F.stopPropagation(), ce(C));
  }
  function ee(F) {
    const R = F === "detailWidth" ? g.focusRow : g.workspace, C = g.workspace > 0 ? Co(g.workspace, 600) : 560, S = Sn(c.markerRailWidth, C), B = F === "detailWidth" ? 344 + (c.markerRailOpen ? S + 24 : 0) : 600;
    return R > 0 ? Co(R, B) : 560;
  }
  function ye(F, R) {
    $((C) => ({ ...C, [F]: Sn(R, ee(F)) }));
  }
  function xe(F, R) {
    var S, B;
    const C = R === "detailWidth" ? (S = u.current) == null ? void 0 : S.getBoundingClientRect() : (B = A.current) == null ? void 0 : B.getBoundingClientRect();
    C && ye(R, R === "detailWidth" ? F.clientX - C.left : C.right - F.clientX);
  }
  function ke(F, R) {
    const C = ee(F), S = Sn(c[F], C);
    return {
      role: "separator",
      tabIndex: 0,
      "aria-label": R,
      "aria-orientation": "vertical",
      "aria-valuemin": 240,
      "aria-valuemax": Math.round(C),
      "aria-valuenow": Math.round(S),
      "aria-valuetext": `${Math.round(S)} pixels wide`,
      title: "Drag or use Left/Right to resize · Shift for larger steps · double-click to reset",
      onPointerDown: (B) => {
        B.currentTarget.setPointerCapture(B.pointerId), xe(B, F);
      },
      onPointerMove: (B) => {
        B.currentTarget.hasPointerCapture(B.pointerId) && xe(B, F);
      },
      onKeyDown: (B) => {
        const O = B.shiftKey ? 40 : 16;
        let N = null;
        B.key === "ArrowLeft" && (N = F === "detailWidth" ? -O : O), B.key === "ArrowRight" && (N = F === "detailWidth" ? O : -O);
        let I = N == null ? null : S + N;
        B.key === "Home" && (I = 240), B.key === "End" && (I = C), I != null && (B.preventDefault(), B.stopPropagation(), ye(F, I));
      },
      onDoubleClick: () => ye(F, Et[F]),
      className: "hidden items-center justify-center rounded-sm hover:bg-muted/40 focus:outline-none focus:ring-2 focus:ring-accent lg:flex",
      style: { touchAction: "none", cursor: "col-resize" }
    };
  }
  function K() {
    $((F) => ({ ...F, markerRailOpen: !F.markerRailOpen })), requestAnimationFrame(() => {
      var F;
      return (F = L.current) == null ? void 0 : F.focus({ preventScroll: !0 });
    });
  }
  function ge(F) {
    U((R) => R.includes(F) ? R.filter((C) => C !== F) : pn([...R, F]));
  }
  function de(F, R = !0, C = l) {
    const S = i().running != null, B = o({
      kind: "shots",
      lockId: -1,
      whenBusy: "enqueue",
      run: (O) => V(O.detail, F, R, C)
    });
    return B ? (S && p(F === "split" ? "Shot boundary queued…" : "Shot merge queued…"), B.done.then((O) => O.value ?? null)) : (p("Wait for the history restore to finish."), Promise.resolve(null));
  }
  async function V(F, R, C, S) {
    var ue;
    const B = (F == null ? void 0 : F.shotBoundaries) || [], O = Number((ue = j.videoFile) == null ? void 0 : ue.duration) || P, N = xo(B), I = `shot-${R}:${j.id}:${S.toFixed(3)}:${O.toFixed(3)}:${N}`;
    p(R === "split" ? "Adding shot boundary…" : "Merging shots…");
    try {
      const Ie = await oe(`/videos/${j.id}/shot-boundaries/${R}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: Ye(I), timeSec: S })
      });
      return Qe(I), w((te) => ({ ...te, shotBoundaries: Ie }), j.id), C && await X(
        "shots.update",
        R === "split" ? "Added shot boundary" : "Merged shots",
        {
          type: "shots",
          boundaries: B,
          fingerprint: N
        },
        {
          type: "shots",
          boundaries: Ie,
          fingerprint: xo(Ie)
        }
      ), p(R === "split" ? "Shot boundary added." : "Shots merged."), Ie;
    } catch (Ie) {
      return p(Ie.message || "Unable to edit shot boundaries."), null;
    }
  }
  return { applySegmentHistoryState: _, applyPerformerSlotHistoryState: J, applyHistoryState: ie, restoreHistoryTarget: pe, updateTimelineRatio: ce, updateTimelineRatioFromPointer: ae, handleSeparatorPointerDown: Le, handleSeparatorPointerMove: be, handleSeparatorKeyDown: se, panelWidthMaximum: ee, updatePanelWidth: ye, handlePanelSeparatorPointer: xe, panelSeparatorProps: ke, toggleSegmentRail: K, toggleSegmentGroup: ge, mutateShotBoundary: de };
}
function ym(e) {
  const { allSwimlanes: t, applyShortcutTiming: n, centerTimelineRef: o, compatibilityMode: i, createSegment: a, currentTime: s, deleteRejectedSegments: l, displayedSelectedSegment: d, duplicateSegment: c, editorLayout: u, editorRef: m, emptyRecyclingBin: b, lineage: h, mediaDuration: g, mergeSelectedSwimlane: f, moveToBin: x, mutateShotBoundary: w, openPublishApprovedDialog: y, playOnSelectRef: L, playbackControlsRef: X, playbackShortcutConfig: Y, saveSelectedReviewState: U, seekRef: $, segmentGroupKeys: E, selectSegment: k, selectedSegment: p, selectedSegmentGroupForSegment: M, selectedSegmentGroupKey: P, selectedSegments: j, setCollapsedSegmentGroups: A, setIncorrectExamplesOpen: _, setQuickSearchOpen: J, setSaveMessage: q, setSelectedSegmentGroupKey: ie, setTagEditing: pe, setTimelineZoom: H, shotBoundaries: ce, slotButtonRef: ae, splitSegment: Le, swimlanes: be, timelineDuration: se, toggleIncorrectExample: ee, toggleSegmentGroup: ye, updateTimelineRatio: xe, videoFrameRate: ke, visibleSegments: K } = e;
  function ge(R) {
    return R.id === (p == null ? void 0 : p.id) ? null : "keyboard";
  }
  function de(R) {
    var C, S, B;
    (C = L == null ? void 0 : L.current) == null || C.release(), (S = X.current) == null || S.pause(), (B = X.current) == null || B.seekBy(Nd(R, ke));
  }
  function V(R, C) {
    var O;
    if (j.length > 1 && dd(R.id))
      return;
    let S = null;
    R.id === "video.playPause" && (S = () => {
      var N;
      return (N = X.current) == null ? void 0 : N.toggle();
    }), R.id === "video.seekSmallBackward" && (S = () => {
      var N;
      return (N = X.current) == null ? void 0 : N.seekBy(-Y.smallSeekTime);
    }), R.id === "video.seekSmallForward" && (S = () => {
      var N;
      return (N = X.current) == null ? void 0 : N.seekBy(Y.smallSeekTime);
    }), R.id === "video.seekMediumBackward" && (S = () => {
      var N;
      return (N = X.current) == null ? void 0 : N.seekBy(-Y.mediumSeekTime);
    }), R.id === "video.seekMediumForward" && (S = () => {
      var N;
      return (N = X.current) == null ? void 0 : N.seekBy(Y.mediumSeekTime);
    }), R.id === "video.seekLongBackward" && (S = () => {
      var N;
      return (N = X.current) == null ? void 0 : N.seekBy(-Y.longSeekTime);
    }), R.id === "video.seekLongForward" && (S = () => {
      var N;
      return (N = X.current) == null ? void 0 : N.seekBy(Y.longSeekTime);
    }), R.id === "video.playSelected" && p && (S = () => {
      var N;
      (N = $.current) == null || N.call($, p.startSec, !0), requestAnimationFrame(() => {
        var I;
        return (I = m.current) == null ? void 0 : I.focus({ preventScroll: !0 });
      });
    }), (R.id === "video.playPreviousSegment" || R.id === "video.playNextSegment") && (S = () => {
      var I;
      const N = Do(
        be,
        p == null ? void 0 : p.id,
        R.id === "video.playPreviousSegment" ? "left" : "right"
      );
      !N || N.id === (p == null ? void 0 : p.id) || (k(N, { focusEditor: !0, seekToSegment: !1 }), (I = $.current) == null || I.call($, N.startSec, !0));
    }), R.id.startsWith("video.seekPercent") && (S = () => {
      var I;
      const N = Number(R.id.slice(17)) / 10;
      (I = $.current) == null || I.call($, id(g ?? se, N), !1);
    }), R.id === "video.jumpToSegmentStart" && p && (S = () => {
      var N;
      return (N = $.current) == null ? void 0 : N.call($, p.startSec, !1);
    }), R.id === "video.jumpToSegmentEnd" && p && (S = () => {
      var N;
      return (N = $.current) == null ? void 0 : N.call($, p.endSec ?? p.startSec, !1);
    }), R.id === "video.jumpToVideoStart" && (S = () => {
      var N;
      return (N = $.current) == null ? void 0 : N.call($, 0, !1);
    }), R.id === "video.jumpToVideoEnd" && (S = () => {
      var N;
      return (N = $.current) == null ? void 0 : N.call($, se, !1);
    }), R.id.startsWith("video.frame") && (S = () => {
      const N = R.id.includes("Small") ? "small" : R.id.includes("Medium") ? "medium" : "long", I = Y[`${N}FrameStep`] * (R.id.endsWith("Backward") ? -1 : 1);
      de(I);
    }), R.id.startsWith("navigation.swimlane") && (S = () => {
      const N = R.id.slice(19).toLowerCase(), I = Do(be, p == null ? void 0 : p.id, N, s);
      I && k(I, { focusEditor: !0, seekToSegment: !1, playTrigger: ge(I) });
    }), (R.id === "navigation.extendSwimlaneLeft" || R.id === "navigation.extendSwimlaneRight") && (S = () => {
      const N = Uc(
        t,
        p == null ? void 0 : p.id,
        R.id.endsWith("Left") ? "left" : "right"
      );
      N && k(N.segment, {
        focusEditor: !0,
        seekToSegment: !1,
        rangeSegmentIds: N.segmentIds
      });
    }), (R.id === "navigation.segmentGroupUp" || R.id === "navigation.segmentGroupDown") && (S = () => {
      const N = zc(
        E,
        P ?? M,
        R.id.endsWith("Up") ? -1 : 1
      );
      N && ie(N);
    }), (R.id === "navigation.previousAtPlayhead" || R.id === "navigation.nextAtPlayhead") && (S = () => {
      const N = Ul(K, s, R.id === "navigation.previousAtPlayhead" ? -1 : 1, p == null ? void 0 : p.id);
      N && k(N, { focusEditor: !0, seekToSegment: !1 });
    }), R.id === "navigation.nearestInCurrentSwimlane" && (S = () => {
      const N = Ml(
        be,
        p == null ? void 0 : p.id,
        s
      );
      N && k(N, { focusEditor: !0, seekToSegment: !1 });
    }), R.id.includes("Unreviewed") && (S = () => {
      const N = qr(
        be,
        p == null ? void 0 : p.id,
        R.id.startsWith("navigation.previous") ? -1 : 1,
        R.id.endsWith("Global")
      );
      N && k(N, { focusEditor: !C.preserveFocus, seekToSegment: !1, playTrigger: ge(N) });
    }), (R.id === "navigation.nextTouchingPlayhead" || R.id === "navigation.previousTouchingPlayhead") && (S = () => {
      const N = Al(be, s, R.id === "navigation.previousTouchingPlayhead" ? -1 : 1, p == null ? void 0 : p.id);
      N && k(N, { focusEditor: !0, seekToSegment: !1 });
    }), R.id === "navigation.quickSearch" && (S = () => J(!0)), (R.id === "navigation.previousShot" || R.id === "navigation.nextShot") && (S = () => {
      var I;
      const N = wd(ce, s, R.id === "navigation.previousShot" ? -1 : 1);
      N && ((I = $.current) == null || I.call($, N.startSec, !1));
    }), R.id === "shot.split" && (S = () => w("split")), R.id === "shot.merge" && (S = () => w("merge")), R.id === "marker.create" && (S = () => a()), R.id === "marker.duplicate" && (S = () => c(!1)), R.id === "marker.duplicateAtPlayhead" && (S = () => c(!0)), R.id === "marker.split" && (S = () => Le()), R.id === "marker.editTag" && (S = () => {
      if (j.length > 1 && j.some((N) => N.isDerived)) {
        q("Derived segments cannot be retagged because their tags are set by derivation rules.");
        return;
      }
      if (h.data ? h.data.tagReadOnly : p != null && p.isDerived) {
        q("This tag is read-only because it is set by a derivation rule.");
        return;
      }
      pe(!0);
    });
    const B = (d == null ? void 0 : d.id) === (p == null ? void 0 : p.id) ? d : p;
    R.id === "marker.setStart" && p && (S = () => n(s, B.endSec)), R.id === "marker.setEnd" && p && (S = () => n(B.startSec, s)), R.id === "marker.copyTiming" && p && (S = () => {
      q($u(p) ? "Segment timing copied." : "Unable to copy segment timing.");
    }), R.id === "marker.pasteTiming" && p && (S = () => {
      const N = Cu();
      if (!N) {
        q("No copied segment timing is available.");
        return;
      }
      n(N.startSec, N.endSec);
    }), R.id === "marker.mergeSelection" && (S = () => f()), R.id === "marker.moveToBin" && (S = () => x()), R.id === "marker.toggleIncorrectExample" && p && (S = () => ee()), R.id === "marker.openIncorrectExamples" && (S = () => _(!0)), R.id === "markerGroup.toggleCollapse" && P && (S = () => ye(P)), R.id === "markerGroup.toggleAll" && (S = () => A((N) => Kc(N, E))), R.id === "marker.assignSlots" && (S = () => {
      var N;
      return (N = ae.current) == null ? void 0 : N.click();
    }), R.id === "navigation.zoomIn" && (S = () => H((N) => Wr(N + 0.5))), R.id === "navigation.zoomOut" && (S = () => H((N) => Wr(N - 0.5))), R.id === "navigation.resetZoom" && (S = () => H(1)), R.id === "navigation.centerPlayhead" && (S = () => {
      var N;
      return (N = o.current) == null ? void 0 : N.call(o);
    }), R.id === "layout.growSwimlanes" && (S = () => xe(u.timelineRatio + 0.05)), R.id === "layout.shrinkSwimlanes" && (S = () => xe(u.timelineRatio - 0.05)), R.id === "marker.confirm" && p && (S = () => U("approved")), R.id === "system.publishApproved" && (S = () => y(C.target)), R.id === "marker.reject" && p && (S = () => U("rejected")), R.id === "system.emptyBin" && (S = () => b()), R.id === "system.deleteRejected" && (S = () => l()), S && (R.id.startsWith("video.") && ((O = L == null ? void 0 : L.current) == null || O.release()), S());
  }
  function F(R, C) {
    const S = vr.find((B) => B.id === R);
    S && Bn(S, i) && V(S, C);
  }
  return {
    executeShortcutById: F,
    stepVideoFrame: (R) => de(R < 0 ? -1 : 1)
  };
}
const bm = 3e4;
function hm(e) {
  return e === !0;
}
function vm() {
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
function Sm({
  fetchRuns: e,
  onCompletedRun: t,
  windowTarget: n,
  documentTarget: o,
  intervalMs: i = bm
}) {
  const a = vm();
  let s = null, l = !1, d = null;
  const c = () => o.visibilityState !== "hidden";
  async function u() {
    if (!(l || !a.isActive())) {
      l = !0;
      try {
        const g = await e(a.signal);
        if (!a.isActive()) return;
        const f = (Array.isArray(g) ? g : []).filter((w) => (w == null ? void 0 : w.status) === "completed" && w.id != null).map((w) => String(w.id));
        if (s === null) {
          s = new Set(f);
          return;
        }
        const x = f.filter((w) => !s.has(w));
        if (x.length === 0) return;
        x.forEach((w) => s.add(w)), await t();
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
  function b() {
    u();
  }
  function h() {
    c() ? (u(), m()) : (clearTimeout(d), d = null);
  }
  return u(), m(), n.addEventListener("focus", b), o.addEventListener("visibilitychange", h), function() {
    a.dispose(), clearTimeout(d), d = null, n.removeEventListener("focus", b), o.removeEventListener("visibilitychange", h);
  };
}
function xm(e, t, n, o = !1, i = () => () => {
}) {
  const [a, s] = G({
    busy: !1,
    reviewState: null,
    error: ""
  }), l = me(n);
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
      await oe(`/videos/${e}/native-segments/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: Mo(), reviewState: c })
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
    if (hm(o))
      return Sm({
        fetchRuns: (c) => oe(`/videos/${e}/analysis-runs`, { signal: c }),
        onCompletedRun: () => l.current(),
        windowTarget: window,
        documentTarget: document
      });
  }, [e, o]), {
    importNativeSegments: d,
    nativeImportState: a
  };
}
const dr = Object.freeze([]);
function km(e, t) {
  var o;
  const n = e != null && e.isConnected && e.disabled !== !0 && e.tagName !== "BODY" && typeof e.focus == "function" ? e : t;
  (o = n == null ? void 0 : n.focus) == null || o.call(n, { preventScroll: !0 });
}
function wm({ detail: e, onDetailChange: t, onConflict: n, onReload: o, onAnalysisCompleted: i, onSlotsChanged: a, splitLayout: s, initialSegmentId: l, compatibilityMode: d = !1, profile: c, onNavigate: u }) {
  var Ii, Ci, $i, Ti, Ri;
  const m = me(null), b = me(/* @__PURE__ */ new Map()), [h, g] = G(0), f = me(null);
  f.current = { onReloadProjection: o, onConflictProjection: n };
  const [{ onReload: x, onConflict: w }] = G(() => {
    const T = () => {
      b.current.clear(), g((re) => re + 1);
    };
    return {
      onReload: (...re) => (T(), f.current.onReloadProjection(...re)),
      onConflict: (...re) => (T(), f.current.onConflictProjection(...re))
    };
  }), [y, L] = G(null), [X, Y] = G([]), U = me(null), $ = me(null), E = me([]), k = me(null), [p, M] = G(() => jt({})), [P, j] = G(!1), [A, _] = G(ad), [J, q] = G(0), ie = me(null), [pe] = G(() => uu({
    getContext: () => ie.current,
    drainAfterSettle: !1
  })), H = oc(pe.subscribe, pe.getSnapshot), ce = fs(H), ae = (T, re) => pe.acquire({ kind: T, lockId: re }), Le = (T) => pe.enqueue(T), be = (T) => pe.stableIdentity(T), se = me(!1);
  ve(() => (se.current = !0, () => {
    se.current = !1, queueMicrotask(() => {
      se.current || pe.dispose();
    });
  }), []);
  const ee = (T) => pe.cancel(T), ye = (T, re) => pe.retarget(T, re), xe = pe.getSnapshot, [ke, K] = rc(hu, []), [ge, de] = G(""), [V, F] = G(""), [R, C] = G(""), [S, B] = G(1), [O, N] = G(ku), [I, ue] = G(0), [Ie, te] = G({ workspace: 0, focusRow: 0, focusRowHeight: 0 }), [v, D] = G(rn), ne = me(rn), [le, Q] = G(!1), [Fe, Te] = G(!1), [$e, Oe] = G(!1), Ue = me(!1);
  Ue.current = $e;
  const [mt, _e] = G(null), [gt, it] = G(!1), [Pe, nt] = G(null), [xt, dt] = G(null), bt = me(null), [Ze, at] = G(!1), [z, Z] = G(""), fe = me(null), Se = me(null), he = me(!1), [Me, Ee] = G(wu), [Xe, we] = G(null), [qe, Ve] = G(!1), [Je, De] = G(!1), [et, Ke] = G(!1), [Be, Ce] = G(!1), [Ft, He] = G(!1), [ht, qt] = G(""), {
    importNativeSegments: rt,
    nativeImportState: Re
  } = xm(
    e.video.id,
    x,
    i,
    d,
    (T, re) => pe.acquire({ kind: T, lockId: re })
  ), [Ae, tt] = G(!1), [Tt, ft] = G(null), [Wt, vt] = G(d), [an, Dt] = G(0), [sn, kr] = G(!1), [Vt, zn] = G(""), [io, wr] = G(null), In = me(null), Nr = me(null), Hn = me(!1), [yn, Cn] = G([]), [Ir, qn] = G(!1), [Wn, Cr] = G(null), Vn = Su(), Gt = me(null), $n = me(null), [$r, ao] = G(ou), _t = me(null);
  _t.current == null && (_t.current = ru({
    seek: (T, re) => {
      var je;
      return (je = Gt.current) == null ? void 0 : je.call(Gt, T, re);
    },
    play: () => {
      var T;
      return (T = $n.current) == null ? void 0 : T.play();
    },
    pause: () => {
      var T;
      return (T = $n.current) == null ? void 0 : T.pause();
    }
  }));
  function so(T) {
    var re;
    q(T), (re = _t.current) == null || re.timeUpdate(T);
  }
  function lo(T) {
    var re, je;
    (re = _t.current) == null || re.release(), (je = Gt.current) == null || je.call(Gt, T, !1);
  }
  const Tn = me(null), co = me(l), Jt = me(null), Jn = me(null), ln = me(null), Yn = me(null), Qn = me(null), Nt = me(null), Xn = me(null), Zn = me(null), er = me(null), Tr = me(null), tr = me(null), st = me(null), Rr = me(-1e12), uo = me(null), nr = me(null), [Rn, en] = G({ scrollTop: 0, height: 512 });
  ve(() => {
    if (!Ae || sn || !Vt) return;
    const T = requestAnimationFrame(() => {
      var re;
      return (re = Nr.current) == null ? void 0 : re.focus({ preventScroll: !0 });
    });
    return () => cancelAnimationFrame(T);
  }, [Ae, sn, Vt]), ve(() => {
    if (!Hn.current || Ae || Wt) return;
    const T = requestAnimationFrame(() => {
      var re;
      (re = In.current) == null || re.focus({ preventScroll: !0 }), Hn.current = !1;
    });
    return () => cancelAnimationFrame(T);
  }, [Ae, Wt]);
  const lt = e.video, St = e.segments || dr, Er = We(() => JSON.stringify({
    segments: St.map((T) => [
      T.id,
      T.itemId,
      T.nativeSegmentId,
      T.tagId,
      T.startSec,
      T.endSec,
      T.reviewState,
      T.published,
      T.sourceKey,
      T.sourceRunId,
      T.confidence,
      T.revision,
      T.updatedAt
    ]),
    performerSlots: (e.performerSlots || dr).map((T) => [
      T.segmentId,
      T.slotDefinitionId,
      T.performerId,
      T.sortOrder
    ])
  }), [St, e.performerSlots]);
  ve(() => {
    if (!d) {
      ft(null), vt(!1);
      return;
    }
    if (ce != null) {
      vt(!0);
      return;
    }
    let T = !0;
    vt(!0);
    const re = setTimeout(() => {
      oe(`/videos/${lt.id}/derived-segments/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ maxDepth: 3 })
      }).then((je) => {
        T && (ft(je), zn(""));
      }).catch((je) => {
        T && (ft(null), zn(je.message || "Unable to preview derived segments."));
      }).finally(() => {
        T && vt(!1);
      });
    }, 150);
    return () => {
      T = !1, clearTimeout(re);
    };
  }, [d, lt.id, Er, an, ce]);
  const rr = () => Dt((T) => T + 1), Bt = e.segmentGroups || dr, Rt = e.performerSlots || dr, or = d && e.performerSlotsAvailable !== !1, tn = We(
    () => (e.performerCandidates || []).filter((T) => T.isVideoPerformer),
    [e.performerCandidates]
  ), bn = e.shotBoundaries || dr, ir = We(
    () => as(Rt),
    [Rt]
  ), Ar = We(
    () => St.map((T) => {
      const re = ir.get(T.id) || [];
      return {
        ...T,
        slots: re,
        assignment: re.every((je) => je.performerId == null) ? Yd(re, tn) : null
      };
    }).filter((T) => T.slots.length > 0 && T.assignment != null),
    [St, ir, tn]
  ), mo = Number((Ii = lt.videoFile) == null ? void 0 : Ii.frameRate) > 0 ? Number(lt.videoFile.frameRate) : 30;
  function Mr() {
    const T = Ue.current;
    Oe(!1), T && requestAnimationFrame(() => {
      var re;
      return (re = Nt.current) == null ? void 0 : re.focus({ preventScroll: !0 });
    });
  }
  function En() {
    ce == null && (st.current = null, it(!1), de(""), requestAnimationFrame(() => {
      var T;
      return (T = Nt.current) == null ? void 0 : T.focus({ preventScroll: !0 });
    }));
  }
  function An() {
    j(!1), requestAnimationFrame(() => {
      var T, re;
      (T = Zn.current) != null && T.isConnected ? Zn.current.focus({ preventScroll: !0 }) : (re = Nt.current) == null || re.focus({ preventScroll: !0 });
    });
  }
  ve(() => {
    tr.current === y ? (tr.current = null, Oe(!0)) : Oe(!1);
  }, [y]), ve(() => {
    var re;
    if (!$e) return;
    const T = (re = Tr.current) == null ? void 0 : re.querySelector("input");
    document.activeElement !== T && (T == null || T.focus({ preventScroll: !0 }), T == null || T.select());
  }, [$e, y]), ve(() => {
    var re;
    if ($e) return;
    const T = (re = Nt.current) == null ? void 0 : re.ownerDocument;
    T && T.activeElement === T.body && Nt.current.focus({ preventScroll: !0 });
  }, [$e]), ve(() => {
    var je, ct, kt;
    const T = kn(
      vo(
        e.segments,
        e.performerSlots || [],
        jt({}),
        d && A,
        e.segmentGroups || []
      ),
      e.segmentGroups || [],
      e.performerSlots || []
    ), re = ((je = e.segments.find((Pn) => Pn.id === l)) == null ? void 0 : je.id) ?? ((ct = Ra(T)) == null ? void 0 : ct.id) ?? null;
    L(re), Y(re == null ? [] : [re]), $.current = re, E.current = [], we(Ut(T, re)), M(jt({})), j(!1), st.current = null, it(!1), B(1), de(""), D(rn), ne.current = rn, Q(!1), (kt = Nt.current) == null || kt.focus({ preventScroll: !0 });
  }, [lt.id, l]), ve(() => {
    const T = new AbortController();
    return ms(T.signal).then(ao).catch(() => {
    }), () => T.abort();
  }, []), ve(() => () => {
    var T;
    return (T = _t.current) == null ? void 0 : T.release();
  }, [lt.id]), ve(() => {
    var T;
    y == null && ((T = _t.current) == null || T.cancelPending());
  }, [y]), ve(() => {
    const T = new AbortController();
    return oe(`/videos/${lt.id}/incorrect-examples`, { signal: T.signal }).then(Cn).catch((re) => {
      re.name !== "AbortError" && Cn([]);
    }), () => T.abort();
  }, [lt.id, c == null ? void 0 : c.effectiveMode]), ve(() => {
    const T = new AbortController();
    return oe(`/videos/${lt.id}/history`, { signal: T.signal }).then((re) => {
      const je = re || rn;
      ne.current = je, D(je);
    }).catch((re) => {
      re.name !== "AbortError" && de(re.message || "Unable to load editor history.");
    }), () => T.abort();
  }, [lt.id]), ve(() => {
    Iu(O);
  }, [O.timelineRatio, O.markerRailOpen, O.detailWidth, O.markerRailWidth, O.swimlaneTitleWidth]), ve(() => {
    Nu(Me);
  }, [Me]), ve(() => {
    sd(A);
  }, [A]), ve(() => {
    const T = Jn.current;
    if (!s || !T || typeof ResizeObserver > "u") return;
    const re = () => {
      var kt;
      const ct = Math.max(0, T.clientHeight - (((kt = ln.current) == null ? void 0 : kt.offsetHeight) || 0));
      ue(ct), N((Pn) => {
        const Ei = zo(Pn.timelineRatio, ct);
        return Ei === Pn.timelineRatio ? Pn : { ...Pn, timelineRatio: Ei };
      });
    }, je = new ResizeObserver(re);
    return je.observe(T), ln.current && je.observe(ln.current), re(), () => je.disconnect();
  }, [s]), ve(() => {
    if (!Vn || typeof ResizeObserver > "u") return;
    const T = Qn.current, re = Yn.current;
    if (!T || !re) return;
    const je = () => te({
      workspace: T.clientWidth,
      focusRow: re.clientWidth,
      focusRowHeight: re.clientHeight
    }), ct = new ResizeObserver(je);
    return ct.observe(T), ct.observe(re), je(), () => ct.disconnect();
  }, [Vn, O.markerRailOpen]);
  const W = We(
    () => ei(St, ke),
    [St, ke]
  );
  Qi(() => {
    vs(ke, e) !== ke && K({ type: "prune", detail: e });
  }, [e, ke]);
  const ze = We(
    () => ra(
      vo(
        W,
        Rt,
        p,
        d && A,
        Bt
      ),
      yn,
      !0
    ),
    [
      W,
      Rt,
      p,
      A,
      Bt,
      d,
      yn
    ]
  ), Ot = Object.fromEntries($t.map((T) => [T, ze.filter((re) => re.reviewState === T).length])), Pt = ra(
    vo(
      W,
      Rt,
      { ...p, reviewStates: $t },
      d && A,
      Bt
    ),
    yn,
    !0
  ), dn = Object.fromEntries($t.map((T) => [T, Pt.filter((re) => re.reviewState === T).length])), Yt = [...new Set(W.map((T) => T.sourceKey).filter(Boolean))].sort((T, re) => Ht(T).localeCompare(Ht(re))), go = Vl(
    p,
    d && A
  ), It = We(
    () => kn(ze, Bt, Rt),
    [ze, Bt, Rt]
  ), hn = We(
    () => Bc(It, Me),
    [It, Me]
  ), Mn = ((Ci = m.current) == null ? void 0 : Ci.videoId) === lt.id ? m.current : null, ot = Ql(
    It,
    y,
    l,
    {
      visibleLanes: hn,
      reference: (Mn == null ? void 0 : Mn.reference) ?? null,
      referenceLanes: (Mn == null ? void 0 : Mn.lanes) ?? null
    }
  );
  ve(() => {
    const T = Kr(It, ot == null ? void 0 : ot.id);
    T && (m.current = { videoId: lt.id, reference: T, lanes: hn });
  }, [lt.id, ot == null ? void 0 : ot.id, It, hn]);
  const oi = We(() => {
    const T = pu(ke);
    return T.length === 0 ? St : [...St, ...T];
  }, [St, ke]), Ne = ot == null ? null : oi.find((T) => T.id === ot.id) || ot, cn = _i(oi, _i(ze, X).map((T) => T.id)), $s = cu(H, cn), Ts = Fn(H), Rs = Po(H), ii = !d && cn.length > 0 && cn.every((T) => T.nativeSegmentId != null), ai = ze.map((T) => T.id), Es = ai.join("|");
  U.current = (Ne == null ? void 0 : Ne.id) ?? null;
  const si = me(null);
  si.current = y;
  const li = ir.get(Ne == null ? void 0 : Ne.id) || [], As = Qo(li), di = We(
    () => Gc(It, X),
    [It, X]
  ), Dr = We(() => Xo(It), [It]), ar = We(
    () => jc(Dr, Me),
    [Dr, Me]
  ), Ms = We(
    () => ls(
      ar.rows,
      Rn.scrollTop,
      Rn.height
    ),
    [ar, Rn]
  ), Ds = qr(hn, Ne == null ? void 0 : Ne.id, -1, !0) != null, Os = qr(hn, Ne == null ? void 0 : Ne.id, 1, !0) != null, Dn = Ne ? Ut(It, Ne.id) : null, fo = ss(Dr) ? Dr.map((T) => T.key) : [], Ps = fo.join("|"), Or = Math.max(
    0,
    Number(($i = lt.videoFile) == null ? void 0 : $i.duration) || 0,
    ...W.map((T) => Number(T.endSec ?? T.startSec) || 0)
  ), ci = Number((Ti = lt.videoFile) == null ? void 0 : Ti.duration) > 0 ? Number(lt.videoFile.duration) : null;
  v.actions;
  const Ls = Fa();
  ve(() => {
    const T = y === jn ? y : (Ne == null ? void 0 : Ne.id) ?? null;
    T !== y && L(T);
  }, [Ne, y]), ve(() => {
    Y((T) => {
      const re = nd(
        T,
        ai,
        (Ne == null ? void 0 : Ne.id) ?? null
      );
      return re.length === T.length && re.every((je, ct) => je === T[ct]) ? T : re;
    });
  }, [Es, Ne == null ? void 0 : Ne.id]);
  const sr = e.itemMetadataAvailable ? (Ne == null ? void 0 : Ne.itemId) ?? null : null, ui = sr == null ? null : ((Ri = e.itemMetadata) == null ? void 0 : Ri[sr]) || null, nn = sr == null || ui ? null : `${h}:${sr}:${Ne.revision}:${Ne.updatedAt}`, [po, yo] = G({ key: null, value: null, error: null });
  ve(() => {
    if (nn == null) return;
    const T = b.current.get(nn);
    if (T) {
      yo({ key: nn, value: T, error: null });
      return;
    }
    const re = new AbortController(), je = setTimeout(() => {
      oe(`/videos/${lt.id}/items/${sr}/metadata`, { signal: re.signal }).then((ct) => {
        const kt = b.current;
        kt.size >= 500 && kt.delete(kt.keys().next().value), kt.set(nn, ct), yo({ key: nn, value: ct, error: null });
      }).catch((ct) => {
        re.signal.aborted || yo({ key: nn, value: null, error: ct.message || "Unable to load provenance." });
      });
    }, 100);
    return () => {
      clearTimeout(je), re.abort();
    };
  }, [nn, lt.id]);
  const lr = nn == null ? { loading: !1, error: null, value: ui } : po.key === nn ? { loading: !1, error: po.error, value: po.value } : { loading: !0, error: null, value: null }, On = lr.value, js = {
    key: (Ne == null ? void 0 : Ne.itemId) != null ? `item:${Ne.itemId}` : (Ne == null ? void 0 : Ne.nativeSegmentId) != null ? `native:${Ne.nativeSegmentId}` : null,
    loading: lr.loading,
    error: e.itemMetadataAvailable === !1 ? "Provenance is unavailable." : lr.error,
    items: e.itemMetadataAvailable ? (On == null ? void 0 : On.provenance) || (Ne == null ? void 0 : Ne.fieldProvenance) || [] : []
  }, bo = (Ne == null ? void 0 : Ne.itemId) != null ? {
    loading: lr.loading,
    error: e.lineageMetadataAvailable === !1 ? "Lineage is unavailable." : lr.error,
    data: e.lineageMetadataAvailable && (On == null ? void 0 : On.lineage) || null
  } : {
    loading: !1,
    error: "Lineage is available in Full mode.",
    data: null
  };
  ve(() => {
    F(ot == null ? "" : String(ot.startSec)), C((ot == null ? void 0 : ot.endSec) == null ? "" : String(ot.endSec));
  }, [ot == null ? void 0 : ot.id, ot == null ? void 0 : ot.startSec, ot == null ? void 0 : ot.endSec]), ve(() => {
    Dn && Ee((T) => us(T, Dn));
  }, [lt.id, l, Dn]), ve(() => {
    we((T) => Hc(fo, T, Dn));
  }, [lt.id, Ps, Dn]), ve(() => {
    if (!O.markerRailOpen || (Ne == null ? void 0 : Ne.id) == null) return;
    const T = nr.current, re = ar.rows.find((kt) => kt.kind === "segment" && kt.segment.id === Ne.id);
    if (!T || !re) return;
    const je = re.top + re.height;
    let ct = T.scrollTop;
    re.top < T.scrollTop ? ct = re.top : je > T.scrollTop + T.clientHeight && (ct = Math.max(0, je - T.clientHeight)), ct !== T.scrollTop && (T.scrollTop = ct), en({ scrollTop: ct, height: T.clientHeight });
  }, [Ne == null ? void 0 : Ne.id, ar, O.markerRailOpen]), ve(() => {
    const T = nr.current;
    if (!O.markerRailOpen || !T) return;
    const re = () => en({
      scrollTop: T.scrollTop,
      height: T.clientHeight
    });
    if (typeof ResizeObserver > "u") {
      re();
      return;
    }
    const je = new ResizeObserver(re);
    return je.observe(T), re(), () => je.disconnect();
  }, [O.markerRailOpen]);
  const { revealSegmentGroupForSelection: mi, replaceSegmentSelection: Fs, selectSegment: gi, selectSegmentCollection: Gs, selectAllVideoSegments: _s } = mm({
    allSwimlanes: It,
    editorRef: Nt,
    performerSlots: Rt,
    playOnSelectEnabled: $r.playOnSelect,
    playOnSelectRef: _t,
    seekRef: Gt,
    segmentGroups: Bt,
    segments: St,
    selectedSegmentId: y,
    selectedSegmentIds: X,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setCollapsedSegmentGroups: Ee,
    setEditorFilters: M,
    setHideDerivedSegments: _,
    setSaveMessage: de,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: L,
    setSelectedSegmentIds: Y
  }), { acceptHistory: ho, recordHistoryAction: Pr, mutateSegment: Bs, runSegmentMutation: Ks, completeReview: Us, createSegment: fi, splitSegment: pi, duplicateSegment: yi, saveTiming: zs, applyShortcutTiming: Hs } = vu({
    compatibilityMode: d,
    getRequestedSelectionId: () => si.current,
    displayedSelectedSegment: ot,
    getSaveQueueSnapshot: xe,
    currentTime: J,
    detail: e,
    editorFilters: p,
    endInput: R,
    hideDerivedSegments: A,
    historyRef: ne,
    mediaDuration: ci,
    onConflict: w,
    onDetailChange: t,
    onReload: x,
    optimisticSegmentIdRef: Rr,
    pendingDuplicateRef: uo,
    pendingFirstSegmentStartSecRef: st,
    pendingTagEditSegmentIdRef: tr,
    performerSlots: Rt,
    enqueueSave: Le,
    pendingChanges: ke,
    retargetSaveTasks: ye,
    replaceSegmentSelection: Fs,
    savingSegmentId: ce,
    segments: St,
    selectedSegment: Ne,
    selectedSegmentIdRef: U,
    selectedSegments: cn,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setCreatingSegmentId: _e,
    setEditorFilters: M,
    setFirstSegmentTagOpen: it,
    setHideDerivedSegments: _,
    setHistory: D,
    setHistoryOpen: Q,
    setPublishApprovedError: Z,
    setSaveMessage: de,
    acquireSaveLock: ae,
    dispatchPendingChanges: K,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: L,
    setSelectedSegmentIds: Y,
    setTagEditing: Oe,
    startInput: V,
    tagEditingRef: Ue,
    timelineDuration: Or,
    video: lt
  });
  function bi(T = null) {
    var ct;
    if (!d || ce != null || !St.some((kt) => Zr(kt))) return;
    const re = ((ct = Nt.current) == null ? void 0 : ct.ownerDocument) ?? document, je = re.activeElement === re.body ? null : re.activeElement;
    Se.current = T != null && T.isConnected && T !== re.body ? T : je, Z(""), at(!0);
  }
  function hi() {
    ce == null && (at(!1), Z(""), requestAnimationFrame(() => {
      km(
        Se.current,
        Nt.current
      ), Se.current = null;
    }));
  }
  async function qs() {
    await Us() && hi();
  }
  const { closeMergeConfirmation: Ws, mergeSelectedSwimlane: vi, saveSelectedReviewState: Vs } = gm({
    acceptHistory: ho,
    pendingChanges: ke,
    compatibilityMode: d,
    detail: e,
    detailPanelRef: k,
    getSaveQueueSnapshot: xe,
    historyRef: ne,
    onConflict: w,
    onDetailChange: t,
    onReload: x,
    recordHistoryAction: Pr,
    revealSegmentGroupForSelection: mi,
    savingSegmentId: ce,
    selectedGroups: di,
    selectedSegment: Ne,
    selectedSegmentIdRef: U,
    selectedSegments: cn,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setMergeConfirmation: nt,
    setSaveMessage: de,
    acquireSaveLock: ae,
    dispatchPendingChanges: K,
    enqueueSave: Le,
    stableSaveIdentity: be,
    setSelectedSegmentId: L,
    setSelectedSegmentIds: Y,
    video: lt
  }), Js = (T) => {
    const re = (T || []).map(pt);
    pe.cancel((je) => je.kind === "review" && ro(je.targets, re));
  }, Ys = pe.settledCount();
  Qi(() => {
    pe.markCommitted(Ys), ie.current = {
      detail: e,
      segments: St,
      onConflict: w,
      onDetailChange: t,
      onReload: x,
      tagEditing: $e,
      selectedSegmentIds: X,
      activeSegmentId: (Ne == null ? void 0 : Ne.id) ?? null
    };
  }), ve(() => {
    pe.poke();
  });
  const { toggleIncorrectExample: Qs, removeIncorrectExample: Xs, captureTrainingExport: Zs, deleteRejectedSegments: Si, autoAssignPerformers: el, previewDerivedSegments: tl, closeMaterializeDialog: nl, materializeDerivedSegments: rl, saveTag: ol, moveToBin: il, emptyRecyclingBin: al } = fm({
    acceptHistory: ho,
    displayedSelectedSegment: ot,
    allSwimlanes: It,
    autoAssignCandidates: Ar,
    autoAssigning: Ft,
    binEmptyingRef: he,
    canMoveSelectionToBin: ii,
    closeTagEditing: Mr,
    compatibilityMode: d,
    creatingSegmentId: mt,
    detail: e,
    editorFilters: p,
    editorRef: Nt,
    exportingExamples: Ir,
    hideDerivedSegments: A,
    incorrectExamples: yn,
    lineage: bo,
    materializeButtonRef: In,
    materializePreview: Tt,
    materializeRestoreFocusRef: Hn,
    materializing: sn,
    mutateSegment: Bs,
    onConflict: w,
    onDetailChange: t,
    onReload: x,
    performerSlots: Rt,
    cancelSaveTasks: ee,
    dispatchPendingChanges: K,
    enqueueSave: Le,
    stableSaveIdentity: be,
    pendingChanges: ke,
    runSegmentMutation: Ks,
    recordHistoryAction: Pr,
    refreshMaterializationPreview: rr,
    removingExampleId: Wn,
    revealSegmentGroupForSelection: mi,
    savingSegmentId: ce,
    segmentGroups: Bt,
    segments: St,
    selectedSegment: Ne,
    selectedSegmentIdRef: U,
    selectedSegments: cn,
    selectionAnchorIdRef: $,
    selectionRangeBaseIdsRef: E,
    setAutoAssignError: qt,
    setAutoAssignOpen: Ce,
    setAutoAssigning: He,
    setEditorFilters: M,
    setExportingExamples: qn,
    setHideDerivedSegments: _,
    setIncorrectExamples: Cn,
    setMaterializeError: zn,
    setMaterializeLoading: vt,
    setMaterializeOpen: tt,
    setMaterializePreview: ft,
    setMaterializing: kr,
    setRemovingExampleId: Cr,
    setRejectedDeletionPreview: dt,
    setSaveMessage: de,
    acquireSaveLock: ae,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: L,
    setSelectedSegmentIds: Y,
    swimlanes: hn,
    video: lt
  }), { restoreHistoryTarget: sl, updateTimelineRatio: xi, handleSeparatorPointerDown: ll, handleSeparatorPointerMove: dl, handleSeparatorKeyDown: cl, panelWidthMaximum: ki, panelSeparatorProps: ul, toggleSegmentRail: ml, toggleSegmentGroup: wi, mutateShotBoundary: gl } = pm({
    acceptHistory: ho,
    compatibilityMode: d,
    currentTime: J,
    detail: e,
    editorLayout: O,
    focusRowRef: Yn,
    history: v,
    historyRef: ne,
    historySaving: Fe,
    horizontalLayoutSize: Ie,
    mediaStackHeight: I,
    mediaStackRef: Jn,
    commonActionsRef: ln,
    onDetailChange: t,
    onReload: x,
    railToggleRef: Xn,
    recordHistoryAction: Pr,
    savingSegmentId: ce,
    setCollapsedSegmentGroups: Ee,
    setEditorLayout: N,
    setHistorySaving: Te,
    setIncorrectExamples: Cn,
    setSaveMessage: de,
    acquireSaveLock: ae,
    enqueueSave: Le,
    getSaveQueueSnapshot: xe,
    shotBoundaries: bn,
    timelineDuration: Or,
    video: lt,
    workspaceRef: Qn
  }), { executeShortcutById: Ni, stepVideoFrame: fl } = ym({
    allSwimlanes: It,
    playOnSelectRef: _t,
    displayedSelectedSegment: ot,
    applyShortcutTiming: Hs,
    centerTimelineRef: Jt,
    compatibilityMode: d,
    createSegment: fi,
    currentTime: J,
    deleteRejectedSegments: Si,
    duplicateSegment: yi,
    editorLayout: O,
    editorRef: Nt,
    emptyRecyclingBin: al,
    lineage: bo,
    mediaDuration: ci,
    mergeSelectedSwimlane: vi,
    moveToBin: il,
    mutateShotBoundary: gl,
    openPublishApprovedDialog: bi,
    playbackControlsRef: $n,
    playbackShortcutConfig: Ls,
    saveSelectedReviewState: Vs,
    seekRef: Gt,
    segmentGroupKeys: fo,
    selectSegment: gi,
    selectedSegment: Ne,
    selectedSegmentGroupForSegment: Dn,
    selectedSegmentGroupKey: Xe,
    selectedSegments: cn,
    setCollapsedSegmentGroups: Ee,
    setIncorrectExamplesOpen: Ke,
    setQuickSearchOpen: De,
    setSaveMessage: de,
    setSelectedSegmentGroupKey: we,
    setTagEditing: Oe,
    setTimelineZoom: B,
    shotBoundaries: bn,
    slotButtonRef: er,
    splitSegment: pi,
    swimlanes: hn,
    timelineDuration: Or,
    toggleIncorrectExample: Qs,
    toggleSegmentGroup: wi,
    updateTimelineRatio: xi,
    videoFrameRate: mo,
    visibleSegments: ze
  });
  Tn.current = Ni;
  const pl = We(() => vr.map((T) => ({
    id: T.id,
    enabled: Bn(T, d),
    surface: "local",
    action: (re) => {
      var je;
      return (je = Tn.current) == null ? void 0 : je.call(Tn, T.id, re);
    }
  })), [d]);
  ha(Bo, pl);
  const yl = Uo(I), bl = Sn(O.markerRailWidth, ki("markerRailWidth")), hl = Sn(O.detailWidth, ki("detailWidth"));
  return r(um, {
    activeFilterCount: go,
    allSwimlanes: It,
    approvalFacetCounts: dn,
    autoAssignCandidates: Ar,
    autoAssignError: ht,
    autoAssignOpen: Be,
    autoAssignPerformers: el,
    autoAssigning: Ft,
    canMoveSelectionToBin: ii,
    captureTrainingExport: Zs,
    cancelQueuedReviewsForSegments: Js,
    removeIncorrectExample: Xs,
    rejectedDeletionPreview: xt,
    centerTimelineRef: Jt,
    closeEditorFilters: An,
    closeFirstSegmentTagDialog: En,
    closeMaterializeDialog: nl,
    closeMergeConfirmation: Ws,
    closePublishApprovedDialog: hi,
    closeTagEditing: Mr,
    collapsedSegmentGroups: Me,
    commonActionsRef: ln,
    compatibilityMode: d,
    configuringTag: io,
    createSegment: fi,
    currentTime: J,
    deleteRejectedSegments: Si,
    detail: e,
    detailPanelRef: k,
    detailWidth: hl,
    duplicateSegment: yi,
    editorFilters: p,
    editorLayout: O,
    editorRef: Nt,
    exportingExamples: Ir,
    filtersButtonRef: Zn,
    filtersOpen: P,
    firstSegmentTagOpen: gt,
    focusRowRef: Yn,
    handleSeparatorKeyDown: cl,
    handleSeparatorPointerDown: ll,
    handleSeparatorPointerMove: dl,
    hideDerivedSegments: A,
    history: v,
    historyOpen: le,
    historySaving: Fe,
    hasNextUnreviewed: Os,
    hasPreviousUnreviewed: Ds,
    horizontalLayoutSize: Ie,
    importNativeSegments: rt,
    incorrectExamples: yn,
    incorrectExamplesOpen: et,
    removingExampleId: Wn,
    lineage: bo,
    markerRailWidth: bl,
    materializeButtonRef: In,
    materializeCancelButtonRef: Nr,
    materializeDerivedSegments: rl,
    materializeError: Vt,
    materializeLoading: Wt,
    materializeOpen: Ae,
    materializePreview: Tt,
    materializing: sn,
    mediaStackRef: Jn,
    mergeCancelButtonRef: bt,
    mergeConfirmation: Pe,
    mergeSaving: lu(H, "merge"),
    mergeSelectedSwimlane: vi,
    nativeImportState: Re,
    onNavigate: u,
    onDetailChange: t,
    openPublishApprovedDialog: bi,
    onReload: x,
    onSlotsChanged: a,
    panelSeparatorProps: ul,
    pendingInitialSeekRef: co,
    performerSlots: Rt,
    performerSlotsAvailable: or,
    playbackControlsRef: $n,
    previewDerivedSegments: tl,
    provenance: js,
    provenanceSources: Yt,
    publishApprovedCancelButtonRef: fe,
    publishApprovedDrafts: qs,
    publishApprovedError: z,
    publishApprovedOpen: Ze,
    quickSearchOpen: Je,
    railScrollRef: nr,
    railToggleRef: Xn,
    recordHistoryAction: Pr,
    restoreHistoryTarget: sl,
    runEditorAction: Ni,
    stepVideoFrame: fl,
    saveMessage: ge,
    setSaveMessage: de,
    saveTag: ol,
    saveTiming: zs,
    savingSegmentId: ce,
    selectionBusy: $s,
    editorHeldByOtherWork: Ts,
    segmentCreationPending: Rs,
    acquireSaveLock: ae,
    seekFromTimeline: lo,
    seekRef: Gt,
    segmentGroups: Bt,
    segmentRailLayout: ar,
    segments: W,
    selectAllVideoSegments: _s,
    selectSegment: gi,
    selectSegmentCollection: Gs,
    selectedGroups: di,
    selectedPerformerSlots: li,
    selectedSegment: ot,
    selectedSegmentGroupKey: Xe,
    selectedSegmentIds: X,
    selectedSegments: cn,
    selectedSlotStatus: As,
    setAutoAssignError: qt,
    setAutoAssignOpen: Ce,
    setConfiguringTag: wr,
    setCurrentTime: so,
    setEditorFilters: M,
    setEditorLayout: N,
    setFiltersOpen: j,
    setHideDerivedSegments: _,
    setHistoryOpen: Q,
    setIncorrectExamplesOpen: Ke,
    setQuickSearchOpen: De,
    setRejectedDeletionPreview: dt,
    setRailViewport: en,
    setSelectedSegmentGroupKey: we,
    setSelectedSegmentId: L,
    setShortcutsOpen: Ve,
    setTimelineZoom: B,
    shotBoundaries: bn,
    shortcutsOpen: qe,
    slotButtonRef: er,
    splitLayout: s,
    splitSegment: pi,
    tagEditing: $e,
    creatingSegmentId: mt,
    tagSearchRef: Tr,
    timelineDuration: Or,
    timelineRatioBounds: yl,
    timelineZoom: S,
    toggleSegmentGroup: wi,
    toggleSegmentRail: ml,
    updateTimelineRatio: xi,
    video: lt,
    videoPerformers: tn,
    visibleCounts: Ot,
    visibleSegmentRailRows: Ms,
    visibleSegments: ze,
    wideLayout: Vn,
    workspaceRef: Qn
  });
}
function Nm(e = [], t = []) {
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
function Im(e = [], t = "", n = "all") {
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
function wt(e, t) {
  return String(e || "").localeCompare(String(t || ""), void 0, {
    numeric: !0,
    sensitivity: "base"
  });
}
function Cm(e = [], t = []) {
  var h;
  const n = /* @__PURE__ */ new Map();
  [...t].sort((g, f) => (g.sortOrder ?? 0) - (f.sortOrder ?? 0) || Number(g.id) - Number(f.id)).forEach((g, f) => {
    [...g.tags || []].sort((x, w) => (x.sortOrder ?? 0) - (w.sortOrder ?? 0) || Number(x.tagId) - Number(w.tagId)).forEach((x, w) => n.set(Number(x.tagId), {
      key: `group:${g.id}`,
      id: g.id,
      name: g.name,
      sortOrder: g.sortOrder ?? f,
      tagSortOrder: x.sortOrder ?? w
    }));
  });
  const o = /* @__PURE__ */ new Map();
  function i(g, f) {
    const x = Number(g);
    if (!o.has(x)) {
      const w = n.get(x);
      o.set(x, {
        tagId: x,
        name: f || `Tag ${x}`,
        incomingRuleCount: 0,
        outgoingRuleCount: 0,
        segmentGroupKey: (w == null ? void 0 : w.key) || "ungrouped",
        segmentGroupId: (w == null ? void 0 : w.id) ?? null,
        segmentGroupName: (w == null ? void 0 : w.name) || "Ungrouped",
        segmentGroupSortOrder: (w == null ? void 0 : w.sortOrder) ?? Number.MAX_SAFE_INTEGER,
        segmentGroupTagSortOrder: (w == null ? void 0 : w.tagSortOrder) ?? Number.MAX_SAFE_INTEGER
      });
    }
    return o.get(x);
  }
  const a = /* @__PURE__ */ new Map();
  e.forEach((g) => {
    const f = i(g.sourceTagId, g.sourceTagName), x = i(g.derivedTagId, g.derivedTagName);
    f.outgoingRuleCount++, x.incomingRuleCount++;
    const w = `${f.tagId}:${x.tagId}`;
    a.has(w) || a.set(w, {
      id: w,
      sourceTagId: f.tagId,
      derivedTagId: x.tagId,
      rules: [],
      edgeCount: 0
    });
    const y = a.get(w);
    y.rules.push(g), y.edgeCount += Number(g.edgeCount) || 0;
  });
  const s = [...o.values()], l = [...a.values()], d = new Map(s.map((g) => [g.tagId, /* @__PURE__ */ new Set()]));
  l.forEach((g) => {
    var f, x;
    (f = d.get(g.sourceTagId)) == null || f.add(g.derivedTagId), (x = d.get(g.derivedTagId)) == null || x.add(g.sourceTagId);
  });
  const c = /* @__PURE__ */ new Set(), u = [];
  for (const g of s) {
    if (c.has(g.tagId)) continue;
    const f = [g.tagId], x = [];
    for (c.add(g.tagId); f.length > 0; ) {
      const $ = f.shift();
      x.push($);
      for (const E of d.get($) || [])
        c.has(E) || (c.add(E), f.push(E));
    }
    const w = new Set(x), y = x.map(($) => o.get($)), L = l.filter(($) => w.has($.sourceTagId) && w.has($.derivedTagId)), X = L.flatMap(($) => $.rules), Y = y.filter(($) => $.outgoingRuleCount === 0).sort(($, E) => wt($.name, E.name)), U = Y.length > 0 ? Y : [...y].sort(($, E) => wt($.name, E.name));
    u.push({
      id: [...x].sort(($, E) => $ - E).join(":"),
      label: U.length > 1 ? `${U[0].name} + ${U.length - 1}` : ((h = U[0]) == null ? void 0 : h.name) || "Derivation component",
      nodes: y,
      connections: L,
      rules: X,
      segmentGroupKeys: [...new Set(y.map(($) => $.segmentGroupKey))],
      materializedEdgeCount: X.reduce(
        ($, E) => $ + (Number(E.edgeCount) || 0),
        0
      )
    });
  }
  u.sort((g, f) => f.rules.length - g.rules.length || wt(g.label, f.label));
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
    g.nodes.forEach((f) => {
      var x;
      return (x = m.get(f.segmentGroupKey)) == null ? void 0 : x.componentIds.add(g.id);
    }), g.rules.forEach((f) => {
      var x, w;
      (x = m.get(o.get(Number(f.sourceTagId)).segmentGroupKey)) == null || x.ruleIds.add(f.id), (w = m.get(o.get(Number(f.derivedTagId)).segmentGroupKey)) == null || w.ruleIds.add(f.id);
    });
  });
  const b = [...m.values()].sort((g, f) => g.sortOrder - f.sortOrder || wt(g.name, f.name)).map((g) => ({
    ...g,
    ruleCount: g.ruleIds.size,
    componentCount: g.componentIds.size
  }));
  return {
    nodes: s,
    connections: l,
    components: u,
    segmentGroups: b
  };
}
function $m(e, {
  minimumWidth: t = 720,
  minimumHeight: n = 420
} = {}) {
  if (!e || e.nodes.length === 0)
    return { width: 720, height: 420, nodes: [], connections: [], groups: [] };
  const u = new Map(e.nodes.map((k) => [k.tagId, /* @__PURE__ */ new Set()])), m = new Map(e.nodes.map((k) => [k.tagId, /* @__PURE__ */ new Set()]));
  e.connections.forEach((k) => {
    var p, M;
    (p = u.get(k.sourceTagId)) == null || p.add(k.derivedTagId), (M = m.get(k.derivedTagId)) == null || M.add(k.sourceTagId);
  });
  const b = new Map(e.nodes.map((k) => {
    var p;
    return [
      k.tagId,
      ((p = m.get(k.tagId)) == null ? void 0 : p.size) || 0
    ];
  })), h = new Map(e.nodes.map((k) => [k.tagId, 0])), g = e.nodes.filter((k) => b.get(k.tagId) === 0).sort((k, p) => wt(k.name, p.name)).map((k) => k.tagId), f = /* @__PURE__ */ new Set();
  for (; g.length > 0; ) {
    const k = g.shift();
    if (!f.has(k)) {
      f.add(k);
      for (const p of u.get(k) || [])
        h.set(p, Math.max(h.get(p) || 0, (h.get(k) || 0) + 1)), b.set(p, b.get(p) - 1), b.get(p) === 0 && g.push(p);
    }
  }
  f.size !== e.nodes.length && e.nodes.filter((k) => !f.has(k.tagId)).sort((k, p) => wt(k.name, p.name)).forEach((k) => h.set(k.tagId, 0));
  const x = Math.max(0, ...h.values()), w = Math.max(
    t,
    240 + x * 296
  ), y = /* @__PURE__ */ new Map();
  e.nodes.forEach((k) => {
    y.has(k.segmentGroupKey) || y.set(k.segmentGroupKey, {
      key: k.segmentGroupKey,
      id: k.segmentGroupId,
      name: k.segmentGroupName,
      sortOrder: k.segmentGroupSortOrder,
      nodes: []
    }), y.get(k.segmentGroupKey).nodes.push(k);
  });
  const L = [...y.values()].sort((k, p) => k.sortOrder - p.sortOrder || wt(k.name, p.name));
  let X = 28;
  const Y = [], U = L.map((k) => {
    const p = /* @__PURE__ */ new Map();
    k.nodes.forEach((_) => {
      const J = h.get(_.tagId) || 0;
      p.has(J) || p.set(J, []), p.get(J).push(_);
    });
    for (const _ of p.values())
      _.sort((J, q) => J.segmentGroupTagSortOrder - q.segmentGroupTagSortOrder || wt(J.name, q.name));
    const M = Math.max(1, ...[...p.values()].map((_) => _.length)), P = M * 58 + (M - 1) * 18, j = 70 + P, A = {
      ...k,
      x: 12,
      y: X,
      width: w - 24,
      height: j
    };
    for (const [_, J] of p.entries()) {
      const q = J.length * 58 + Math.max(0, J.length - 1) * 18, ie = (P - q) / 2;
      J.forEach((pe, H) => Y.push({
        ...pe,
        rank: _,
        x: 28 + _ * 296,
        y: X + 34 + 18 + ie + H * 76,
        width: 184,
        height: 58
      }));
    }
    return X += j + 16, A;
  }), $ = new Map(Y.map((k) => [k.tagId, k])), E = e.connections.map((k) => {
    const p = $.get(k.sourceTagId), M = $.get(k.derivedTagId), P = p.x + p.width, j = p.y + p.height / 2, A = M.x, _ = M.y + M.height / 2, J = Math.max(48, (A - P) * 0.48);
    return {
      ...k,
      path: `M ${P} ${j} C ${P + J} ${j}, ${A - J} ${_}, ${A} ${_}`
    };
  });
  return {
    width: w,
    height: Math.max(n, X - 16 + 28),
    nodes: Y,
    connections: E,
    groups: U
  };
}
function Tm(e) {
  if (!e || e.length === 0)
    return { width: 720, height: 420, nodes: [], connections: [], groups: [] };
  let o = 20, i = 0;
  const a = [], s = [], l = [];
  return e.forEach((d) => {
    const c = $m(d, {
      minimumWidth: 0,
      minimumHeight: 0
    }), u = 20, m = o, b = c.nodes.map((g) => ({
      ...g,
      x: g.x + u,
      y: g.y + m
    })), h = new Map(b.map((g) => [g.tagId, g]));
    a.push(...b), l.push(...c.groups.map((g) => ({
      ...g,
      componentId: d.id,
      x: g.x + u,
      y: g.y + m
    }))), s.push(...c.connections.map((g) => {
      const f = h.get(g.sourceTagId), x = h.get(g.derivedTagId), w = f.x + f.width, y = f.y + f.height / 2, L = x.x, X = x.y + x.height / 2, Y = Math.max(48, (L - w) * 0.48);
      return {
        ...g,
        componentId: d.id,
        path: `M ${w} ${y} C ${w + Y} ${y}, ${L - Y} ${X}, ${L} ${X}`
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
function ga(e, t = []) {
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
function Rm(e, t, n) {
  return (e == null ? void 0 : e.type) === "rule" ? t.find((o) => o.id === e.id) || null : e == null && !n && t[0] || null;
}
function Cs(e) {
  const t = e == null ? void 0 : e.saved;
  return t != null && Number(e.sourceTagId) === Number(t.sourceTagId) && Number(e.derivedTagId) === Number(t.derivedTagId);
}
function Em(e, t, n, o = "") {
  const i = {
    ...e,
    [`${t}TagId`]: n == null ? null : Number(n),
    [`${t}TagName`]: o || "",
    slotMappings: []
  };
  return Cs(i) ? { ...i, slotMappings: i.saved.slotMappings } : i;
}
function Xr(e) {
  return !!(e != null && e.sourceSlotMissing || e != null && e.derivedSlotMissing);
}
function Am(e = []) {
  return e.filter((t) => (t.slotMappings || []).some(Xr)).sort((t, n) => wt(
    `${t.sourceTagName} ${t.derivedTagName}`,
    `${n.sourceTagName} ${n.derivedTagName}`
  ));
}
function Mm(e) {
  const { arrowMarkerId: t, busy: n, buttonClass: o, configuringTag: i, deleteRule: a, derivedSlots: s, derivedSlotsLoading: l, draft: d, draftIssue: c, editRule: u, editorRef: m, emptyDraft: b, graph: h, layout: g, listSort: f, materializationOffer: x, materializeOutgoingRules: w, materializeRule: y, message: L, normalizedQuery: X, query: Y, refreshConfiguredTag: U, removeMissingSlotMappings: $, revealEditor: E, rules: k, rulesWithMissingSlots: p, save: M, segmentGroupKey: P, selectedNode: j, selectedRule: A, selection: _, setConfiguringTag: J, setDraft: q, setListSort: ie, setMaterializationOffer: pe, setQuery: H, setSegmentGroupKey: ce, setSelection: ae, setView: Le, sortedVisibleRules: be, sourceSlots: se, sourceSlotsLoading: ee, updateMapping: ye, updateTag: xe, view: ke, visibleComponents: K, visibleRules: ge } = e;
  function de(O) {
    const N = h.nodes.find((ue) => ue.tagId === Number(O.sourceTagId)), I = h.nodes.find((ue) => ue.tagId === Number(O.derivedTagId));
    return (N == null ? void 0 : N.segmentGroupKey) === (I == null ? void 0 : I.segmentGroupKey) ? N.segmentGroupKey : "cross-group";
  }
  function V() {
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
          onClick: () => q(null),
          className: "rounded-md px-2 py-1 text-secondary hover:bg-muted/40 hover:text-foreground",
          "aria-label": "Close rule editor"
        }, "×")
      ]),
      r("div", { key: "tags", className: "space-y-3" }, [
        r("div", { key: "source", className: "space-y-2" }, [
          r("label", { key: "field", className: "space-y-1 text-xs text-secondary" }, [
            r("span", { key: "label" }, "Source tag (specific)"),
            r(pr, {
              key: "selector",
              entityType: "tag",
              value: d.sourceTagId,
              selectedDisplay: "input",
              selectedLabel: d.sourceTagName || void 0,
              onChange: (O, N) => xe("source", O, N == null ? void 0 : N.label),
              disabled: n,
              placeholder: "Find a source tag…",
              inputClassName: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground",
              creatable: !1,
              allowCreate: !1
            })
          ]),
          d.sourceTagId && !ee && se.length === 0 ? r("div", {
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
            r(pr, {
              key: "selector",
              entityType: "tag",
              value: d.derivedTagId,
              selectedDisplay: "input",
              selectedLabel: d.derivedTagName || void 0,
              onChange: (O, N) => xe("derived", O, N == null ? void 0 : N.label),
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
            disabled: n || d.slotMappings.some((O) => !O.sourceSlotDefinitionId || !O.derivedSlotDefinitionId) || Gr(se, d.slotMappings, -1, "sourceSlotDefinitionId").length === 0 || Gr(s, d.slotMappings, -1, "derivedSlotDefinitionId").length === 0,
            onClick: () => q((O) => ({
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
          ...d.slotMappings.map((O, N) => r("div", { key: N, className: "flex items-center gap-2" }, [
            r("select", {
              key: "source",
              value: O.sourceSlotDefinitionId,
              disabled: n,
              onChange: (I) => ye(N, "sourceSlotDefinitionId", I.target.value),
              className: "min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-sm",
              "aria-label": `Source slot mapping ${N + 1}`
            }, [r("option", { key: "none", value: "" }, "Source slot…"), ...Gr(se, d.slotMappings, N, "sourceSlotDefinitionId").map((I) => r("option", { key: I.id, value: I.id }, Mt(I)))]),
            r("span", { key: "arrow", className: "self-center text-secondary" }, "→"),
            r("select", {
              key: "derived",
              value: O.derivedSlotDefinitionId,
              disabled: n,
              onChange: (I) => ye(N, "derivedSlotDefinitionId", I.target.value),
              className: "min-w-0 flex-1 rounded-md border border-border bg-surface px-2 py-1.5 text-sm",
              "aria-label": `Derived slot mapping ${N + 1}`
            }, [r("option", { key: "none", value: "" }, "Derived slot…"), ...Gr(s, d.slotMappings, N, "derivedSlotDefinitionId").map((I) => r("option", { key: I.id, value: I.id }, Mt(I)))]),
            r("button", {
              key: "remove",
              type: "button",
              disabled: n,
              onClick: () => q((I) => ({
                ...I,
                slotMappings: I.slotMappings.filter((ue, Ie) => Ie !== N)
              })),
              className: `${o} shrink-0 text-red-300`,
              "aria-label": `Remove performer slot mapping ${N + 1}`,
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
        r("button", { key: "cancel", type: "button", disabled: n, onClick: () => q(null), className: o }, "Cancel")
      ])
    ]);
  }
  function F(O, N, I) {
    const ue = I ? "Deleted slot" : N || "Unnamed slot";
    return r("span", { key: O, className: `truncate ${I ? "italic text-amber-300" : "text-foreground"}`, title: ue }, ue);
  }
  function R() {
    if (p.length === 0) return null;
    const O = p.length;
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
        p.map((N) => r("li", { key: N.id }, r("button", {
          type: "button",
          disabled: d != null,
          onClick: () => {
            H(""), ce("all"), Le("list"), ae({ type: "rule", id: N.id });
          },
          className: "rounded-full border border-amber-500/40 px-2.5 py-0.5 text-xs text-foreground hover:bg-amber-500/15 disabled:opacity-50"
        }, [
          `${N.sourceTagName} → ${N.derivedTagName}`,
          r(
            "span",
            { key: "count", className: "ml-1.5 text-secondary" },
            `· ${N.slotMappings.filter(Xr).length} missing`
          )
        ])))
      )
    ]);
  }
  function C() {
    if (j) {
      const I = ge.filter((te) => Number(te.derivedTagId) === j.tagId), ue = ge.filter((te) => Number(te.sourceTagId) === j.tagId), Ie = (te, v, D) => r("div", {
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
            onClick: () => y(te),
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
          r("div", { key: "group", className: "text-xs font-medium text-accent" }, j.segmentGroupName),
          r("h3", { key: "name", className: "mt-1 text-lg font-semibold text-foreground" }, j.name),
          r(
            "p",
            { key: "counts", className: "mt-1 text-xs text-secondary" },
            `${j.incomingRuleCount} incoming · ${j.outgoingRuleCount} outgoing`
          )
        ]),
        r("button", {
          key: "configure-tag",
          type: "button",
          disabled: n || d != null,
          onClick: (te) => J({
            tagId: j.tagId,
            tagName: j.name,
            trigger: te.currentTarget
          }),
          className: "w-full rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground hover:border-accent/60 hover:bg-muted/40 disabled:opacity-50"
        }, "Configure tag"),
        ue.length ? r("button", {
          key: "materialize-outgoing",
          type: "button",
          disabled: n || d != null,
          onClick: () => w(j, ue),
          className: "w-full rounded-md border border-accent bg-accent/15 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
        }, `Materialize outgoing (${ue.length})`) : null,
        ue.length ? r("div", { key: "outgoing", className: "space-y-2" }, [
          r("h4", { key: "title", className: "text-xs font-semibold uppercase tracking-wide text-secondary" }, "Outgoing rules"),
          ...ue.map((te) => Ie(te, "Derives", !0))
        ]) : null,
        I.length ? r("details", {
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
              I.length
            )
          ]),
          r(
            "div",
            { key: "rules", className: "space-y-2 border-t border-border p-2" },
            I.map((te) => Ie(te, "Derived by", !1))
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
    const O = h.nodes.find((I) => I.tagId === Number(A.sourceTagId)), N = h.nodes.find((I) => I.tagId === Number(A.derivedTagId));
    return r("div", { key: "rule-details", className: "space-y-4 p-4" }, [
      r("div", { key: "identity" }, [
        r("div", { key: "groups", className: "flex flex-wrap items-center gap-1 text-xs text-accent" }, [
          r("span", { key: "source" }, (O == null ? void 0 : O.segmentGroupName) || "Ungrouped"),
          (O == null ? void 0 : O.segmentGroupKey) !== (N == null ? void 0 : N.segmentGroupKey) ? r("span", { key: "derived" }, `→ ${(N == null ? void 0 : N.segmentGroupName) || "Ungrouped"}`) : null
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
            onClick: () => y(A, x),
            className: "rounded-md border border-accent bg-accent/20 px-3 py-1.5 text-sm font-medium text-foreground disabled:opacity-50"
          }, "Materialize now"),
          r("button", {
            key: "later",
            type: "button",
            disabled: n,
            onClick: () => pe(null),
            className: o
          }, "Later")
        ])
      ]) : null,
      r("div", { key: "mappings", className: "space-y-2" }, [
        r("h4", { key: "title", className: "text-sm font-medium text-foreground" }, "Performer slot mappings"),
        A.slotMappings.length === 0 ? r("p", { key: "empty", className: "text-xs text-secondary" }, "No performer slots are copied.") : A.slotMappings.map((I, ue) => r("div", {
          key: `${I.sourceSlotDefinitionId}:${I.derivedSlotDefinitionId}`,
          className: "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-md border border-border bg-card p-2 text-xs"
        }, [
          F("source", I.sourceSlotLabel, I.sourceSlotMissing),
          r("span", { key: "arrow", className: "text-secondary" }, "→"),
          F("derived", I.derivedSlotLabel, I.derivedSlotMissing)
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
          onClick: () => y(A),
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
    if (K.length === 0)
      return r("p", {
        className: "grid min-h-[26rem] place-items-center p-8 text-center text-sm text-secondary",
        role: "status"
      }, X ? "No derivation relationships match your search." : "No derivation rules.");
    const O = j == null ? void 0 : j.tagId, N = /* @__PURE__ */ new Set();
    return j && (N.add(j.tagId), g.connections.forEach((I) => {
      (I.sourceTagId === j.tagId || I.derivedTagId === j.tagId) && (N.add(I.sourceTagId), N.add(I.derivedTagId));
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
        ...g.groups.map((I) => r("div", {
          key: `group:${I.componentId}:${I.key}`,
          className: `absolute rounded-xl border ${P === I.key ? "border-accent/60 bg-accent/5" : "border-border bg-surface/75"}`,
          style: {
            left: `${I.x}px`,
            top: `${I.y}px`,
            width: `${I.width}px`,
            height: `${I.height}px`
          }
        }, r("div", {
          className: "absolute left-3 top-2 max-w-[16rem] truncate text-[11px] font-semibold uppercase tracking-wide text-secondary",
          title: I.name
        }, I.name))),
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
          ...g.connections.map((I) => {
            const ue = O === I.sourceTagId || O === I.derivedTagId, Ie = j != null, te = ue ? "var(--color-accent)" : "var(--color-secondary)";
            return r("path", {
              key: `${I.id}:visible`,
              d: I.path,
              fill: "none",
              stroke: te,
              strokeWidth: ue ? 2.5 : 1.5,
              opacity: Ie && !ue ? 0.2 : 0.7,
              markerEnd: `url(#${t})`
            });
          })
        ]),
        ...g.nodes.map((I) => {
          const ue = !X || I.name.toLocaleLowerCase().includes(X), Ie = j != null, te = N.has(I.tagId), v = (j == null ? void 0 : j.tagId) === I.tagId;
          return r("button", {
            key: `node:${I.tagId}`,
            type: "button",
            onClick: () => ae({ type: "node", id: I.tagId }),
            className: `absolute z-20 overflow-hidden rounded-lg border px-3 py-2 text-left shadow-sm transition ${v ? "border-accent bg-accent/15 ring-2 ring-accent/25" : te ? "border-accent/70 bg-card" : "border-border bg-card hover:border-accent/60 hover:bg-muted/30"}`,
            style: {
              left: `${I.x}px`,
              top: `${I.y}px`,
              width: `${I.width}px`,
              height: `${I.height}px`,
              opacity: !ue || Ie && !te ? 0.62 : 1
            },
            title: `${I.name} — ${I.segmentGroupName}`,
            "aria-label": `${I.name}, ${I.incomingRuleCount} incoming and ${I.outgoingRuleCount} outgoing derivation rules`
          }, [
            r("span", { key: "name", className: "block truncate text-sm font-medium text-foreground" }, I.name),
            r("span", { key: "counts", className: "mt-1 flex items-center gap-2 text-[11px] text-secondary" }, [
              r("span", { key: "in" }, `${I.incomingRuleCount} in`),
              r("span", { key: "arrow", "aria-hidden": "true" }, "→"),
              r("span", { key: "out" }, `${I.outgoingRuleCount} out`)
            ])
          ]);
        }),
        ...g.connections.filter((I) => I.rules.length > 1).map((I) => {
          const ue = g.nodes.find((te) => te.tagId === I.sourceTagId), Ie = g.nodes.find((te) => te.tagId === I.derivedTagId);
          return r("div", {
            key: `bundle:${I.id}`,
            className: "pointer-events-none absolute z-20 rounded-full border border-amber-500/40 bg-surface px-2 py-0.5 text-[10px] font-medium text-amber-200 shadow",
            style: {
              left: `${(ue.x + ue.width + Ie.x) / 2 - 24}px`,
              top: `${(ue.y + ue.height / 2 + Ie.y + Ie.height / 2) / 2 - 10}px`
            },
            "aria-label": `${I.rules.length} rules connect ${I.rules[0].sourceTagName} to ${I.rules[0].derivedTagName}`
          }, `${I.rules.length} rules`);
        })
      ])
    ]);
  }
  function B() {
    if (K.length === 0)
      return r(
        "p",
        { className: "p-8 text-center text-sm text-secondary", role: "status" },
        X ? "No derivation relationships match your search." : "No derivation rules."
      );
    const O = /* @__PURE__ */ new Map();
    be.forEach((I) => {
      const ue = de(I);
      O.has(ue) || O.set(ue, []), O.get(ue).push(I);
    });
    const N = [
      ...h.segmentGroups.map((I) => I.key),
      "cross-group"
    ].filter((I) => O.has(I));
    return r("div", { className: "overflow-auto", style: { maxHeight: "42rem" } }, N.map((I) => {
      const ue = h.segmentGroups.find((v) => v.key === I), Ie = I === "cross-group" ? "Cross-group relationships" : (ue == null ? void 0 : ue.name) || "Ungrouped", te = O.get(I);
      return r("section", { key: I, "aria-label": Ie }, [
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
            onClick: () => ae({ type: "rule", id: v.id }),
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
          q(b()), ae(null), E();
        },
        className: "rounded-md border border-accent bg-accent/15 px-3 py-2 text-sm font-medium text-foreground hover:bg-accent/25 disabled:opacity-50"
      }, "Add rule")
    ]),
    R(),
    r("div", { key: "toolbar", className: "flex flex-wrap items-end gap-3 border-b border-border bg-card/40 p-3" }, [
      r("label", { key: "search", className: "min-w-[13rem] flex-1 space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Search"),
        r("input", {
          key: "input",
          type: "search",
          value: Y,
          onChange: (O) => {
            H(O.target.value), ae(null);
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
          value: P,
          disabled: d != null,
          onChange: (O) => {
            ce(O.target.value), ae(null), q(null);
          },
          "aria-label": "Segment group",
          className: "w-full rounded-md border border-border bg-surface px-3 py-2 text-sm text-foreground disabled:opacity-50"
        }, [
          r("option", { key: "all", value: "all" }, "All Segment groups"),
          ...h.segmentGroups.map((O) => r("option", { key: O.key, value: O.key }, O.name))
        ])
      ]),
      ke === "list" ? r("label", { key: "sort", className: "min-w-[10rem] space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Sort"),
        r("select", {
          key: "select",
          value: f,
          onChange: (O) => ie(O.target.value),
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
        ].map(([O, N]) => r("button", {
          key: O,
          type: "button",
          onClick: () => {
            Le(O), O === "graph" && (_ == null ? void 0 : _.type) === "rule" && ae(null);
          },
          "aria-pressed": ke === O,
          className: `rounded px-3 py-1.5 text-sm font-medium ${ke === O ? "bg-accent/20 text-foreground" : "text-secondary hover:text-foreground"}`
        }, N))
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
        ke === "graph" ? S() : B()
      ),
      r("aside", {
        key: "details",
        className: "min-w-0 overflow-auto bg-surface",
        style: { maxHeight: "42rem" },
        "aria-label": "Rule details"
      }, [
        r("div", { key: "heading", className: "border-b border-border px-4 py-3 text-sm font-semibold text-foreground" }, "Rule details"),
        d ? V() : C()
      ])
    ])),
    r("div", { key: "footer", className: "flex flex-wrap items-center justify-end gap-2 border-t border-border px-4 py-3" }, [
      L ? r("p", { key: "message", role: "status", className: "text-sm text-secondary" }, L) : null
    ]),
    i ? r(ri, {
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
function Dm({ segmentGroups: e = [], onSegmentGroupsChanged: t }) {
  const n = () => ({
    ruleId: null,
    sourceTagId: null,
    sourceTagName: "",
    derivedTagId: null,
    derivedTagName: "",
    slotMappings: []
  }), [o, i] = G([]), [a, s] = G(null), [l, d] = G([]), [c, u] = G([]), [m, b] = G(!1), [h, g] = G(!1), [f, x] = G(!1), [w, y] = G(""), [L, X] = G(""), [Y, U] = G("graph"), [$, E] = G("all"), [k, p] = G(null), [M, P] = G("relationship"), [j, A] = G(null), [_, J] = G(null), q = me(null), ie = me(null), pe = Xa().replace(/:/g, "");
  function H() {
    requestAnimationFrame(() => {
      var v;
      return (v = q.current) == null ? void 0 : v.scrollIntoView({ block: "nearest" });
    });
  }
  async function ce(v) {
    const D = await oe("/derivation-rules", v ? { signal: v } : void 0);
    i(D || []);
  }
  ve(() => {
    const v = new AbortController();
    return ce(v.signal).catch((D) => {
      D.name !== "AbortError" && y(D.message || "Unable to load derived segment rules.");
    }), () => v.abort();
  }, []), ve(() => {
    const v = new AbortController();
    return a != null && a.sourceTagId ? (b(!0), oe(`/slot-definitions/${a.sourceTagId}`, { signal: v.signal }).then((D) => d(D.definitions || [])).catch((D) => {
      D.name !== "AbortError" && d([]);
    }).finally(() => {
      v.signal.aborted || b(!1);
    })) : (d([]), b(!1)), a != null && a.derivedTagId ? (g(!0), oe(`/slot-definitions/${a.derivedTagId}`, { signal: v.signal }).then((D) => u(D.definitions || [])).catch((D) => {
      D.name !== "AbortError" && u([]);
    }).finally(() => {
      v.signal.aborted || g(!1);
    })) : (u([]), g(!1)), () => v.abort();
  }, [a == null ? void 0 : a.sourceTagId, a == null ? void 0 : a.derivedTagId]), ve(() => {
    if (!(a != null && a.sourceTagId) || !(a != null && a.derivedTagId) || Cs(a) || m || h)
      return;
    const v = `${a.sourceTagId}:${a.derivedTagId}`;
    ie.current !== v && (ie.current = v, s((D) => !D || Number(D.sourceTagId) !== Number(a.sourceTagId) || Number(D.derivedTagId) !== Number(a.derivedTagId) ? D : Mc(D, l, c)));
  }, [
    a == null ? void 0 : a.saved,
    a == null ? void 0 : a.sourceTagId,
    a == null ? void 0 : a.derivedTagId,
    l,
    c,
    m,
    h
  ]);
  function ae(v, D = !1) {
    D || p({ type: "rule", id: v.id }), ie.current = null, d([]), u([]), b(!0), g(!0);
    const ne = v.slotMappings.filter((le) => !Xr(le)).map((le) => ({
      sourceSlotDefinitionId: le.sourceSlotDefinitionId,
      derivedSlotDefinitionId: le.derivedSlotDefinitionId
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
    }), y(""), H();
  }
  function Le(v, D, ne = "") {
    ie.current = null, v === "source" ? (d([]), b(D != null)) : (u([]), g(D != null)), s((le) => Em(le, v, D, ne));
  }
  async function be(v) {
    ie.current = null;
    const D = [ce(), t == null ? void 0 : t()];
    return v.draftKind === "source" ? (b(!0), D.push(oe(`/slot-definitions/${v.tagId}`).then((ne) => d(ne.definitions || [])).finally(() => b(!1)))) : v.draftKind === "derived" && (g(!0), D.push(oe(`/slot-definitions/${v.tagId}`).then((ne) => u(ne.definitions || [])).finally(() => g(!1)))), Promise.all(D);
  }
  function se(v, D, ne) {
    s((le) => ({
      ...le,
      slotMappings: le.slotMappings.map((Q, Fe) => Fe === v ? { ...Q, [D]: ne } : Q)
    }));
  }
  async function ee() {
    if (!(a != null && a.sourceTagId) || !(a != null && a.derivedTagId)) return;
    const v = ga(a, o);
    if (v) {
      y(v.message);
      return;
    }
    if (a.slotMappings.some((D) => !D.sourceSlotDefinitionId || !D.derivedSlotDefinitionId)) {
      y("Complete or remove every performer slot mapping before saving.");
      return;
    }
    x(!0), y(a.ruleId == null ? "Saving derived segment rule…" : "Previewing materializations that must be removed…");
    try {
      let D = null;
      if (a.ruleId != null) {
        const le = await oe(
          `/derivation-rules/${a.ruleId}/deletion/preview`,
          { method: "POST" }
        );
        if (!window.confirm(
          `Saving this rule removes its existing materializations.

Deleted segments: ${le.deletedSegmentCount}
Removed lineage edges: ${le.removedEdgeCount}
Shared derived segments retained: ${le.retainedSharedSegmentCount}

Continue saving?`
        )) return;
        D = le.fingerprint;
      }
      y("Saving derived segment rule…");
      const ne = await oe("/derivation-rules", {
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
      if (await ce(), p(Y === "graph" ? { type: "node", id: Number(ne.sourceTagId) } : { type: "rule", id: ne.id }), s(null), a.ruleId == null)
        try {
          const le = await oe(
            `/derivation-rules/${ne.id}/materialization/preview`,
            { method: "POST" }
          );
          A(
            le.createCount + le.linkCount > 0 ? le : null
          ), y(le.createCount + le.linkCount > 0 ? "Rule saved. Its pending derivations can be materialized now or later." : "Derived segment rule saved; every applicable derivation is already materialized.");
        } catch {
          A(null), y("Rule saved. Pending derivations can be materialized from the rule later.");
        }
      else
        A(null), y("Derived segment rule saved. Previous materializations were removed.");
    } catch (D) {
      y(D.message || "Unable to save derived segment rule.");
    } finally {
      x(!1);
    }
  }
  async function ye() {
    x(!0), y("Removing mappings to deleted performer slots…");
    try {
      const v = await oe("/derivation-rules/missing-slot-mappings/remove", { method: "POST" });
      await ce();
      const D = Number(v == null ? void 0 : v.repairedRuleCount) || 0;
      y(D === 0 ? "No derivation rule maps a deleted performer slot." : `Removed mappings to deleted performer slots from ${D} derivation rule${D === 1 ? "" : "s"}.`);
    } catch (v) {
      y(v.message || "Unable to remove mappings to deleted performer slots.");
    } finally {
      x(!1);
    }
  }
  async function xe(v) {
    x(!0), y("Previewing rule deletion…");
    try {
      const D = await oe(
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
      await oe(`/derivation-rules/${v.id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(ne),
          fingerprint: D.fingerprint
        })
      }), Qe(ne), await ce(), (a == null ? void 0 : a.ruleId) === v.id && s(null), (k == null ? void 0 : k.type) === "rule" && k.id === v.id && p(null), (j == null ? void 0 : j.ruleId) === v.id && A(null), y(`Rule deleted with ${D.deletedSegmentCount} exclusively derived segment${D.deletedSegmentCount === 1 ? "" : "s"}.`);
    } catch (D) {
      y(D.message || "Unable to delete derived segment rule.");
    } finally {
      x(!1);
    }
  }
  async function ke(v, D = null) {
    const ne = D || await oe(
      `/derivation-rules/${v.id}/materialization/preview`,
      { method: "POST" }
    );
    if (ne.createCount + ne.linkCount === 0)
      return { createdCount: 0, linkedCount: 0 };
    const le = `derivation-rule-materialize:${v.id}:${ne.fingerprint}`, Q = await oe(`/derivation-rules/${v.id}/materialize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        operationId: Ye(le),
        fingerprint: ne.fingerprint
      })
    });
    return Qe(le), Q;
  }
  async function K(v, D = null) {
    x(!0), y("Finding pending derivations…");
    try {
      const ne = await ke(v, D);
      if (A(null), await ce(), ne.createdCount + ne.linkedCount === 0) {
        y("Every applicable derivation is already materialized.");
        return;
      }
      y(
        `${ne.createdCount} derived segment${ne.createdCount === 1 ? "" : "s"} created and ${ne.linkedCount} existing segment${ne.linkedCount === 1 ? "" : "s"} linked.`
      );
    } catch (ne) {
      y(ne.message || "Unable to materialize pending derivations.");
    } finally {
      x(!1);
    }
  }
  async function ge(v, D) {
    if (D.length === 0) return;
    x(!0), y(`Finding pending derivations from ${v.name}…`);
    let ne = 0, le = 0;
    try {
      for (const Q of D) {
        const Fe = await ke(Q);
        ne += Fe.createdCount, le += Fe.linkedCount;
      }
      A(null), await ce(), y(ne + le === 0 ? `Every outgoing derivation from ${v.name} is already materialized.` : `${ne} derived segment${ne === 1 ? "" : "s"} created and ${le} existing segment${le === 1 ? "" : "s"} linked from ${v.name}.`);
    } catch (Q) {
      await ce().catch(() => {
      }), y(Q.message || `Unable to materialize derivations from ${v.name}.`);
    } finally {
      x(!1);
    }
  }
  const de = ga(a, o), V = We(() => Am(o), [o]), F = We(
    () => Cm(o, e),
    [o, e]
  ), R = L.trim().toLocaleLowerCase(), S = F.components.filter((v) => $ === "all" || v.segmentGroupKeys.includes($)).filter((v) => !R || v.nodes.some((D) => D.name.toLocaleLowerCase().includes(R))), B = S.flatMap((v) => v.rules), O = new Set(
    S.flatMap((v) => v.nodes.map((D) => D.tagId))
  ), N = We(
    () => Tm(S),
    [S]
  ), I = Y === "list" ? Rm(
    k,
    B,
    R.length > 0
  ) : null, ue = (k == null ? void 0 : k.type) === "node" && F.nodes.find((v) => v.tagId === k.id && O.has(v.tagId)) || null, Ie = [...B].sort((v, D) => M === "source" ? wt(v.sourceTagName, D.sourceTagName) || wt(v.derivedTagName, D.derivedTagName) : M === "target" ? wt(v.derivedTagName, D.derivedTagName) || wt(v.sourceTagName, D.sourceTagName) : M === "materialized" ? (Number(D.edgeCount) || 0) - (Number(v.edgeCount) || 0) || wt(v.sourceTagName, D.sourceTagName) : wt(
    `${v.sourceTagName} ${v.derivedTagName}`,
    `${D.sourceTagName} ${D.derivedTagName}`
  ));
  return r(Mm, {
    arrowMarkerId: pe,
    busy: f,
    buttonClass: "rounded-md border border-border bg-card px-3 py-1.5 text-sm font-medium hover:bg-muted/40 disabled:opacity-50",
    configuringTag: _,
    deleteRule: xe,
    derivedSlots: c,
    derivedSlotsLoading: h,
    draft: a,
    draftIssue: de,
    editRule: ae,
    editorRef: q,
    emptyDraft: n,
    graph: F,
    layout: N,
    listSort: M,
    materializationOffer: j,
    materializeOutgoingRules: ge,
    materializeRule: K,
    message: w,
    normalizedQuery: R,
    query: L,
    refreshConfiguredTag: be,
    removeMissingSlotMappings: ye,
    revealEditor: H,
    rules: o,
    rulesWithMissingSlots: V,
    save: ee,
    segmentGroupKey: $,
    selectedNode: ue,
    selectedRule: I,
    selection: k,
    setConfiguringTag: J,
    setDraft: s,
    setListSort: P,
    setMaterializationOffer: A,
    setQuery: X,
    setSegmentGroupKey: E,
    setSelection: p,
    setView: U,
    sortedVisibleRules: Ie,
    sourceSlots: l,
    sourceSlotsLoading: m,
    updateMapping: se,
    updateTag: Le,
    view: Y,
    visibleComponents: S,
    visibleRules: B
  });
}
function Om() {
  const [e, t] = G(Fa), n = [
    ["smallSeekTime", "Small seek (seconds)", 0.1, 60, 0.5],
    ["mediumSeekTime", "Medium seek (seconds)", 0.1, 120, 0.5],
    ["longSeekTime", "Long seek (seconds)", 1, 300, 1],
    ["smallFrameStep", "Small frame step (frames)", 1, 30, 1],
    ["mediumFrameStep", "Medium frame step (frames)", 1, 120, 1],
    ["longFrameStep", "Long frame step (frames)", 1, 300, 1]
  ];
  function o(a, s) {
    t((l) => qi({ ...l, [a]: s }));
  }
  function i() {
    t(qi(Ko));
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
function Pm({ active: e, segmentGroups: t, onSegmentGroupsChanged: n }) {
  const [o, i] = G([]), [a, s] = G(!1), [l, d] = G(!1), [c, u] = G(""), [m, b] = G(""), [h, g] = G("all"), [f, x] = G(() => /* @__PURE__ */ new Set()), [w, y] = G(null);
  ve(() => {
    if (!e || a) return;
    const A = new AbortController();
    return d(!0), u(""), oe("/slot-definitions", { signal: A.signal }).then((_) => {
      i(_ || []), s(!0);
    }).catch((_) => {
      _.name !== "AbortError" && u(_.message || "Unable to load performer slot definitions.");
    }).finally(() => {
      A.signal.aborted || d(!1);
    }), () => A.abort();
  }, [e, a]);
  async function L() {
    d(!0), u("");
    try {
      const A = await oe("/slot-definitions");
      i(A || []), s(!0);
    } catch (A) {
      u(A.message || "Unable to load performer slot definitions.");
    } finally {
      d(!1);
    }
  }
  async function X() {
    const [A] = await Promise.all([
      oe("/slot-definitions"),
      n == null ? void 0 : n()
    ]);
    i(A || []), s(!0), u("");
  }
  function Y() {
    const A = w == null ? void 0 : w.trigger;
    y(null), requestAnimationFrame(() => {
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
    () => Nm(t, o),
    [t, o]
  ), E = We(
    () => Im($, m, h),
    [$, m, h]
  ), k = $.flatMap((A) => A.tags), p = k.filter((A) => A.definitions.length > 0).length, M = k.length - p, P = [
    ["all", "All"],
    ["with", "With slots"],
    ["without", "Without slots"]
  ], j = "rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-secondary hover:border-accent/60 hover:text-foreground";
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
        `${k.length} tags · ${p} with slots · ${M} without slots`
      ) : null
    ]),
    r("div", { key: "toolbar", className: "flex flex-wrap items-end gap-3 rounded-lg border border-border bg-surface p-3" }, [
      r("label", { key: "search", className: "min-w-[16rem] flex-1 space-y-1 text-xs text-secondary" }, [
        r("span", { key: "label" }, "Search"),
        r("input", {
          key: "input",
          type: "search",
          value: m,
          onChange: (A) => b(A.target.value),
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
          P.map(([A, _]) => r("button", {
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
          className: j
        }, "Expand all"),
        r("button", {
          key: "collapse",
          type: "button",
          onClick: () => x(new Set($.map((A) => A.overviewKey))),
          className: j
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
        onClick: L,
        className: "rounded-md border border-destructive/50 px-3 py-1.5 text-xs font-medium disabled:opacity-50"
      }, "Retry")
    ]) : null,
    a && E.length === 0 ? r(
      "p",
      { key: "empty", role: "status", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" },
      "No tags match the current search and coverage filter."
    ) : null,
    a ? r("div", { key: "groups", className: "space-y-3" }, E.map((A) => {
      const _ = f.has(A.overviewKey), J = A.tags.filter((q) => q.definitions.length > 0).length;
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
          A.tags.map((q) => r("li", {
            key: q.tagId,
            className: "flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-start"
          }, [
            r("div", {
              key: "tag",
              className: "min-w-0",
              style: { width: "14rem", flexShrink: 0 }
            }, [
              r("span", { key: "name", className: "block truncate text-sm font-medium text-foreground", title: q.tagName }, q.tagName),
              q.allowSamePerformerInMultipleSlots ? r(
                "span",
                { key: "duplicates", className: "mt-1 inline-flex rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[11px] text-accent" },
                "Allow same performer"
              ) : null
            ]),
            q.definitions.length === 0 ? r("span", {
              key: "empty",
              className: "text-sm text-secondary",
              style: { width: "100%", maxWidth: "32rem", flexShrink: 1 }
            }, "No performer slots") : r("ul", {
              key: "slots",
              "aria-label": `Performer slots for ${q.tagName}`,
              className: "grid min-w-0 gap-2",
              style: { width: "100%", maxWidth: "32rem", flexShrink: 1 }
            }, q.definitions.map((ie) => r("li", {
              key: ie.id,
              className: "flex w-full flex-wrap items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs"
            }, [
              r("span", { key: "label", className: "font-medium text-foreground" }, Mt(ie)),
              ...(ie.genderHints || []).map((pe) => r("span", {
                key: pe,
                className: "rounded-full bg-muted/50 px-1.5 py-0.5 text-[10px] text-secondary"
              }, to(pe)))
            ]))),
            r("button", {
              key: "edit",
              type: "button",
              onClick: (ie) => y({
                tagId: q.tagId,
                tagName: q.tagName,
                trigger: ie.currentTarget
              }),
              "aria-label": `Edit performer slots for ${q.tagName}`,
              className: `${j} self-start`,
              style: { marginLeft: "auto", flexShrink: 0 }
            }, "Edit")
          ]))
        )
      ]);
    })) : null,
    w ? r(ri, {
      key: `performer-slots-configure:${w.tagId}`,
      tagId: w.tagId,
      tagName: w.tagName,
      onSaved: X,
      onClose: Y
    }) : null
  ]);
}
function Lm({ onNavigate: e, profile: t, onProfileChange: n }) {
  const [o, i] = G("general"), [a, s] = G([]), [l, d] = G(!1), [c, u] = G(""), [m, b] = G(Aa), [h, g] = G(null), [f, x] = G(!1), w = $d(t), y = w.map(([$]) => $);
  ve(() => {
    y.includes(o) || i(y[0] || "general");
  }, [t.effectiveMode]);
  async function L($) {
    const E = await oe("/segment-groups", $ ? { signal: $ } : void 0);
    s(E || []);
  }
  ve(() => {
    const $ = new AbortController();
    return L($.signal).catch((E) => {
      E.name !== "AbortError" && u(E.message || "Unable to load tag groups.");
    }), () => $.abort();
  }, []), ve(() => {
    const $ = new AbortController();
    return ms($.signal).then((E) => g(E.playOnSelect)).catch((E) => {
      E.name !== "AbortError" && u(E.message || "Unable to load playback settings.");
    }), () => $.abort();
  }, []);
  async function X($) {
    const E = h;
    g($), x(!0), u("");
    try {
      g((await iu({ playOnSelect: $ })).playOnSelect);
    } catch (k) {
      g(E), u(k.message || "Unable to save playback settings.");
    } finally {
      x(!1);
    }
  }
  async function Y($) {
    if ($ !== t.requestedMode) {
      d(!0), u("");
      try {
        const E = await oe(
          `/preferences/transition?mode=${encodeURIComponent($)}`
        );
        let k = !1, p = null, M = null, P = null, j = !1;
        if (t.requestedMode === "basic" && $ === "full") {
          if (!window.confirm(Ed(
            E.recyclingBinCount,
            E.protectedRecyclingBinCount
          )))
            return;
          j = !0, E.recyclingBinCount > 0 && (k = !0, P = E.recyclingBinFingerprint, p = `mode-switch-empty-bin:${P}`, M = Ye(p));
        }
        let A = !1;
        if (t.requestedMode === "full" && $ === "basic") {
          if (!window.confirm(Rd(
            E.extensionOwnedSegmentCount
          )))
            return;
          A = !0;
        }
        const _ = await oe("/preferences", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: $,
            confirmHiddenExtensionOwnedSegments: A,
            confirmBasicHistoryCleanup: j,
            emptyRecyclingBin: k,
            operationId: M,
            expectedRecyclingBinFingerprint: P
          })
        });
        p && Qe(p), n == null || n(Ga(_)), u("Workflow mode saved.");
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
    r("a", { key: "back", href: "/segment-studio", onClick: ($) => Ss($, e, U), className: "inline-flex text-sm font-medium text-accent hover:underline" }, "← Go back"),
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
      w.map(([$, E]) => r("button", {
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
      r(Om)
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
      r(Wu, {
        key: "selector",
        mode: t.legacyCompatibilityRequired ? t.effectiveMode : t.requestedMode,
        onModeChange: Y,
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
            Ma(E), b(E);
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
          disabled: h == null || f,
          onChange: ($) => X($.target.checked),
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
    y.includes("derivation") ? r(
      "div",
      { key: "derivation-rules-panel", hidden: o !== "derivation" },
      r(Dm, {
        segmentGroups: a,
        onSegmentGroupsChanged: () => L()
      })
    ) : null,
    y.includes("performer-slots") ? r(
      "div",
      { key: "performer-slots-panel", hidden: o !== "performer-slots" },
      r(Pm, {
        active: o === "performer-slots",
        segmentGroups: a,
        onSegmentGroupsChanged: () => L()
      })
    ) : null,
    c ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, c) : null
  ]);
}
function jm({ item: e, selected: t, busy: n, onSelect: o, onRestore: i, onPurge: a }) {
  var h;
  const s = [...e.slots || []].sort((g, f) => g.sortOrder - f.sortOrder || String(g.slotDefinitionId).localeCompare(String(f.slotDefinitionId))), l = [...new Map(s.map((g) => [
    g.performerId,
    { id: g.performerId, name: g.performerName }
  ])).values()], d = s.map((g) => ({
    slotDefinitionId: g.slotDefinitionId,
    label: Mt(g),
    performer: { id: g.performerId, name: g.performerName }
  })), c = ((h = e.activity) == null ? void 0 : h.name) || "Tag segment", u = e.endSec == null ? `${Ai(e.startSec)} → end` : Ai(e.startSec, e.endSec), m = `${Ge(e.startSec)} to ${e.endSec == null ? "end of video" : Ge(e.endSec)}`, b = e.reviewState === "rejected" && !e.published;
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
      r(kl, {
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
          href: qa(e),
          title: "Edit in Segment Studio",
          "aria-label": `Edit ${c}, ${m}, in Segment Studio`,
          className: "relative z-10 -my-1.5 -mr-1.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded text-secondary hover:bg-muted/40 hover:text-accent focus:outline-none focus:ring-2 focus:ring-accent"
        }, r(cr, { name: "pencil", className: "h-4 w-4" }))
      ]),
      r("a", {
        key: "video",
        href: qd(e),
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
    b ? r("div", { key: "footer", className: "relative z-10 flex items-center justify-end gap-3 border-t border-border px-2.5 py-1.5" }, [
      r("button", { key: "restore", type: "button", disabled: n, onClick: () => i(e), className: "text-xs font-semibold text-accent hover:underline disabled:opacity-50" }, "Restore"),
      r("button", { key: "purge", type: "button", disabled: n, onClick: () => a(e), className: "text-xs font-semibold text-red-400 hover:underline disabled:opacity-50" }, "Delete permanently")
    ]) : null
  ]);
}
function Fm({ item: e, index: t, count: n, onPrevious: o, onNext: i, onClose: a, onNavigate: s }) {
  if (!e) return null;
  const l = e.videoFile;
  return r("section", { "aria-label": "Selected segment player", className: "sticky top-2 z-20 mx-auto w-full max-w-2xl space-y-3 rounded-lg border border-border bg-surface p-3 shadow-lg" }, [
    l ? r("div", { key: "player", className: "aspect-video overflow-hidden rounded-md bg-black" }, r(ba, {
      streamUrl: `/api/stream/video/${e.videoId}`,
      posterUrl: `/api/stream/video/${e.videoId}/screenshot?seconds=${encodeURIComponent(e.startSec)}&v=${encodeURIComponent(e.videoUpdatedAt || "")}`,
      format: l.format,
      audioCodec: l.audioCodec,
      duration: l.duration,
      videoId: e.videoId,
      clip: { start: e.startSec, end: Wd(e), loop: !1 },
      autostart: !0,
      trackingEnabled: !1
    })) : r("p", { key: "missing", className: "p-6 text-center text-sm text-secondary" }, "This segment has no playable file."),
    r("div", { key: "controls", className: "flex flex-wrap items-center gap-2" }, [
      r("button", { key: "previous", type: "button", disabled: t <= 0, onClick: o, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Previous"),
      r("span", { key: "position", className: "text-xs text-secondary" }, `${t + 1} of ${n}`),
      r("button", { key: "next", type: "button", disabled: t < 0 || t >= n - 1, onClick: i, className: "rounded-md border border-border px-3 py-1.5 text-sm disabled:opacity-50" }, "Next"),
      r("button", { key: "close", type: "button", onClick: a, "aria-label": "Close segment preview", className: "ml-auto rounded-md border border-border px-3 py-1.5 text-sm hover:bg-muted/40" }, "Close preview"),
      r("a", { key: "edit", href: qa(e), className: "text-sm font-semibold text-accent hover:underline" }, "Edit segment")
    ])
  ]);
}
function fa({ onNavigate: e, profile: t }) {
  const n = We(() => {
    const ee = va("ext:com.midnightrider.segment-studio:segments");
    return ee ? {
      ...ur,
      defaultFilter: { ...ur.defaultFilter, ...ee.findFilter || {} },
      defaultObjectFilter: ee.objectFilter || {}
    } : ur;
  }, []), o = Sa(n), { objectFilter: i, setFilter: a, setObjectFilter: s } = o, l = _a(o.filter), [d, c] = G(null), [u, m] = G(""), [b, h] = G(0), [g, f] = G({ items: [], totalCount: 0, performerSlotsAvailable: !0 }), [x, w] = G(null), [y, L] = G(null), [X, Y] = G(0), [U, $] = G(""), [E, k] = G(!0), [p, M] = G(""), P = me(0), j = me({ key: null, total: 0 }), A = Pd(i, d), _ = A.slots !== void 0, J = _d(l, A), q = g.performerSlotsAvailable !== !1, ie = We(
    () => q ? [...Wi, Md(d, i, ic)] : Wi,
    [d, i, q]
  ), pe = JSON.stringify(J);
  ve(() => {
    const ee = new AbortController();
    return m(""), oe("/browse/roles", { signal: ee.signal }).then(c).catch((ye) => {
      ye.name !== "AbortError" && (ye.status === 403 ? (c([]), f((xe) => ({ ...xe, performerSlotsAvailable: !1 }))) : m(ye.message || "Unable to load performer slot roles."));
    }), () => ee.abort();
  }, [b]), ve(() => {
    A !== i && !_ && s(A);
  }, [A, i, _]), ve(() => {
    if (_) return;
    const ee = ++P.current, ye = new AbortController();
    k(!0), M("");
    const xe = `${X}:${Kd(J)}`, ke = Ud(j.current, xe, J);
    return oe("/browse/segments", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(ke ? { ...J, skipCount: ke } : J), signal: ye.signal }).then((K) => {
      if (ee !== P.current) return;
      const ge = zd(j.current, xe, K);
      if (j.current = ge.counted, ge.recount) {
        P.current++, Y((de) => de + 1);
        return;
      }
      f({ ...K, totalCount: ge.total });
    }).catch((K) => {
      if (!(ee !== P.current || K.name === "AbortError")) {
        if (K.status === 400 && K.message.includes("unrestricted performer read access")) {
          f((ge) => ({ ...ge, performerSlotsAvailable: !1 })), s(Hd(A)), $("Performer slot filters were cleared because performer details are unavailable.");
          return;
        }
        M(K.message);
      }
    }).finally(() => {
      ee === P.current && k(!1);
    }), () => {
      P.current++, ye.abort();
    };
  }, [pe, X, _]);
  const H = g.items.findIndex((ee) => ee.key === x), ce = g.items[H] || null;
  function ae(ee) {
    s(ee), a({ ...l, page: 1 });
  }
  function Le() {
    const ee = document.querySelector(`[data-segment-key="${x}"]`);
    w(null), requestAnimationFrame(() => ee == null ? void 0 : ee.focus());
  }
  async function be(ee) {
    var ke;
    if (!window.confirm("Restore this rejected segment to Cove? It will receive a new native ID.")) return;
    L(ee.key), $("");
    const ye = `browse-restore:${ee.itemId}:${ee.revision}`, xe = Ye(ye);
    try {
      const K = (ge = !1) => oe(`/bin/${ee.itemId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: xe,
          expectedRevision: ee.revision,
          discardMissingImage: ge
        })
      });
      try {
        await K(qo(ye));
      } catch (ge) {
        if (((ke = ge.payload) == null ? void 0 : ke.code) !== "missing-image" || !window.confirm(`${ge.message}

Continue and discard the missing image reference?`))
          throw ge;
        Wo(ye), await K(!0);
      }
      Qe(ye), x === ee.key && w(null), $("Segment restored to Cove."), Y((ge) => ge + 1);
    } catch (K) {
      $(K.message || "Unable to restore the segment."), K.status === 409 && Y((ge) => ge + 1);
    } finally {
      L(null);
    }
  }
  async function se(ee) {
    L(ee.key), $("");
    try {
      const ye = await oe(`/items/${ee.itemId}/delete/preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ expectedRevision: ee.revision })
      });
      if (!es(ye, $) || !gc(ye))
        return;
      const xe = `browse-dependency-delete:${ee.itemId}:${ye.fingerprint}`;
      await oe(`/items/${ee.itemId}/delete/execute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          operationId: Ye(xe),
          fingerprint: ye.fingerprint
        })
      }), Qe(xe), x === ee.key && w(null), $(`${ye.deletedSegmentCount} segment${ye.deletedSegmentCount === 1 ? "" : "s"} permanently deleted.`), Y((ke) => ke + 1);
    } catch (ye) {
      $(ye.message || "Unable to permanently delete the segment."), ye.status === 409 && Y((xe) => xe + 1);
    } finally {
      L(null);
    }
  }
  return r("div", { className: "w-full space-y-5" }, [
    r(ni, {
      key: "tabs",
      active: "segments",
      onNavigate: e,
      profile: t
    }),
    r(xa, {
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
      error: p ? new Error(p) : null,
      onRetry: () => Y((ee) => ee + 1),
      sortOptions: Ad,
      displayMode: "grid",
      availableDisplayModes: ["grid"],
      criteriaDefinitions: ie,
      objectFilter: A,
      supportsFilterExpressions: !0,
      onObjectFilterChange: ae,
      searchPlaceholder: "Search segments..."
    }, [
      r(Fm, { key: "player", item: ce, index: H, count: g.items.length, onPrevious: () => {
        var ee;
        return w((ee = g.items[H - 1]) == null ? void 0 : ee.key);
      }, onNext: () => {
        var ee;
        return w((ee = g.items[H + 1]) == null ? void 0 : ee.key);
      }, onClose: Le, onNavigate: e }),
      u ? r("div", { key: "roles-error", role: "alert", className: "flex flex-wrap items-center gap-3 rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, [
        r("span", { key: "text" }, `Performer slot roles could not be loaded: ${u}`),
        r("button", { key: "retry", type: "button", onClick: () => h((ee) => ee + 1), className: "font-semibold text-accent hover:underline" }, "Retry")
      ]) : null,
      U ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, U) : null,
      !E && g.items.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "No segments match these filters.") : null,
      E ? null : r("section", { key: "cards", "aria-label": "Browse results", className: "grid gap-3", style: { gridTemplateColumns: "repeat(auto-fill, minmax(var(--card-min-width, 275px), 1fr))" } }, g.items.map((ee) => r(jm, {
        key: ee.key,
        item: ee,
        selected: ee.key === x,
        busy: y === ee.key,
        onSelect: () => w(ee.key),
        onRestore: be,
        onPurge: se
      })))
    ])
  ]);
}
function Gm({ onNavigate: e, profile: t }) {
  const [n, o] = G([]), [i, a] = G(""), [s, l] = G(0), [d, c] = G(!0), [u, m] = G(null), [b, h] = G(""), g = me(null);
  async function f(y) {
    const L = await oe("/bin", y ? { signal: y } : void 0);
    return o(L.items || []), a(L.fingerprint || ""), l(Number(L.totalCount) || 0), L;
  }
  ve(() => {
    const y = new AbortController();
    return c(!0), f(y.signal).catch((L) => {
      L.name !== "AbortError" && h(L.message);
    }).finally(() => {
      y.signal.aborted || c(!1);
    }), () => y.abort();
  }, []), ha(Bo, [{
    id: "system.emptyBin",
    surface: "local",
    action: () => {
      var y;
      return (y = g.current) == null ? void 0 : y.call(g);
    }
  }]);
  async function x(y) {
    var Y;
    if (!window.confirm("Restore this segment to Cove? It will receive a new native ID. Relationships owned outside Segment Studio that referenced the old native ID will not be restored.")) return;
    m(y.itemId), h("");
    const L = `restore:${y.itemId}:${y.revision}`, X = Ye(L);
    try {
      const U = ($ = !1) => oe(`/bin/${y.itemId}/restore`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ operationId: X, expectedRevision: y.revision, discardMissingImage: $ })
      });
      try {
        await U(qo(L));
      } catch ($) {
        if (((Y = $.payload) == null ? void 0 : Y.code) !== "missing-image" || !window.confirm(`${$.message}

Continue and discard the missing image reference?`)) throw $;
        Wo(L), await U(!0);
      }
      Qe(L), await f(), gr(), h("Segment restored with a new native ID.");
    } catch (U) {
      h(U.message || "Unable to restore the segment."), U.status === 409 && await f();
    } finally {
      m(null);
    }
  }
  async function w() {
    if (u == null)
      try {
        const y = await ns({
          items: n,
          fingerprint: i,
          totalCount: s
        }, () => {
          m(-1), h("");
        });
        if (y.status !== "emptied") return;
        await f(), gr(), h(`${y.segmentCount} segment${y.segmentCount === 1 ? "" : "s"} from ${y.sceneCount} scene${y.sceneCount === 1 ? "" : "s"} permanently deleted.`);
      } catch (y) {
        h(y.message || "Unable to empty the recycling bin."), y.status === 409 && await f();
      } finally {
        m(null);
      }
  }
  return g.current = w, r("div", { className: "mx-auto w-full max-w-6xl space-y-5 p-4 sm:p-6" }, [
    r(ni, {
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
        onClick: w,
        className: "rounded-md border border-red-500/50 px-3 py-2 text-sm font-medium text-red-300 hover:bg-red-500/10 disabled:opacity-50"
      }, u === -1 ? "Emptying…" : `Empty recycling bin${s ? ` (${s})` : ""}`)
    ]),
    b ? r("p", { key: "message", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, b) : null,
    d ? r("p", { key: "loading", role: "status", className: "text-sm text-secondary" }, "Loading recycled segments…") : null,
    !d && n.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "The recycling bin is empty.") : null,
    ...n.map((y) => r("article", { key: y.itemId, className: "flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4" }, [
      r("div", { key: "copy", className: "min-w-0 flex-1" }, [
        r("h2", { key: "title", className: "truncate font-semibold" }, `${y.tagName || "Tag segment"} · ${y.videoTitle || `Video ${y.videoId}`}`),
        r("p", { key: "time", className: "font-mono text-xs text-secondary" }, y.endSec == null ? Ge(y.startSec) : `${Ge(y.startSec)} – ${Ge(y.endSec)}`),
        r("p", { key: "source", className: "mt-1 text-xs text-secondary" }, `Source ${y.sourceKey || "unknown"}`)
      ]),
      r("a", { key: "video", href: `/video/${y.videoId}`, className: "text-sm font-medium text-accent hover:underline" }, "Open video"),
      r("button", { key: "restore", type: "button", disabled: u != null, onClick: () => x(y), className: "rounded-md border border-accent bg-accent/20 px-3 py-2 text-sm font-medium disabled:opacity-50" }, "Restore")
    ]))
  ]);
}
const pa = "ext:com.midnightrider.segment-studio:videos";
async function _m(e, t, n, o) {
  const i = await cc("/api/videos/find", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(_u(e, t, { fullMode: n })),
    signal: o
  }), a = Array.isArray(i == null ? void 0 : i.items) ? i.items : [], s = a.length > 0 ? await oe("/videos/segment-counts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ videoIds: a.map((d) => d.id) }),
    signal: o
  }) : { items: [] }, l = new Map(((s == null ? void 0 : s.items) ?? []).map((d) => [d.videoId, d]));
  return { items: a.map((d) => Ku(d, l.get(d.id))), totalCount: (i == null ? void 0 : i.totalCount) ?? 0 };
}
function No({
  onNavigate: e,
  compatibilityMode: t = !1,
  mode: n = "editor",
  profile: o
}) {
  const i = t || n === "review", a = (H) => i ? H : Gu(H), s = We(() => {
    var ae;
    const H = va(pa), ce = (ae = H == null ? void 0 : H.uiOptions) == null ? void 0 : ae.displayMode;
    return H ? {
      ...Qt,
      defaultFilter: jo({ ...Qt.defaultFilter, ...H.findFilter || {} }),
      defaultObjectFilter: a(Lo(H.objectFilter || {}, { fullMode: i })),
      defaultDisplayMode: Qt.allowedDisplayModes.includes(ce) ? ce : Qt.defaultDisplayMode
    } : Qt;
  }, []), { filter: l, objectFilter: d, displayMode: c, setFilter: u, setObjectFilter: m, setDisplayMode: b } = Sa(s), [h, g] = G({ items: [], totalCount: 0 }), [f, x] = G(!0), [w, y] = G(""), [L, X] = G(0), [Y, U] = G(!1), [$, E] = G(/* @__PURE__ */ new Set()), k = me(0), p = me(null), M = JSON.stringify(l), P = JSON.stringify(d);
  ve(() => {
    const H = Lo(d, { fullMode: i }), ce = a(H);
    ce !== H && U(!0), ce !== d && m(ce);
    const ae = jo(l);
    ae !== l && u(ae);
  }, [M, P, i]), ve(() => {
    p.current = null, E(/* @__PURE__ */ new Set());
  }, [M, P]), ve(() => {
    const H = ++k.current, ce = new AbortController();
    return x(!0), y(""), _m(l, d, i, ce.signal).then((ae) => {
      H === k.current && g(ae);
    }).catch((ae) => {
      H === k.current && ae.name !== "AbortError" && y(ae.message || "Unable to discover videos.");
    }).finally(() => {
      H === k.current && x(!1);
    }), () => {
      k.current++, ce.abort();
    };
  }, [M, P, i, L]);
  function j(H) {
    u({ ...H, page: H.page || 1 });
  }
  function A(H) {
    U(!1), m(H), u({ ...l, page: 1 });
  }
  function _(H, ce = !1) {
    E((ae) => Uu(
      ae,
      h.items.map((Le) => Le.videoId),
      H,
      p.current,
      ce
    )), p.current = H;
  }
  function J() {
    p.current = null, E(new Set(h.items.map((H) => H.videoId)));
  }
  function q() {
    p.current = null, E(/* @__PURE__ */ new Set());
  }
  function ie() {
    p.current = null, E((H) => new Set(h.items.map((ce) => ce.videoId).filter((ce) => !H.has(ce))));
  }
  const pe = We(() => Bu(wl), []);
  return r("div", { className: "w-full space-y-5" }, [
    r(ni, {
      key: "tabs",
      active: "videos",
      onNavigate: e,
      showBin: !t && n === "editor",
      profile: o
    }),
    r(xa, {
      key: "list",
      title: "Videos",
      pageKey: "segment-studio-videos",
      filterMode: "videos",
      savedFilterScope: pa,
      cardSizeEntityType: "video",
      maxPageSize: 1e3,
      filter: l,
      onFilterChange: j,
      totalCount: h.totalCount,
      isLoading: f,
      error: w ? new Error(w) : null,
      onRetry: () => X((H) => H + 1),
      sortOptions: Nl,
      displayMode: c,
      onDisplayModeChange: b,
      availableDisplayModes: ["grid", "list"],
      criteriaDefinitions: pe,
      objectFilter: d,
      supportsFilterExpressions: !0,
      onObjectFilterChange: A,
      searchPlaceholder: "Search Segment Studio videos...",
      selectedIds: vn ? $ : void 0,
      onSelectAll: vn ? J : void 0,
      onSelectNone: vn ? q : void 0,
      onInvertSelection: vn ? ie : void 0,
      // The host renders whatever extensions contribute for a video selection, so
      // Run AI here is the same action, and the same dialog, as the native videos
      // page, in Basic and Full mode alike. Selection serves only this bar, so it
      // is offered only on hosts that render it. Only the contributed actions are
      // rendered: Segment Studio's own ownership and lineage rules govern
      // deletion, so the native bulk mutations that would bypass them stay out of
      // this bar.
      selectionActions: vn && $.size > 0 ? r(Qa, { entityType: "video", selectedIds: $ }) : null
    }, [
      Y ? r("p", { key: "full-only", role: "status", className: "rounded-md border border-border bg-card px-3 py-2 text-sm text-secondary" }, "Review state and shot boundary filters need Full mode, so they were removed. Switch to Full mode in Segment Studio settings to use them.") : null,
      !f && h.items.length === 0 ? r("p", { key: "empty", className: "rounded-lg border border-dashed border-border p-8 text-center text-sm text-secondary" }, "No videos match these filters.") : null,
      !f && c === "grid" ? r("section", { key: "grid", className: "grid gap-3", style: { gridTemplateColumns: "repeat(auto-fill, minmax(var(--card-min-width, 275px), 1fr))" } }, h.items.map((H) => r(zu, { key: H.videoId, item: H, onNavigate: e, showReviewStates: i, selected: $.has(H.videoId), selectionActive: $.size > 0, onSelect: vn ? _ : null }))) : null,
      !f && c === "list" ? r("section", { key: "rows", className: "space-y-3" }, h.items.map((H) => r(Hu, { key: H.videoId, item: H, onNavigate: e, showReviewStates: i, selected: $.has(H.videoId), selectionActive: $.size > 0, onSelect: vn ? _ : null }))) : null
    ])
  ]);
}
function ya({
  videoId: e,
  onNavigate: t,
  compatibilityMode: n = !1,
  profile: o
}) {
  const [i, a] = G(null), [s, l] = G(!0), [d, c] = G(""), u = me(0), m = me(0), b = me(e), h = me(0), g = me([]), f = xu();
  b.current = e;
  const [x] = G(() => zl({
    beginRequest: () => ({ requestId: ++m.current, videoId: b.current, updateSequence: h.current }),
    fetchDetail: (E) => oe(w(E.videoId)),
    isCurrent: (E) => Lr(E.requestId, m.current, E.videoId, b.current),
    isSameVideo: (E) => E.videoId === b.current
  })), w = (E) => `/videos/${E}/editor`;
  async function y(E, k, p) {
    const M = await oe(w(k), p ? { signal: p.signal } : void 0);
    return Lr(E, p ? u.current : m.current, k, b.current) ? (a(M), !0) : !1;
  }
  ve(() => {
    const E = ++u.current, k = e, p = new AbortController();
    return a(null), l(!0), c(""), y(E, k, p).catch((M) => {
      Lr(E, u.current, k, b.current) && M.name !== "AbortError" && c(M.message || "Unable to load the editor.");
    }).finally(() => {
      Lr(E, u.current, k, b.current) && l(!1);
    }), () => {
      u.current++, m.current++, p.abort();
    };
  }, [e]);
  function L(E, k) {
    if (typeof E == "function") {
      const p = ++h.current;
      g.current = [...g.current.slice(-199), { sequence: p, videoId: k, update: E }];
    } else
      h.current += 1, g.current = [];
    a((p) => (p == null ? void 0 : p.video.id) !== k ? p : typeof E == "function" ? E(p) : E);
  }
  function X(E, k) {
    return g.current.filter((p) => p.sequence > k.updateSequence && p.videoId === k.videoId).reduce((p, M) => M.update(p), E);
  }
  function Y() {
    return x({
      prepare: X,
      onLoaded: (E) => {
        a(E), c("A newer canonical segment was loaded. Your stale change was not applied.");
      },
      onError: (E) => c(E.message || "Unable to reload the latest segment.")
    });
  }
  function U() {
    return x({
      prepare: X,
      onLoaded: (E) => {
        a(E), c("");
      },
      onError: (E) => c(E.message || "Unable to reload performer slots.")
    });
  }
  function $() {
    return x({
      prepare: X,
      onLoaded: (E) => {
        a(E), c("");
      },
      onError: (E) => c(E.message || "Unable to load the new AI review results.")
    });
  }
  return r("div", {
    className: `mx-auto flex w-full flex-col gap-2 ${f ? "lg:overflow-hidden" : "p-3 sm:p-4"}`,
    style: f ? {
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
      r($l, { key: "indicator", "aria-hidden": !0, className: "h-6 w-6 animate-spin text-muted" }),
      r("span", { key: "label", className: "sr-only" }, "Loading editor…")
    ]) : null,
    i ? r(wm, {
      key: i.video.id,
      detail: i,
      onDetailChange: L,
      onConflict: Y,
      onReload: U,
      onAnalysisCompleted: $,
      onSlotsChanged: U,
      splitLayout: f,
      profile: o,
      initialSegmentId: Vi() ? -Vi() : Vd(),
      compatibilityMode: n,
      onNavigate: t
    }) : null
  ]);
}
function Bm(e, t, n) {
  return t === "settings" || e === "settings" || t == null && e == null && n.replace(/\/+$/, "") === "/segment-studio/settings";
}
function Km(e, t, n) {
  return t === "segments" || e === "segments" || t === "review" || e === "review" || t == null && e == null && ["/segment-studio/segments", "/segment-studio/review"].includes(n.replace(/\/+$/, ""));
}
function Um(e, t, n) {
  return t === "bin" || e === "bin" || t == null && e == null && n.replace(/\/+$/, "") === "/segment-studio/bin";
}
function zm({
  id: e,
  slug: t,
  onNavigate: n,
  profile: o,
  onProfileChange: i
}) {
  const a = o.legacyCompatibilityRequired, s = Id(o), l = Bm(e, t, window.location.pathname), d = Km(e, t, window.location.pathname), c = Um(e, t, window.location.pathname), u = l ? "settings" : d ? "segments" : c ? "bin" : "videos";
  if (Td(u, o) === "videos" && u !== "videos")
    return window.history.replaceState({}, "", "/segment-studio"), r(No, {
      onNavigate: n,
      compatibilityMode: a,
      mode: s,
      profile: o
    });
  if (l) return r(Lm, {
    onNavigate: n,
    profile: o,
    onProfileChange: i
  });
  if (a) {
    if (d) return r(fa, { onNavigate: n, profile: o });
    const h = Number(e);
    return Number.isInteger(h) && h > 0 ? r(ya, {
      videoId: h,
      onNavigate: n,
      compatibilityMode: !0,
      profile: o
    }) : r(No, {
      onNavigate: n,
      compatibilityMode: !0,
      mode: s,
      profile: o
    });
  }
  if (c) return r(Gm, { onNavigate: n, profile: o });
  const b = Number(e);
  return d ? r(fa, { onNavigate: n, profile: o }) : Number.isInteger(b) && b > 0 ? r(ya, {
    videoId: b,
    onNavigate: n,
    compatibilityMode: s === "review",
    profile: o
  }) : r(No, {
    onNavigate: n,
    mode: s,
    profile: o
  });
}
function Hm({ id: e, slug: t, onNavigate: n }) {
  const [o, i] = G(null), [a, s] = G("");
  return ve(() => {
    const l = new AbortController();
    return oe("/preferences", { signal: l.signal }).then((d) => i(Ga(d))).catch((d) => {
      d.name !== "AbortError" && s(d.message);
    }), () => l.abort();
  }, []), a ? r("p", { className: "m-6 rounded-md border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-300" }, a) : o == null ? r("p", { role: "status", className: "m-6 text-sm text-secondary" }, "Loading Segment Studio…") : r(zm, {
    id: e,
    slug: t,
    onNavigate: n,
    profile: o,
    onProfileChange: i
  });
}
function qm(e) {
  const t = Array.isArray(e == null ? void 0 : e.selectedIds) ? e.selectedIds : e == null ? void 0 : e.entityIds;
  if (!Array.isArray(t) || t.length !== 1) return null;
  const n = Number(t[0]);
  return Number.isInteger(n) && n > 0 ? `/segment-studio/${n}` : null;
}
function Wm(e, t) {
  const n = qm(t);
  return n ? (window.location.assign(n), { cancelled: !0 }) : (window.alert("Segment Studio can only open one video at a time."), { cancelled: !0 });
}
const vg = {
  components: { SegmentStudioPage: Hm },
  actionHandlers: { openSegmentStudio: Wm }
};
export {
  bm as ANALYSIS_RUN_CHECK_INTERVAL_MS,
  Gd as BROWSE_MAX_PER_PAGE,
  Ad as BROWSE_SORT_OPTIONS,
  jn as CLEARED_SEGMENT_SELECTION_ID,
  ou as DEFAULT_PLAYBACK_PREFERENCES,
  Fu as FULL_ONLY_DISCOVERY_FILTERS,
  eu as PLAY_ON_SELECT_AT_START_SEC,
  Xc as PLAY_ON_SELECT_KEYBOARD_DELAY_MS,
  Zc as PLAY_ON_SELECT_MOVED_UPDATES,
  sa as PLAY_ON_SELECT_RESEEK_NUDGE_SEC,
  aa as PLAY_ON_SELECT_TIME_TOLERANCE_SEC,
  la as PLAY_ON_SELECT_TRIGGERS,
  on as SEGMENT_STUDIO_CAPABILITIES,
  Bo as SEGMENT_STUDIO_EXTENSION_ID,
  vr as SEGMENT_STUDIO_SHORTCUTS,
  Bd as UNCOUNTED_BROWSE_TOTAL,
  Vl as activeEditorFilterCount,
  xc as activeSwimlaneLabelStyle,
  fu as addPendingChange,
  Mc as applyDerivationRuleSlotSuggestions,
  gn as applyFeedbackEditorDelta,
  ei as applyPendingChanges,
  ta as applySegmentMergeDelta,
  cu as areSegmentsBusy,
  Gr as availableDerivationRuleSlots,
  bc as basicSegmentTimelineStyle,
  Wd as browseClipEnd,
  Kd as browseCountKey,
  qa as browseEditorHref,
  zd as browsePageTotal,
  Ud as browseSkipsCount,
  qd as browseVideoHref,
  _d as buildBrowseRequest,
  Cm as buildDerivationRuleGraph,
  _u as buildDiscoveryFindRequest,
  Dl as buildMinuteTimelineTicks,
  Nm as buildPerformerSlotOverview,
  Zd as buildSegmentQuickSearchEntries,
  jc as buildSegmentRailRows,
  Fc as buildTimelineRows,
  Zm as buildTimelineTicks,
  jl as calculateCenteredTimelineScroll,
  Co as calculateEditorPanelMaximum,
  Ol as calculateMinuteLabelStride,
  eg as calculateMinuteTimelineWidth,
  _l as calculateSwimlaneTitleMaximum,
  Fl as calculateTimelinePlayheadPosition,
  Uo as calculateTimelineRatioBounds,
  Kl as calculateTimelineRatioFromPointer,
  tg as calculateVerticalRevealOffset,
  Sn as clampEditorPanelWidth,
  Br as clampSwimlaneTitleWidth,
  Ea as clampTimelineRatio,
  zo as clampTimelineRatioForHeight,
  Wr as clampTimelineZoom,
  Au as compactProvenanceSummary,
  bu as confirmPendingChange,
  zl as createEditorReloader,
  ru as createPlayOnSelectController,
  fd as createQueuedReviewRequest,
  uu as createSaveQueue,
  vm as createSegmentAnalysisRequestScope,
  vg as default,
  Am as derivationRulesWithMissingSlots,
  bs as discardPendingChange,
  Bu as discoveryCriteria,
  mc as downloadFileNameFromContentDisposition,
  Jl as dualRangeValueFromPointer,
  zi as duplicateIdentityFromResponse,
  bd as duplicateOperationKey,
  Da as editorVisibilityIncludingSegment,
  Bc as expandedSwimlanes,
  Rd as extensionOwnedSegmentsModeSwitchPrompt,
  qc as feedbackFrameTimestamps,
  Vc as feedbackResultMatchesAction,
  Wc as feedbackSelectionPlan,
  Wl as filterDerivedSegments,
  vo as filterEditorSegments,
  Im as filterPerformerSlotOverview,
  Xd as filterSegmentQuickSearch,
  ag as filterSegmentStudioShortcuts,
  zc as findAdjacentSegmentGroupKey,
  wd as findAdjacentShot,
  md as findEditorShortcut,
  Ra as findInitialSegmentSelection,
  Ml as findNearestSegmentInCurrentSwimlane,
  Ur as findNextUnprocessed,
  kd as findPublishedSelectionIdentity,
  ut as findSegmentByStableIdentity,
  Ul as findSegmentFromPlayhead,
  Al as findSegmentNearPlayhead,
  Uc as findSwimlaneRangeSelection,
  Do as findSwimlaneSelection,
  Yd as findUniquePerformerSlotAssignment,
  qr as findUnreviewedSelection,
  $c as focusDialogDefaultButton,
  to as formatGenderHint,
  Nd as frameStepSeconds,
  Wa as generatePerformerSlotAssignmentRecommendations,
  tm as groupApprovedDraftsForPublishing,
  Qd as groupAutoAssignCandidates,
  Jc as groupIncorrectExamplesByTag,
  am as groupMaterializationOutputs,
  kn as groupSegmentsIntoSwimlanes,
  Gc as groupSelectedSwimlanes,
  Xo as groupSwimlanesBySegmentGroup,
  At as handleModalKey,
  ss as hasGroupedSwimlanes,
  Kn as hasSegmentStudioCapability,
  ps as heldTagChangeFor,
  xd as heldTagReady,
  ra as hideCollectedFeedbackSegments,
  Zi as historyActionsForTarget,
  Fr as incorrectExampleHistoryState,
  as as indexPerformerSlotsBySegment,
  dg as initialReviewFilter,
  au as insertSegmentProjection,
  Lr as isCurrentEditorRequest,
  wc as isEditableTarget,
  Fn as isEditorHeldByOtherWork,
  ug as isEditorShortcutOwner,
  lu as isKindRunning,
  Xr as isMissingSlotMapping,
  Zr as isPublishableApprovedDraft,
  hg as isSaveQueueBusy,
  Cs as isSavedDerivationRulePair,
  Po as isSegmentCreationPending,
  Um as isSegmentStudioBinRoute,
  Km as isSegmentStudioSegmentsRoute,
  Bm as isSegmentStudioSettingsRoute,
  zr as isTemporarySegment,
  $m as layoutDerivationRuleComponent,
  Tm as layoutDerivationRuleComponents,
  su as mergeSegmentsProjection,
  Pd as migrateLegacyBrowseFilter,
  _a as migrateLegacyBrowseSort,
  Lo as migrateLegacyDiscoveryFilter,
  jo as migrateLegacyDiscoverySort,
  Ec as multiSelectionActionHint,
  pn as normalizeCollapsedSegmentGroups,
  Qr as normalizeDiscoveryIds,
  jt as normalizeEditorSegmentFilters,
  mn as normalizeGender,
  Oo as normalizePlaybackPreferences,
  Hi as normalizeReviewFilter,
  Vo as normalizeSegmentGroupColor,
  Ga as normalizeSegmentStudioFeatureProfile,
  sg as normalizeSegmentStudioMode,
  Eo as normalizeSegmentStudioPublicMode,
  Bl as parseEditorLayout,
  Hl as parseHideDerivedSegmentsPreference,
  ql as parseMergeConfirmationPreference,
  ja as parsePlaybackShortcutConfig,
  cd as parseShortcutBindingOverrides,
  _n as patchPerformerSlotProjection,
  fg as patchSegmentProjection,
  hu as pendingChangesReducer,
  pu as pendingInsertedSegments,
  id as percentageSeekTime,
  Jd as performInitialSegmentSeek,
  yt as performerOptionId,
  Vr as performerSlotHistoryState,
  Mt as performerSlotLabel,
  Dc as performerSlotPresentation,
  gg as performerSlotStatus,
  Qo as performerSlotStatusFromSegmentSlots,
  is as performerSlotsForSegment,
  nu as playOnSelectProgress,
  tu as playOnSelectStart,
  Ht as provenanceSourceLabel,
  vs as prunePendingChanges,
  Sd as queueCreatedSegmentTagChoice,
  Va as rankPerformerOptions,
  Hc as reconcileSegmentGroupKey,
  nd as reconcileSelectedSegmentIds,
  qu as recyclingBinActionText,
  fc as recyclingBinDeletionPrompt,
  ts as recyclingBinDeletionSummary,
  Ed as recyclingBinModeSwitchPrompt,
  lg as removeQueuedReviewsForSegments,
  pg as removeSegmentsProjection,
  Vi as requestedOwnedItemId,
  Vd as requestedSegmentId,
  Ql as resolveEditorSegmentSelection,
  pd as resolveQueuedReviewRequest,
  hd as resolveSegmentCreationAction,
  Td as resolveSegmentStudioRoute,
  ud as resolveSegmentStudioShortcuts,
  gs as resolveSegmentTarget,
  Rm as resolveSelectedDerivationRule,
  _i as resolveSelectedSegments,
  cm as restoreDisabledToolbarActionFocus,
  km as restorePublishApprovedFocus,
  yg as restoreSegmentFieldsProjection,
  bg as restoreSegmentsProjection,
  Em as retagDerivationRuleDraft,
  yu as retargetPendingChanges,
  us as revealCollapsedSegmentGroup,
  Un as sameSegmentIdentity,
  fs as savingSegmentIdFrom,
  rs as segmentBadgeStyle,
  Sc as segmentGroupEdgeColor,
  eo as segmentGroupHeaderBackground,
  Ut as segmentGroupKeyForSegment,
  Yo as segmentHistoryIdentity,
  jr as segmentHistoryState,
  pt as segmentIdentity,
  pc as segmentRailItemStyle,
  cg as segmentStateStyle,
  qm as segmentStudioActionTarget,
  Id as segmentStudioLegacyMode,
  yc as segmentTimelineStyle,
  Lt as segmentsHistoryState,
  rd as selectAllVideoSegmentIds,
  Ld as selectedBrowseStates,
  ds as selectedSwimlaneMerge,
  Kr as selectionReferenceForSegment,
  Ss as setBackLinkNavigation,
  hs as settlePendingChange,
  Tc as sharedPerformerSlotShape,
  Rc as sharedTagPerformerSlotShape,
  Bn as shortcutAvailableInMode,
  gd as shortcutBindingDisplayText,
  ng as shortcutBindingFromEvent,
  og as shortcutBindingsOverlap,
  ig as shortcutModesOverlap,
  dd as shortcutRequiresSingleSegment,
  xo as shotBoundaryFingerprint,
  Cc as shouldAcceptCurrentTagFromEnter,
  Ic as shouldDismissPopover,
  rg as shouldExitShortcutCapture,
  mg as shouldHandleEditorShortcut,
  hm as shouldLoadSegmentAnalysis,
  ca as shouldReloadAfterSegmentMutation,
  Ro as shouldRestoreTransitionSelection,
  ec as shouldShowQuickSearchGroups,
  Md as slottedPerformerCriterion,
  Bi as splitShortcutCategoriesIntoColumns,
  Sm as startCompletedRunWatch,
  Ac as suggestDerivationRuleSlotMappings,
  br as swimlaneDisplayLabel,
  kc as swimlaneMarkerTop,
  vc as swimlaneStripeBackground,
  vd as tagEditorLockedBySave,
  ro as targetsOverlap,
  Gl as timelineContentStyle,
  Li as timelinePlayheadHorizontalStyle,
  hc as timelineSegmentWidth,
  Pl as timelineTickAlignment,
  Ll as timelineTickPosition,
  Io as timelineTimePercent,
  Ku as toDiscoveryItem,
  Kc as toggleAllCollapsedSegmentGroups,
  Ui as toggledSelectionReviewState,
  Zt as trapModalFocus,
  lc as tryParseJsonResponseText,
  td as updateAnchoredSegmentSelection,
  Uu as updateDiscoverySelection,
  Yl as updateDualRangeValues,
  Zl as updateSegmentCollectionSelection,
  ed as updateSegmentRangeSelection,
  Oa as updateSegmentSelection,
  ga as validateDerivationRuleDraft,
  Pi as validateSegmentTiming,
  Ho as videoPerformerOptions,
  ko as videoPerformerSlotAssignments,
  $d as visibleSegmentStudioSettingsTabs,
  Cd as visibleSegmentStudioTabs,
  ls as visibleVirtualRows,
  Gu as withoutFullOnlyDiscoveryFilters,
  Hd as withoutSlottedPerformers
};

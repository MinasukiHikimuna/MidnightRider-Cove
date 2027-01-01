import { REVIEW_STATES } from "../shared/constants.js";

const BROWSE_URL_OPTIONS = {
  resetKey: "segment-studio-browse",
  defaultFilter: { page: 1, perPage: 24, sort: "video_updated_at", direction: "desc" },
  defaultObjectFilter: {},
  defaultDisplayMode: "grid",
  allowedDisplayModes: ["grid"],
};

const BROWSE_SORT_OPTIONS = [
  { value: "updated_at", label: "Updated" },
  { value: "created_at", label: "Created" },
  { value: "video_updated_at", label: "Video Updated" },
  { value: "video_title", label: "Video Title" },
  { value: "tag_name", label: "Tag" },
  { value: "start_sec", label: "Start Time" },
  { value: "end_sec", label: "End Time" },
  { value: "duration", label: "Duration" },
  { value: "review_state", label: "Review State" },
  { value: "random", label: "Random" },
];

/** Older links and saved filters name the former single sort "default"; it ordered by the video's last update. */
export function migrateLegacyBrowseSort(filter) {
  return filter?.sort === "default" ? { ...filter, sort: BROWSE_URL_OPTIONS.defaultFilter.sort } : filter;
}

const BROWSE_FILTER_CRITERIA = [
  { id: "activities", label: "Tags", type: "multiId", entityType: "tags", filterKey: "activitiesCriterion", modifiers: ["INCLUDES"] },
  { id: "reviewState", label: "Review State", type: "enum", filterKey: "reviewStateCriterion", modifiers: ["EQUALS"], options: REVIEW_STATES.map((state) => ({ value: state, label: state[0].toUpperCase() + state.slice(1) })) },
];

// One Related Performers style filter over performer slots; its Slot condition picks the role, merged by label.
const SLOTTED_PERFORMER_KEY = "slottedPerformerCriterion";
const SLOT_KEY = "slotCriterion";
const ANY_SLOT_ROLE = "*";
const UNASSIGNED_SLOT_KEY = "unassignedSlotCriterion";
const FILTER_EXPRESSION_KEY = "_filterExpression";

/** The Slotted Performer criterion, offering "Any" and every role, plus any role a saved filter still names. */
export function slottedPerformerCriterion(roles, objectFilter = {}, performerCriteria = []) {
  const nested = performerCriteria.filter((criterion) => criterion.type !== "related");
  const known = new Map((roles || []).filter((role) => role.key !== ANY_SLOT_ROLE).map((role) => [role.key, role.label]));
  for (const role of referencedSlotRoles(objectFilter)) if (role !== ANY_SLOT_ROLE && !known.has(role)) known.set(role, role);
  return {
    id: "slottedPerformer",
    label: "Slotted Performer",
    type: "related",
    entityType: "performers",
    filterKey: SLOTTED_PERFORMER_KEY,
    category: "related",
    supportsDistinctSiblingMatches: true,
    relatedCriteria: () => nested,
    relatedContextCriteria: [
      { id: "slot", label: "Slot", type: "enum", filterKey: SLOT_KEY, modifiers: ["EQUALS"],
        options: [{ value: ANY_SLOT_ROLE, label: "Any" }, ...[...known].map(([value, label]) => ({ value, label }))] },
      { id: "specificPerformer", label: "Specific Performer", type: "multiId", entityType: "performers", filterKey: "performerIdsCriterion", modifiers: ["INCLUDES", "EXCLUDES"] },
      { id: "ageAtVideoDate", label: "Age (then)", type: "number", filterKey: "ageAtHostDateCriterion" },
      { id: "performerOccurrenceTags", label: "Occurrence Tags", type: "multiId", entityType: "tags", filterKey: "performerOccurrenceTagsCriterion" },
      { id: "unassignedSlot", label: "Unassigned Slot", type: "bool", filterKey: UNASSIGNED_SLOT_KEY },
    ],
    relatedResultLabel: "segments",
  };
}

function referencedSlotRoles(filter) {
  const roles = [];
  const visit = (value) => {
    if (!value || typeof value !== "object") return;
    const role = value[SLOTTED_PERFORMER_KEY]?.[SLOT_KEY]?.value;
    if (typeof role === "string") roles.push(role);
    for (const child of value[FILTER_EXPRESSION_KEY]?.children || value.children || []) visit(child.filter || child.group);
  };
  visit(filter);
  return roles;
}

function slottedLeaf(role, performerIds) {
  return {
    [SLOT_KEY]: { modifier: "EQUALS", value: role },
    performerIdsCriterion: { modifier: "INCLUDES", value: performerIds },
  };
}

/**
 * Rewrites performer filters from older links. The any-slot Performers filter becomes a Slotted Performer in any
 * slot; tag-scoped slot assignments become Slotted Performers in their slot's role, each in a different slot.
 */
export function migrateLegacyBrowseFilter(objectFilter, roles) {
  const legacyPerformers = criterionIds(objectFilter.performersCriterion, objectFilter.performerId);
  const hasSlots = objectFilter.slots !== undefined;
  if (!legacyPerformers.length && objectFilter.performersCriterion === undefined && objectFilter.performerId === undefined && !hasSlots)
    return objectFilter;
  if (hasSlots && !roles) return objectFilter;
  const next = { ...objectFilter };
  delete next.performersCriterion;
  delete next.performerId;
  delete next.slots;
  const slots = parseBrowseSlotState(objectFilter.slots);
  const roleByDefinition = new Map((roles || []).flatMap((role) => (role.slotDefinitionIds || []).map((id) => [String(id), role.key])));
  const leaves = Object.entries(slots.values).map(([definitionId, performerId]) =>
    slottedLeaf(roleByDefinition.get(String(definitionId)) ?? ANY_SLOT_ROLE, [Number(performerId)]));
  if (legacyPerformers.length) leaves.push({ [SLOT_KEY]: { modifier: "EQUALS", value: ANY_SLOT_ROLE }, performerIdsCriterion: { modifier: "INCLUDES", value: legacyPerformers } });
  if (leaves.length === 1 && next[SLOTTED_PERFORMER_KEY] === undefined) next[SLOTTED_PERFORMER_KEY] = leaves[0];
  else if (leaves.length) {
    const slotLeaves = leaves.slice(0, Object.keys(slots.values).length).map((leaf) => ({ filter: { [SLOTTED_PERFORMER_KEY]: leaf } }));
    const migrated = slotLeaves.length > 1
      ? [{ group: { operator: "AND", relatedScope: { filterKey: SLOTTED_PERFORMER_KEY, matchMode: "distinct" }, children: slotLeaves } }]
      : slotLeaves;
    if (legacyPerformers.length) migrated.push({ filter: { [SLOTTED_PERFORMER_KEY]: leaves.at(-1) } });
    const children = [...(next[FILTER_EXPRESSION_KEY] ? [{ group: next[FILTER_EXPRESSION_KEY] }] : []), ...migrated];
    next[FILTER_EXPRESSION_KEY] = children.length === 1 && children[0].group ? children[0].group : { operator: "AND", children };
  }
  if (slots.activityTagId && next.activitiesCriterion === undefined && next.activityId === undefined)
    next.activitiesCriterion = { modifier: "INCLUDES", value: [slots.activityTagId] };
  return next;
}

export function selectedBrowseStates(value) {
  const selected = String(value || "").split(",").filter((state) => REVIEW_STATES.includes(state));
  return selected.length === 0 ? [...REVIEW_STATES] : [...new Set(selected)];
}

function parseBrowseSlotState(value) {
  if (!value) return { activityTagId: null, values: {} };
  try {
    const parsed = JSON.parse(String(value));
    if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") return { activityTagId: null, values: {} };
    const rawValues = parsed.values && typeof parsed.values === "object" && !Array.isArray(parsed.values) ? parsed.values : parsed;
    return {
      activityTagId: Number.isInteger(Number(parsed.activityTagId)) && Number(parsed.activityTagId) > 0 ? Number(parsed.activityTagId) : null,
      values: Object.fromEntries(Object.entries(rawValues).filter(([slotId, performerId]) =>
        slotId && slotId !== "activityTagId" && Number.isInteger(Number(performerId)) && Number(performerId) > 0)),
    };
  } catch {
    return { activityTagId: null, values: {} };
  }
}

// The Segment Studio endpoint binds Cove's camelCase criterion modifiers, as Cove's own API client sends them.
function toApiCriteria(value) {
  if (Array.isArray(value)) return value.map(toApiCriteria);
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !key.startsWith("_")).map(([key, item]) => [key,
    key === "modifier" && typeof item === "string" && /^[A-Z_]+$/.test(item)
      ? item.toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
      : toApiCriteria(item)]));
}

function slottedPerformerRequest(value) {
  if (!value || typeof value !== "object") return null;
  const { [UNASSIGNED_SLOT_KEY]: unassignedCriterion, [SLOT_KEY]: slotCriterion, ...related } = value;
  const role = typeof slotCriterion?.value === "string" && slotCriterion.value ? slotCriterion.value : ANY_SLOT_ROLE;
  const unassigned = typeof unassignedCriterion?.value === "boolean" ? unassignedCriterion.value : null;
  const hasConditions = related._matchAll === true || Boolean(related.findFilter?.q?.trim())
    || Object.keys(related.objectFilter || {}).length > 0 || related.performerIdsCriterion !== undefined
    || related.ageAtHostDateCriterion !== undefined || related.performerOccurrenceTagsCriterion !== undefined;
  // A Slot with nothing else asks for any assigned performer in that slot.
  if (!hasConditions && unassigned === null && !slotCriterion) return null;
  return { role, performers: hasConditions || unassigned === null ? toApiCriteria(related) : null, unassigned };
}

function browseCriteria(filter, { legacyStates = false } = {}) {
  const reviewStates = REVIEW_STATES.includes(filter.reviewStateCriterion?.value) ? [filter.reviewStateCriterion.value]
    : legacyStates && filter.states ? selectedBrowseStates(filter.states) : [];
  return {
    activityTagIds: criterionIds(filter.activitiesCriterion, filter.activityId),
    includeActivitySubtags: filter.activitiesCriterion?.depth === -1,
    reviewStates,
    slottedPerformer: slottedPerformerRequest(filter[SLOTTED_PERFORMER_KEY]),
  };
}

// Cove's filter dialog stores "none of" groups as a marked OR group; the server reads them as NOT.
function toApiExpression(expression) {
  if (!expression || typeof expression !== "object" || !Array.isArray(expression.children)) return null;
  const children = expression.children.flatMap((child) => {
    if (child?.group) {
      const group = toApiExpression(child.group);
      return group ? [{ group }] : [];
    }
    return child?.filter && typeof child.filter === "object" ? [{ filter: browseCriteria(child.filter) }] : [];
  });
  if (!children.length) return null;
  if (expression._semanticNone)
    return { operator: "NOT", children: children.length === 1 ? children : [{ group: { operator: "OR", children } }] };
  return {
    operator: ["OR", "NOT", "JUST_ONE"].includes(expression.operator) ? expression.operator : "AND",
    ...(expression.relatedScope ? { relatedScope: expression.relatedScope } : {}),
    ...(expression.distinctRelatedMatches === true ? { distinctRelatedMatches: true } : {}),
    children,
  };
}

/** The largest page the browse endpoint returns. */
export const BROWSE_MAX_PER_PAGE = 100;

export function buildBrowseRequest(filter, objectFilter) {
  const filterExpression = toApiExpression(objectFilter[FILTER_EXPRESSION_KEY]);
  const sort = migrateLegacyBrowseSort(filter).sort || BROWSE_URL_OPTIONS.defaultFilter.sort;
  return {
    query: String(filter.q || "").trim() || null,
    ...browseCriteria(objectFilter, { legacyStates: true }),
    ...(filterExpression ? { filterExpression } : {}),
    page: Math.max(1, Number(filter.page) || 1),
    // The server returns at most this many; asking for more would misplace every later page.
    perPage: Math.min(BROWSE_MAX_PER_PAGE, Math.max(1, Number(filter.perPage) || 24)),
    sort,
    direction: filter.direction || "desc",
    ...(sort === "random" && Number.isInteger(filter.seed) && filter.seed > 0 && filter.seed <= 2147483647 ? { seed: filter.seed } : {}),
  };
}

/** The total a browse page reports when its request skipped counting. */
export const UNCOUNTED_BROWSE_TOTAL = -1;

/**
 * What decides the number of matching segments: the request without its paging and order. Counting reads every
 * match, so a page whose key equals the last counted one asks the server to skip it and keeps that total.
 */
export function browseCountKey(request) {
  const { page: _page, perPage: _perPage, sort: _sort, direction: _direction, seed: _seed, ...matching } = request;
  return JSON.stringify(matching);
}

/**
 * Whether a browse page can skip counting and keep the remembered total. Counting reads every match, so it is skipped
 * while the filters are those last counted, except on the page that ends at the remembered total, which comes back full
 * whether or not segments were added since, and on a page past it.
 */
export function browseSkipsCount(counted, countKey, request) {
  if (counted.key !== countKey) return false;
  const start = (request.page - 1) * request.perPage;
  return start < counted.total && start + request.perPage !== counted.total;
}

/**
 * The total to show once a browse page has loaded and what to remember for the next page. A page the server counted
 * sets the total. An uncounted page keeps the remembered total, but the list can change while it is paged: a short page
 * ends the list, so it gives the exact total, and an empty later page, or a full one that ends past the remembered
 * total, cannot tell where the list ends now, so the list counts it again (`recount`). The server's own page and page
 * size are used, since it caps the page size.
 */
export function browsePageTotal(counted, countKey, loaded) {
  const total = loaded.totalCount ?? loaded.total ?? 0;
  if (total !== UNCOUNTED_BROWSE_TOTAL) return { total, counted: { key: countKey, total }, recount: false };
  const shown = loaded.items?.length ?? 0;
  if (shown === 0 && loaded.page > 1) return { total: counted.total, counted: { key: null, total: counted.total }, recount: true };
  const end = (loaded.page - 1) * loaded.perPage + shown;
  if (shown < loaded.perPage) return { total: end, counted: { key: countKey, total: end }, recount: false };
  // A full page past the remembered end means segments were added; how many more follow is unknown.
  if (end > counted.total) return { total: end, counted: { key: null, total: counted.total }, recount: true };
  return { total: counted.total, counted, recount: false };
}

/** Drops slotted performer conditions, including those inside the advanced filter, for users who cannot read performers. */
export function withoutSlottedPerformers(objectFilter) {
  const { [SLOTTED_PERFORMER_KEY]: _slotted, [FILTER_EXPRESSION_KEY]: expression, ...rest } = objectFilter;
  const pruned = withoutSlottedConditions(expression);
  return pruned ? { ...rest, [FILTER_EXPRESSION_KEY]: pruned } : rest;
}

function withoutSlottedConditions(expression) {
  if (!expression || typeof expression !== "object" || !Array.isArray(expression.children)) return null;
  const children = expression.children.flatMap((child) => {
    if (child?.group) {
      const group = withoutSlottedConditions(child.group);
      return group ? [{ ...child, group }] : [];
    }
    if (!child?.filter || typeof child.filter !== "object") return [];
    const { [SLOTTED_PERFORMER_KEY]: _removed, ...filter } = child.filter;
    return Object.keys(filter).length ? [{ ...child, filter }] : [];
  });
  if (!children.length) return null;
  const { relatedScope, ...group } = expression;
  return { ...group, ...(relatedScope && relatedScope.filterKey !== SLOTTED_PERFORMER_KEY ? { relatedScope } : {}), children };
}

function criterionIds(criterion, legacyValue) {
  const values = Array.isArray(criterion?.value) ? criterion.value : [legacyValue];
  return [...new Set(values.map(Number).filter((id) => Number.isInteger(id) && id > 0))];
}

export function browseEditorHref(item) {
  return item.published === false && item.itemId != null
    ? `/segment-studio/${item.videoId}?item=${encodeURIComponent(item.itemId)}`
    : `/segment-studio/${item.videoId}?segment=${encodeURIComponent(item.segmentId ?? item.id)}`;
}

// Cove's own video page, opened where the segment starts. A start of 0 is sent too, or Cove would
// open the video where the user last stopped watching it.
export function browseVideoRoute(item) {
  const start = item.startSec == null ? Number.NaN : Number(item.startSec);
  return Number.isFinite(start) && start >= 0
    ? { page: "video", id: item.videoId, seekTo: start }
    : { page: "video", id: item.videoId };
}

export function browseVideoHref(item) {
  const route = browseVideoRoute(item);
  return route.seekTo == null ? `/video/${route.id}` : `/video/${route.id}?t=${encodeURIComponent(route.seekTo)}`;
}

export function browseClipEnd(item) {
  const start = Number(item.startSec) || 0;
  const explicitEnd = Number(item.endSec);
  if (item.endSec != null && Number.isFinite(explicitEnd)) return Math.max(start, explicitEnd);
  const duration = Number(item.videoFile?.duration);
  return Number.isFinite(duration) && duration > start ? duration : start + 0.001;
}

export function requestedSegmentId(search = typeof window === "undefined" ? "" : window.location.search) {
  const id = Number(new URLSearchParams(search).get("segment"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function requestedOwnedItemId(search = typeof window === "undefined" ? "" : window.location.search) {
  const id = Number(new URLSearchParams(search).get("item"));
  return Number.isInteger(id) && id > 0 ? id : null;
}

export function performInitialSegmentSeek(segmentId, segments, seek) {
  if (typeof seek !== "function" || segmentId == null) return false;
  const segment = (segments || []).find((candidate) => candidate.id === segmentId);
  if (!segment) return false;
  seek(segment.startSec, false);
  return true;
}

export function performerOptionId(performer) {
  return performer?.id ?? performer?.performerId;
}

export function videoPerformerOptions(performers) {
  return (performers || []).filter((performer) => performer.isVideoPerformer);
}

export function videoPerformerSlotAssignments(slots, performers) {
  const allowedIds = new Set(videoPerformerOptions(performers).map((performer) => String(performerOptionId(performer))));
  return Object.fromEntries((slots || []).map((slot) => [
    slot.slotDefinitionId,
    slot.performerId != null && allowedIds.has(String(slot.performerId)) ? String(slot.performerId) : "",
  ]));
}

export function normalizeGender(value) {
  return String(value || "").toLowerCase().replaceAll(/[^a-z]/g, "");
}

function interchangeableSlotKey(slot) {
  return `${String(slot.label || "").trim()}|${(slot.genderHints || []).map(normalizeGender).sort().join(",")}`;
}

export function generatePerformerSlotAssignmentRecommendations(slots, performers, limit = 9) {
  if (!slots?.length || !performers?.length) return [];
  const labeledSlots = slots.filter((slot) => String(slot.label || "").trim());
  if (labeledSlots.length > 0 && labeledSlots.length < slots.length) return [];
  const allowSame = slots[0].allowSamePerformerInMultipleSlots === true;
  const maximum = Math.max(0, Math.min(9, Math.floor(Number(limit)) || 0));
  if (maximum === 0) return [];

  if (labeledSlots.length === 0 && slots.every((slot) => !slot.genderHints?.length)
      && slots.length === performers.length && !allowSame) {
    const orderedSlots = [...slots].sort((left, right) =>
      String(left.slotDefinitionId).localeCompare(String(right.slotDefinitionId)));
    const orderedPerformers = [...performers].sort((left, right) =>
      String(left.name).localeCompare(String(right.name)) || Number(performerOptionId(left)) - Number(performerOptionId(right)));
    return [{
      assignments: Object.fromEntries(orderedSlots.map((slot, index) =>
        [String(slot.slotDefinitionId), String(performerOptionId(orderedPerformers[index]))])),
      description: orderedPerformers.map((performer) => performer.name).join(", "),
    }];
  }

  const recommendations = [];
  const seen = new Set();
  const current = [];
  const compatiblePerformerIndexes = slots.map((slot) => performers
    .map((performer, index) => ({ performer, index }))
    .filter(({ performer }) => !slot.genderHints?.length || slot.genderHints.some((hint) =>
      normalizeGender(hint) === normalizeGender(performer.gender || performer.genderIdentity)))
    .map(({ index }) => index));
  const maximumAssignedCount = allowSame
    ? compatiblePerformerIndexes.filter((indexes) => indexes.length > 0).length
    : maximumBipartiteAssignmentCount(compatiblePerformerIndexes, performers.length);
  if (maximumAssignedCount === 0) return [];
  const performerOrder = new Map(performers.map((performer, index) => [String(performerOptionId(performer)), index]));
  function collect(index, used, assignedCount) {
    if (recommendations.length >= maximum) return;
    const remainingCompatibleIndexes = compatiblePerformerIndexes.slice(index);
    const remainingAssignableCount = allowSame
      ? remainingCompatibleIndexes.filter((indexes) => indexes.length > 0).length
      : maximumBipartiteAssignmentCount(remainingCompatibleIndexes.map((indexes) =>
        indexes.filter((performerIndex) => !used.has(String(performerOptionId(performers[performerIndex]))))), performers.length);
    if (assignedCount + remainingAssignableCount < maximumAssignedCount) return;
    if (index === slots.length) {
      if (assignedCount !== maximumAssignedCount) return;
      const assignments = Object.fromEntries(current.map(({ slot, performer }) =>
        [String(slot.slotDefinitionId), performer ? String(performerOptionId(performer)) : ""]));
      const key = labeledSlots.length === 0
        ? Object.values(assignments).sort().join(",")
        : [...new Set(slots.map((slot) => String(slot.label || "")))].map((label) =>
          `${label}:${current.filter(({ slot }) => String(slot.label || "") === label)
            .map(({ performer }) => performer ? String(performerOptionId(performer)) : "").sort().join(",")}`).join("|");
      if (!seen.has(key) && recommendations.length < maximum) {
        seen.add(key);
        recommendations.push({
          assignments,
          description: current.map(({ slot, performer }) =>
            labeledSlots.length
              ? `${slot.label}: ${performer?.name || "Unassigned"}`
              : performer?.name || "Unassigned").join(", "),
        });
      }
      return;
    }
    const slot = slots[index];
    const equivalentPredecessor = [...current].reverse().find(({ slot: assignedSlot }) =>
      interchangeableSlotKey(assignedSlot) === interchangeableSlotKey(slot));
    const minimumPerformerOrder = equivalentPredecessor
      ? performerOrder.get(String(performerOptionId(equivalentPredecessor.performer)))
      : -1;
    for (const performerIndex of compatiblePerformerIndexes[index]) {
      const performer = performers[performerIndex];
      const performerId = performerOptionId(performer);
      if (performerIndex < minimumPerformerOrder) continue;
      if (performerId == null || (!allowSame && used.has(String(performerId)))) continue;
      current.push({ slot, performer });
      if (!allowSame) used.add(String(performerId));
      collect(index + 1, used, assignedCount + 1);
      if (!allowSame) used.delete(String(performerId));
      current.pop();
      if (recommendations.length >= maximum) return;
    }
    current.push({ slot, performer: null });
    collect(index + 1, used, assignedCount);
    current.pop();
  }
  collect(0, new Set(), 0);
  return recommendations;
}

function maximumBipartiteAssignmentCount(compatiblePerformerIndexes, performerCount) {
  const matchedSlotByPerformer = Array(performerCount).fill(-1);
  function match(slotIndex, visitedPerformers) {
    for (const performerIndex of compatiblePerformerIndexes[slotIndex]) {
      if (visitedPerformers.has(performerIndex)) continue;
      visitedPerformers.add(performerIndex);
      if (matchedSlotByPerformer[performerIndex] === -1
          || match(matchedSlotByPerformer[performerIndex], visitedPerformers)) {
        matchedSlotByPerformer[performerIndex] = slotIndex;
        return true;
      }
    }
    return false;
  }
  return compatiblePerformerIndexes.reduce((count, _, slotIndex) =>
    count + (match(slotIndex, new Set()) ? 1 : 0), 0);
}

export function findUniquePerformerSlotAssignment(slots, performers) {
  if (!slots?.length || !performers?.length) return null;
  const hasLabels = slots.some((slot) => String(slot.label || "").trim());
  if (hasLabels && slots.some((slot) => !String(slot.label || "").trim())) return null;
  const allowSame = slots[0].allowSamePerformerInMultipleSlots === true;
  if (!hasLabels && slots.every((slot) => !slot.genderHints?.length)
      && slots.length === performers.length && !allowSame) {
    const orderedSlots = [...slots].sort((a, b) => String(a.slotDefinitionId).localeCompare(String(b.slotDefinitionId)));
    const orderedPerformers = [...performers].sort((a, b) => String(a.name).localeCompare(String(b.name)) || a.performerId - b.performerId);
    return orderedSlots.map((slot, index) => ({ slot, performer: orderedPerformers[index] }));
  }
  const results = new Map();
  const current = [];
  function search(index, used) {
    if (results.size > 1) return;
    if (index === slots.length) {
      const key = [...new Set(slots.map((slot) => slot.label || ""))].map((label) =>
        `${label}:${current.filter((pair) => (pair.slot.label || "") === label).map((pair) => pair.performer.performerId).sort((a, b) => a - b).join(",")}`).join("|");
      if (!results.has(key)) results.set(key, [...current]);
      return;
    }
    const slot = slots[index];
    for (const performer of performers) {
      if (!allowSame && used.has(performer.performerId)) continue;
      if (slot.genderHints?.length && !slot.genderHints.some((hint) => normalizeGender(hint) === normalizeGender(performer.gender))) continue;
      current.push({ slot, performer });
      if (!allowSame) used.add(performer.performerId);
      search(index + 1, used);
      if (!allowSame) used.delete(performer.performerId);
      current.pop();
    }
  }
  search(0, new Set());
  return results.size === 1 ? [...results.values()][0] : null;
}

export function groupAutoAssignCandidates(candidates) {
  const groups = new Map();
  for (const candidate of candidates || []) {
    const assignment = candidate.assignment || [];
    const signature = assignment
      .map(({ slot, performer }) => `${slot.slotDefinitionId}:${performer.performerId}`)
      .join("|");
    const key = `${candidate.tagId}:${signature}`;
    if (!groups.has(key))
      groups.set(key, {
        key,
        tagName: candidate.tagName || "Tag segment",
        candidates: [],
        assignment,
        counts: { unreviewed: 0, approved: 0, rejected: 0 },
      });
    const group = groups.get(key);
    group.candidates.push(candidate);
    group.counts[candidate.reviewState] = (group.counts[candidate.reviewState] || 0) + 1;
  }
  return [...groups.values()].map((group) => ({
    ...group,
    candidates: [...group.candidates].sort((left, right) =>
      left.startSec - right.startSec
      || (left.endSec ?? left.startSec) - (right.endSec ?? right.startSec)
      || left.id - right.id),
  }));
}

export function filterSegmentQuickSearch(segments, query, limit = 20) {
  const needle = String(query || "").trim().toLocaleLowerCase();
  const matches = (segment) => {
    if (!needle) return true;
    const label = String(segment.segment?.tagName || segment.tagName || "").toLocaleLowerCase();
    if (label.includes(needle)) return true;
    let cursor = -1;
    for (const character of needle) {
      const next = label.indexOf(character, cursor + 1);
      if (next < 0) return false;
      cursor = next;
    }
    return true;
  };
  return (segments || []).filter(matches)
    .slice(0, Math.max(1, Number(limit) || 20));
}

export function buildSegmentQuickSearchEntries(lanes) {
  return (lanes || []).flatMap((lane) => lane.markers.map((marker) => ({
    segment: marker.segment,
    laneKey: lane.key,
    groupKey: lane.segmentGroupId == null ? "ungrouped" : `group:${lane.segmentGroupId}`,
    groupName: lane.segmentGroupName || "Ungrouped",
    performers: lane.performers || [],
    performerAssignments: lane.performerAssignments || [],
  })));
}

export function shouldShowQuickSearchGroups(entries) {
  return new Set((entries || []).map((entry) => entry.groupKey)).size > 1;
}

export function rankPerformerOptions(performers, videoPerformers, genderHints) {
  const performerId = performerOptionId;
  const videoIds = new Set((videoPerformers || []).map(performerId));
  const hints = new Set((genderHints || []).map(normalizeGender));
  const unique = new Map([...(videoPerformers || []), ...(performers || [])].map((performer) => [performerId(performer), performer]));
  return [...unique.values()].sort((left, right) => {
    const leftVideo = left.isVideoPerformer ?? videoIds.has(performerId(left)); const rightVideo = right.isVideoPerformer ?? videoIds.has(performerId(right));
    if (leftVideo !== rightVideo) return rightVideo - leftVideo;
    const leftGender = normalizeGender(left.gender || left.genderIdentity);
    const rightGender = normalizeGender(right.gender || right.genderIdentity);
    const leftMatch = left.matchesGenderHint ?? hints.has(leftGender); const rightMatch = right.matchesGenderHint ?? hints.has(rightGender);
    return rightMatch - leftMatch || String(left.name).localeCompare(String(right.name)) || performerId(left) - performerId(right);
  });
}

export { ANY_SLOT_ROLE, BROWSE_FILTER_CRITERIA, BROWSE_SORT_OPTIONS, BROWSE_URL_OPTIONS, interchangeableSlotKey };

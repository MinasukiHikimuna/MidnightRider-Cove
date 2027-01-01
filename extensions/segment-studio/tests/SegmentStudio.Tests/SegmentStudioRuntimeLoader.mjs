const runtimeModules = {
  "@cove/runtime/react": "export default globalThis.__segmentStudioReact;",
  "@cove/runtime/react-dom": "export const createPortal = (child) => child;",
  "@cove/runtime/api": "export const extensionFetch = (...args) => { if (!globalThis.__segmentStudioFetch) throw new Error('not used'); return globalThis.__segmentStudioFetch(...args); };",
  "@cove/runtime/lucide-react": [
    "export const Loader2 = () => null;",
    "export const StepBack = () => null;",
    "export const StepForward = () => null;",
  ].join("\n"),
  // Like Cove 1.5.1 and earlier, this exports neither ExtensionEntityActions nor
  // ExtensionSelectionActions: the bundle has to load without them.
  "@cove/runtime/components": [
    "export const DetailListPagination = () => null;",
    "export const DetailListToolbar = () => null;",
    "export const EntityReferenceMultiSelector = () => null;",
    "export const EntityReferenceSelector = () => null;",
    "export const ListPage = () => null;",
    "export const SegmentPreviewMedia = () => null;",
    "export const VIDEO_CRITERIA = [{ id: 'hasSegments', filterKey: 'hasSegmentsCriterion' }, { id: 'tags', filterKey: 'tagsCriterion' }];",
    "export const VIDEO_SORT_OPTIONS = [{ value: 'title', label: 'Title' }, { value: 'random', label: 'Random' }];",
    "export const VideoPlayer = () => null;",
    "export const formatDuration = String;",
    "export const formatSegmentRange = (start, end) => end == null ? String(start) : `${start} - ${end}`;",
    "export const getDefaultFilter = () => null;",
    "export const useListUrlState = () => ({});",
    "export const useRegisterExtensionKeyboardActions = () => {};",
    "export const useExtensionKeyboardBindings = () => ({});",
  ].join("\n"),
};

export function resolve(specifier, context, nextResolve) {
  if (Object.hasOwn(runtimeModules, specifier)) {
    const source = Buffer.from(runtimeModules[specifier]).toString("base64");
    return { url: `data:text/javascript;base64,${source}`, shortCircuit: true };
  }
  return nextResolve(specifier, context);
}

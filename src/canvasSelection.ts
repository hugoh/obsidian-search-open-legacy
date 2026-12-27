import type { TFile, WorkspaceLeaf } from "obsidian";

interface CanvasNode {
  id: string;
  text?: string;
}

/** The slice of a Canvas view used to select the matched card in a preview. */
interface CanvasLeafView {
  file?: TFile;
  canvas?: {
    data: { nodes?: CanvasNode[] };
    nodes: Map<string, CanvasNode>;
    selectOnly(node: CanvasNode): void;
    setReadonly(readonly: boolean): void;
    zoomToSelection(): void;
  };
}

/**
 * Locks every canvas this leaf opens, links followed in the preview included:
 * a canvas has no reading mode, so Backspace would delete the selected card.
 * Obsidian resets the lock on each load, and does not save it for the file.
 */
export function keepCanvasReadOnly(leaf: WorkspaceLeaf) {
  const openFile = leaf.openFile.bind(leaf);
  leaf.openFile = async (...args) => {
    await openFile(...args);
    (leaf.view as CanvasLeafView).canvas?.setReadonly(true);
  };
}

/**
 * Selects and zooms to the canvas card whose text a search result matched,
 * once the leaf shows that canvas.
 */
export function selectMatchedCard(
  leaf: WorkspaceLeaf,
  file: TFile,
  matchedText: string | undefined,
) {
  const view = leaf.view as CanvasLeafView;
  if (matchedText === undefined || view.file !== file || !view.canvas) return;
  const { canvas } = view;
  const found = canvas.data.nodes?.find((node) => node.text === matchedText);
  const card = found && canvas.nodes.get(found.id);
  if (!card) return;
  canvas.selectOnly(card);
  canvas.zoomToSelection();
}

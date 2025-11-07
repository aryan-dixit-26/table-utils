// src/core/types.ts
export interface ResizableConfig {
  minWidth?: number;
  maxWidth?: number;
  persistWidths?: boolean;
  storageKey?: string;
  onResize?: (columnIndex: number, newWidth: number) => void;
  onResizeStart?: (columnIndex: number) => void;
  onResizeEnd?: (columnIndex: number, newWidth: number) => void;
  resizeMode?: 'fit' | 'overflow';
  handleWidth?: number; // Width of the resize handle in pixels
  disabledColumns?: number[]; // Column indices that shouldn't be resizable
}

export interface ColumnState {
  index: number;
  width: number;
  minWidth: number;
  maxWidth: number;
  element: HTMLElement;
  handle?: HTMLElement;
}

export interface ResizeState {
  columnIndex: number;
  startX: number;
  startWidth: number;
  nextColumnIndex?: number;
  nextColumnStartWidth?: number;
}
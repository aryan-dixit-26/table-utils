import { ColumnState, ResizableConfig, ResizeState } from "./types";

// src/core/ResizableTable.ts
export class ResizableTable {
  private table: HTMLTableElement;
  private config: Required<ResizableConfig>;
  private columns: ColumnState[] = [];
  private resizeState: ResizeState | null = null;
  private headerRow: HTMLTableRowElement | null = null;

  // Bound methods for event listeners
  private boundMouseMove: (e: MouseEvent) => void;
  private boundMouseUp: () => void;

  constructor(table: HTMLTableElement, config: Partial<ResizableConfig> = {}) {
    this.table = table;
    this.config = {
      minWidth: config.minWidth ?? 50,
      maxWidth: config.maxWidth ?? Infinity,
      persistWidths: config.persistWidths ?? false,
      storageKey: config.storageKey ?? `resizable-table-${this.generateTableId()}`,
      onResize: config.onResize ?? (() => {}),
      onResizeStart: config.onResizeStart ?? (() => {}),
      onResizeEnd: config.onResizeEnd ?? (() => {}),
      resizeMode: config.resizeMode ?? 'overflow',
      handleWidth: config.handleWidth ?? 8,
      disabledColumns: config.disabledColumns ?? []
    };

    // Bind methods
    this.boundMouseMove = this.onMouseMove.bind(this);
    this.boundMouseUp = this.onMouseUp.bind(this);

    this.init();
  }

  private generateTableId(): string {
    return Math.random().toString(36).substring(2, 9);
  }

  private init(): void {
    // Force table layout to fixed for consistent column sizing
    this.table.style.tableLayout = 'fixed';

    // Find header row
    this.headerRow = this.table.querySelector('thead tr') || 
                     this.table.querySelector('tr');

    if (!this.headerRow) {
      console.warn('ResizableTable: No header row found');
      return;
    }

    // Initialize columns
    const headers = Array.from(this.headerRow.children) as HTMLElement[];
    headers.forEach((th, index) => {
      if (this.config.disabledColumns.includes(index)) {
        return; // Skip disabled columns
      }

      const computedWidth = th.offsetWidth;
      const columnState: ColumnState = {
        index,
        width: computedWidth,
        minWidth: this.config.minWidth,
        maxWidth: this.config.maxWidth,
        element: th
      };

      this.columns.push(columnState);

      // Create and attach resize handle
      const handle = this.createResizeHandle(th, index);
      columnState.handle = handle;
      th.appendChild(handle);

      // Set initial width
      th.style.width = `${computedWidth}px`;
    });

    // Load persisted widths if enabled
    if (this.config.persistWidths) {
      this.loadPersistedWidths();
    }
  }

  private createResizeHandle(th: HTMLElement, index: number): HTMLElement {
    const handle = document.createElement('div');
    handle.className = 'resizable-column-handle';
    handle.style.cssText = `
      position: absolute;
      right: 0;
      top: 0;
      bottom: 0;
      width: ${this.config.handleWidth}px;
      cursor: col-resize;
      user-select: none;
      z-index: 1;
    `;

    // Add visual indicator on hover
    handle.addEventListener('mouseenter', () => {
      handle.style.backgroundColor = 'rgba(0, 0, 0, 0.1)';
    });

    handle.addEventListener('mouseleave', () => {
      if (!this.resizeState) {
        handle.style.backgroundColor = 'transparent';
      }
    });

    handle.addEventListener('mousedown', (e) => this.onMouseDown(e, index));

    // Make parent th positioned for absolute positioning
    if (getComputedStyle(th).position === 'static') {
      th.style.position = 'relative';
    }

    return handle;
  }

  private onMouseDown(e: MouseEvent, columnIndex: number): void {
    e.preventDefault();
    e.stopPropagation();

    const column = this.columns.find(col => col.index === columnIndex);
    if (!column) return;

    this.resizeState = {
      columnIndex,
      startX: e.pageX,
      startWidth: column.width
    };

    // For 'fit' mode, also track the next column
    if (this.config.resizeMode === 'fit') {
      const nextColumn = this.columns.find(col => col.index === columnIndex + 1);
      if (nextColumn) {
        this.resizeState.nextColumnIndex = nextColumn.index;
        this.resizeState.nextColumnStartWidth = nextColumn.width;
      }
    }

    // Add active class to handle
    if (column.handle) {
      column.handle.style.backgroundColor = 'rgba(0, 0, 0, 0.2)';
    }

    // Attach global event listeners
    document.addEventListener('mousemove', this.boundMouseMove);
    document.addEventListener('mouseup', this.boundMouseUp);

    // Prevent text selection during resize
    document.body.style.userSelect = 'none';
    document.body.style.cursor = 'col-resize';

    this.config.onResizeStart(columnIndex);
  }

  private onMouseMove(e: MouseEvent): void {
    if (!this.resizeState) return;

    const column = this.columns.find(col => col.index === this.resizeState!.columnIndex);
    if (!column) return;

    const deltaX = e.pageX - this.resizeState.startX;
    let newWidth = Math.max(
      column.minWidth,
      Math.min(column.maxWidth, this.resizeState.startWidth + deltaX)
    );

    // For 'fit' mode, adjust next column
    if (this.config.resizeMode === 'fit' && this.resizeState.nextColumnIndex !== undefined) {
      const nextColumn = this.columns.find(col => col.index === this.resizeState!.nextColumnIndex);
      if (nextColumn && this.resizeState.nextColumnStartWidth !== undefined) {
        const nextNewWidth = this.resizeState.nextColumnStartWidth - deltaX;
        
        // Ensure next column respects its constraints
        if (nextNewWidth < nextColumn.minWidth) {
          const excess = nextColumn.minWidth - nextNewWidth;
          newWidth = this.resizeState.startWidth + deltaX - excess;
        } else if (nextNewWidth > nextColumn.maxWidth) {
          const excess = nextNewWidth - nextColumn.maxWidth;
          newWidth = this.resizeState.startWidth + deltaX + excess;
        }

        // Update next column width
        const finalNextWidth = this.resizeState.nextColumnStartWidth - (newWidth - this.resizeState.startWidth);
        nextColumn.width = finalNextWidth;
        nextColumn.element.style.width = `${finalNextWidth}px`;
      }
    }

    // Update current column
    column.width = newWidth;
    column.element.style.width = `${newWidth}px`;

    this.config.onResize(column.index, newWidth);
  }

  private onMouseUp(): void {
    if (!this.resizeState) return;

    const column = this.columns.find(col => col.index === this.resizeState!.columnIndex);
    
    // Remove active class from handle
    if (column?.handle) {
      column.handle.style.backgroundColor = 'transparent';
    }

    // Remove global event listeners
    document.removeEventListener('mousemove', this.boundMouseMove);
    document.removeEventListener('mouseup', this.boundMouseUp);

    // Restore styles
    document.body.style.userSelect = '';
    document.body.style.cursor = '';

    // Persist widths if enabled
    if (this.config.persistWidths) {
      this.persistWidths();
    }

    if (column) {
      this.config.onResizeEnd(column.index, column.width);
    }

    this.resizeState = null;
  }

  private persistWidths(): void {
    const widths: Record<number, number> = {};
    this.columns.forEach(col => {
      widths[col.index] = col.width;
    });

    try {
      localStorage.setItem(this.config.storageKey, JSON.stringify(widths));
    } catch (e) {
      console.warn('ResizableTable: Failed to persist widths', e);
    }
  }

  private loadPersistedWidths(): void {
    try {
      const stored = localStorage.getItem(this.config.storageKey);
      if (!stored) return;

      const widths: Record<number, number> = JSON.parse(stored);
      
      this.columns.forEach(col => {
        if (widths[col.index] !== undefined) {
          col.width = widths[col.index];
          col.element.style.width = `${col.width}px`;
        }
      });
    } catch (e) {
      console.warn('ResizableTable: Failed to load persisted widths', e);
    }
  }

  public resetWidths(): void {
    this.columns.forEach(col => {
      const computedWidth = col.element.offsetWidth;
      col.width = computedWidth;
      col.element.style.width = `${computedWidth}px`;
    });

    if (this.config.persistWidths) {
      try {
        localStorage.removeItem(this.config.storageKey);
      } catch (e) {
        console.warn('ResizableTable: Failed to remove persisted widths', e);
      }
    }
  }

  public getColumnWidths(): Record<number, number> {
    const widths: Record<number, number> = {};
    this.columns.forEach(col => {
      widths[col.index] = col.width;
    });
    return widths;
  }

  public destroy(): void {
    // Remove event listeners
    document.removeEventListener('mousemove', this.boundMouseMove);
    document.removeEventListener('mouseup', this.boundMouseUp);

    // Remove handles
    this.columns.forEach(col => {
      if (col.handle && col.handle.parentNode) {
        col.handle.parentNode.removeChild(col.handle);
      }
    });

    // Clear columns
    this.columns = [];
    this.resizeState = null;
  }
}
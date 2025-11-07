// src/react/useResizableColumns.ts
import { useEffect, useRef } from 'react';
import type { ResizableConfig } from '../core/types';
import { ResizableTable } from '../core/ResizeableTable';

export function useResizableColumns(config?: ResizableConfig) {
  const tableRef = useRef<HTMLTableElement>(null);
  const instanceRef = useRef<ResizableTable | null>(null);

  useEffect(() => {
    if (tableRef.current) {
      instanceRef.current = new ResizableTable(tableRef.current, config);
    }

    return () => {
      instanceRef.current?.destroy();
    };
  }, [config]);

  return tableRef;
}
// In your table component - ZERO breaking changes!
import { useResizableColumns } from '@your-design-system/resizable-columns';

function MyTable() {
  const tableRef = useResizableColumns({
    minWidth: 60,
    persistWidths: true,
    onResize: (index, width) => console.log(`Column ${index}: ${width}px`)
  });

  return (
    <table ref={tableRef} className="w-full">
      {/* Your existing table code - no changes needed! */}
    </table>
  );
}
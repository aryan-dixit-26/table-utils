resizable-columns/
├── src/
│   ├── index.ts                 # Main export
│   ├── core/
│   │   ├── ResizableTable.ts    # Core logic (framework-agnostic)
│   │   └── types.ts             # TypeScript interfaces
│   ├── react/
│   │   ├── useResizableColumns.ts  # React hook
│   │   └── ResizableTableWrapper.tsx  # Optional React component
│   ├── utils/
│   │   ├── dom.ts               # DOM manipulation helpers
│   │   └── storage.ts           # Optional: persist column widths
│   └── styles/
│       └── resizable.css        # Minimal styling for resize handles
├── examples/
│   ├── react-example/
│   └── vanilla-example/
├── tests/
└── package.json
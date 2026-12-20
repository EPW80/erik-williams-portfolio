// Upload checks for the CutQuote demo, kept separate from the component so they can be tested.
export const maxDxfBytes = 2 * 1024 * 1024;

// Checked before reading, so oversize files are rejected without loading them.
export function checkDxfFile(name: string, size: number): string | undefined {
  return !/\.dxf$/i.test(name) || size === 0 || size > maxDxfBytes
    ? "Choose an ASCII DXF file between 1 byte and 2 MB."
    : undefined;
}

// Binary DXF contains null bytes; an ASCII DXF has at least one SECTION and ends with EOF.
export function checkDxfText(source: string): string | undefined {
  return source.includes("\0") || !/^\s*0\s*\r?\n\s*SECTION\s*$/im.test(source) || !/^\s*0\s*\r?\n\s*EOF\s*$/im.test(source)
    ? "Export the drawing as an ASCII DXF file."
    : undefined;
}

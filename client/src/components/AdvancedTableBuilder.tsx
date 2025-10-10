import { useState, useEffect } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card } from "./ui/card";
import { Plus, Minus, Merge, Ungroup, Palette } from "lucide-react";
import type { TableStructure, TableCell } from "@shared/schema";

interface AdvancedTableBuilderProps {
  tableStructure: TableStructure | null;
  onChange: (structure: TableStructure) => void;
}

interface CellSelection {
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
}

export default function AdvancedTableBuilder({ tableStructure, onChange }: AdvancedTableBuilderProps) {
  const [selection, setSelection] = useState<CellSelection | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const initializeStructure = (rows: number, cols: number): TableStructure => {
    const cells: TableCell[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cells.push({
          row: r,
          col: c,
          rowspan: 1,
          colspan: 1,
          content: '',
          type: 'data'
        });
      }
    }
    return { rows, cols, cells };
  };

  useEffect(() => {
    if (!tableStructure || tableStructure.cells.length === 0) {
      const rows = tableStructure?.rows || 5;
      const cols = tableStructure?.cols || 5;
      onChange(initializeStructure(rows, cols));
    }
  }, []);

  if (!tableStructure || tableStructure.cells.length === 0) {
    return <div className="p-4 text-muted-foreground">Initializing table...</div>;
  }

  const structure = tableStructure;

  const getCellAt = (row: number, col: number): TableCell | undefined => {
    return structure.cells.find(cell => 
      row >= cell.row && row < cell.row + (cell.rowspan || 1) &&
      col >= cell.col && col < cell.col + (cell.colspan || 1)
    );
  };

  const isCellOccupied = (row: number, col: number): boolean => {
    const cell = getCellAt(row, col);
    if (!cell) return false;
    return cell.row !== row || cell.col !== col;
  };

  const isCellSelected = (row: number, col: number): boolean => {
    if (!selection) return false;
    const minRow = Math.min(selection.startRow, selection.endRow);
    const maxRow = Math.max(selection.startRow, selection.endRow);
    const minCol = Math.min(selection.startCol, selection.endCol);
    const maxCol = Math.max(selection.startCol, selection.endCol);
    return row >= minRow && row <= maxRow && col >= minCol && col <= maxCol;
  };

  const handleMouseDown = (row: number, col: number) => {
    if (isCellOccupied(row, col)) return;
    setSelection({ startRow: row, startCol: col, endRow: row, endCol: col });
    setIsDragging(true);
  };

  const handleMouseEnter = (row: number, col: number) => {
    if (!isDragging || !selection) return;
    if (isCellOccupied(row, col)) return;
    setSelection({ ...selection, endRow: row, endCol: col });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const addRow = () => {
    const newCells = [...structure.cells];
    for (let c = 0; c < structure.cols; c++) {
      newCells.push({
        row: structure.rows,
        col: c,
        rowspan: 1,
        colspan: 1,
        content: '',
        type: 'data'
      });
    }
    onChange({ ...structure, rows: structure.rows + 1, cells: newCells });
  };

  const removeRow = () => {
    if (structure.rows <= 1) return;
    const newRows = structure.rows - 1;
    const newCells = structure.cells
      .filter(cell => cell.row < newRows)
      .map(cell => {
        if (cell.row + cell.rowspan > newRows) {
          return { ...cell, rowspan: newRows - cell.row };
        }
        return cell;
      })
      .filter(cell => cell.rowspan > 0);
    onChange({ rows: newRows, cols: structure.cols, cells: newCells });
  };

  const addColumn = () => {
    const newCells = [...structure.cells];
    for (let r = 0; r < structure.rows; r++) {
      newCells.push({
        row: r,
        col: structure.cols,
        rowspan: 1,
        colspan: 1,
        content: '',
        type: 'data'
      });
    }
    onChange({ ...structure, cols: structure.cols + 1, cells: newCells });
  };

  const removeColumn = () => {
    if (structure.cols <= 1) return;
    const newCols = structure.cols - 1;
    const newCells = structure.cells
      .filter(cell => cell.col < newCols)
      .map(cell => {
        if (cell.col + cell.colspan > newCols) {
          return { ...cell, colspan: newCols - cell.col };
        }
        return cell;
      })
      .filter(cell => cell.colspan > 0);
    onChange({ rows: structure.rows, cols: newCols, cells: newCells });
  };

  const mergeCells = () => {
    if (!selection) return;
    
    const minRow = Math.min(selection.startRow, selection.endRow);
    const maxRow = Math.max(selection.startRow, selection.endRow);
    const minCol = Math.min(selection.startCol, selection.endCol);
    const maxCol = Math.max(selection.startCol, selection.endCol);
    
    const rowspan = maxRow - minRow + 1;
    const colspan = maxCol - minCol + 1;

    const cellsToMerge = structure.cells.filter(cell => 
      cell.row >= minRow && cell.row <= maxRow && cell.col >= minCol && cell.col <= maxCol
    );
    
    const combinedContent = cellsToMerge
      .map(c => c.content)
      .filter(c => c)
      .join(' ');

    const newCells = structure.cells.filter(cell => 
      !(cell.row >= minRow && cell.row <= maxRow && cell.col >= minCol && cell.col <= maxCol)
    );

    const mergedCell: TableCell = {
      row: minRow,
      col: minCol,
      rowspan,
      colspan,
      content: combinedContent,
      type: cellsToMerge[0]?.type || 'data',
      bgColor: cellsToMerge[0]?.bgColor
    };

    onChange({ ...structure, cells: [...newCells, mergedCell] });
    setSelection(null);
  };

  const unmergeCells = () => {
    if (!selection) return;
    
    const minRow = Math.min(selection.startRow, selection.endRow);
    const minCol = Math.min(selection.startCol, selection.endCol);
    
    const cellToUnmerge = getCellAt(minRow, minCol);
    if (!cellToUnmerge || (cellToUnmerge.rowspan === 1 && cellToUnmerge.colspan === 1)) return;

    const newCells = structure.cells.filter(cell => 
      !(cell.row === cellToUnmerge.row && cell.col === cellToUnmerge.col)
    );

    const maxRow = Math.min(cellToUnmerge.row + cellToUnmerge.rowspan, structure.rows);
    const maxCol = Math.min(cellToUnmerge.col + cellToUnmerge.colspan, structure.cols);

    for (let r = cellToUnmerge.row; r < maxRow; r++) {
      for (let c = cellToUnmerge.col; c < maxCol; c++) {
        const isFirstCell = r === cellToUnmerge.row && c === cellToUnmerge.col;
        newCells.push({
          row: r,
          col: c,
          rowspan: 1,
          colspan: 1,
          content: isFirstCell ? cellToUnmerge.content : '',
          type: isFirstCell ? cellToUnmerge.type : 'data',
          bgColor: isFirstCell ? cellToUnmerge.bgColor : undefined
        });
      }
    }

    onChange({ ...structure, cells: newCells });
    setSelection(null);
  };

  const setCellColor = (color: string) => {
    if (!selection) return;
    
    const minRow = Math.min(selection.startRow, selection.endRow);
    const maxRow = Math.max(selection.startRow, selection.endRow);
    const minCol = Math.min(selection.startCol, selection.endCol);
    const maxCol = Math.max(selection.startCol, selection.endCol);

    const newCells = structure.cells.map(cell => {
      if (cell.row >= minRow && cell.row <= maxRow && cell.col >= minCol && cell.col <= maxCol) {
        return { ...cell, bgColor: color };
      }
      return cell;
    });

    onChange({ ...structure, cells: newCells });
  };

  const setCellType = (type: 'header' | 'data' | 'total') => {
    if (!selection) return;
    
    const minRow = Math.min(selection.startRow, selection.endRow);
    const maxRow = Math.max(selection.startRow, selection.endRow);
    const minCol = Math.min(selection.startCol, selection.endCol);
    const maxCol = Math.max(selection.startCol, selection.endCol);

    const newCells = structure.cells.map(cell => {
      if (cell.row >= minRow && cell.row <= maxRow && cell.col >= minCol && cell.col <= maxCol) {
        return { ...cell, type };
      }
      return cell;
    });

    onChange({ ...structure, cells: newCells });
  };

  const updateCellContent = (row: number, col: number, content: string) => {
    const newCells = structure.cells.map(c => 
      c.row === row && c.col === col 
        ? { ...c, content }
        : c
    );
    onChange({ ...structure, cells: newCells });
  };

  const colors = [
    { value: '#E3F2FD', label: 'Light Blue' },
    { value: '#F3E5F5', label: 'Light Purple' },
    { value: '#E8F5E9', label: 'Light Green' },
    { value: '#FFF3E0', label: 'Light Orange' },
    { value: '#FCE4EC', label: 'Light Pink' },
    { value: '#F5F5F5', label: 'Light Gray' },
  ];

  return (
    <div className="space-y-4" onMouseUp={handleMouseUp}>
      <div className="flex gap-2 flex-wrap items-center">
        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={addRow} data-testid="button-add-row">
            <Plus className="w-4 h-4 mr-1" />
            Row
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={removeRow} 
            disabled={structure.rows <= 1}
            data-testid="button-remove-row"
          >
            <Minus className="w-4 h-4 mr-1" />
            Row
          </Button>
        </div>

        <div className="flex gap-1">
          <Button size="sm" variant="outline" onClick={addColumn} data-testid="button-add-column">
            <Plus className="w-4 h-4 mr-1" />
            Column
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={removeColumn} 
            disabled={structure.cols <= 1}
            data-testid="button-remove-column"
          >
            <Minus className="w-4 h-4 mr-1" />
            Column
          </Button>
        </div>

        <div className="flex gap-1">
          <Button 
            size="sm" 
            variant="outline" 
            onClick={mergeCells} 
            disabled={!selection}
            data-testid="button-merge-cells"
          >
            <Merge className="w-4 h-4 mr-1" />
            Merge
          </Button>
          <Button 
            size="sm" 
            variant="outline" 
            onClick={unmergeCells} 
            disabled={!selection}
            data-testid="button-unmerge-cells"
          >
            <Ungroup className="w-4 h-4 mr-1" />
            Unmerge
          </Button>
        </div>

        <div className="flex gap-2 items-center">
          <Palette className="w-4 h-4" />
          {colors.map(color => (
            <button
              key={color.value}
              className="w-6 h-6 rounded border-2 border-border"
              style={{ backgroundColor: color.value }}
              onClick={() => setCellColor(color.value)}
              disabled={!selection}
              title={color.label}
              data-testid={`button-color-${color.label.toLowerCase().replace(' ', '-')}`}
            />
          ))}
        </div>

        <Select 
          value={selection ? 'data' : ''} 
          onValueChange={(value) => setCellType(value as 'header' | 'data' | 'total')}
          disabled={!selection}
        >
          <SelectTrigger className="w-32" data-testid="select-cell-type">
            <SelectValue placeholder="Cell Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="header">Header</SelectItem>
            <SelectItem value="data">Data</SelectItem>
            <SelectItem value="total">Total</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="overflow-auto">
        <table className="border-collapse w-full">
          <tbody>
            {Array.from({ length: structure.rows }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: structure.cols }).map((_, colIndex) => {
                  if (isCellOccupied(rowIndex, colIndex)) return null;
                  
                  const cell = getCellAt(rowIndex, colIndex) || {
                    row: rowIndex,
                    col: colIndex,
                    rowspan: 1,
                    colspan: 1,
                    content: '',
                    type: 'data' as const
                  };

                  return (
                    <td
                      key={colIndex}
                      rowSpan={cell.rowspan}
                      colSpan={cell.colspan}
                      className={`border border-border p-2 min-w-[100px] min-h-[40px] relative cursor-pointer ${
                        isCellSelected(rowIndex, colIndex) ? 'ring-2 ring-primary' : ''
                      } ${cell.type === 'header' ? 'font-semibold' : ''}`}
                      style={{ backgroundColor: cell.bgColor }}
                      onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
                      onMouseEnter={() => handleMouseEnter(rowIndex, colIndex)}
                      data-testid={`table-cell-${rowIndex}-${colIndex}`}
                    >
                      <input
                        type="text"
                        className="w-full bg-transparent border-none outline-none text-sm"
                        value={cell.content}
                        onChange={(e) => updateCellContent(rowIndex, colIndex, e.target.value)}
                        placeholder={`R${rowIndex}C${colIndex}`}
                        data-testid={`table-cell-input-${rowIndex}-${colIndex}`}
                      />
                      {(cell.rowspan > 1 || cell.colspan > 1) && (
                        <span className="absolute top-0 right-1 text-xs text-muted-foreground">
                          {cell.rowspan}×{cell.colspan}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      {selection && (
        <div className="text-sm text-muted-foreground">
          Selected: Row {Math.min(selection.startRow, selection.endRow)}-{Math.max(selection.startRow, selection.endRow)}, 
          Col {Math.min(selection.startCol, selection.endCol)}-{Math.max(selection.startCol, selection.endCol)}
        </div>
      )}
    </div>
  );
}

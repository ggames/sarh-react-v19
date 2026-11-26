import type { ReactNode } from 'react';
import { List, type RowComponentProps } from 'react-window';

type RowData = {
  items: readonly unknown[];
  renderRow: (item: unknown, index: number) => ReactNode;
};

const Row = ({ ariaAttributes, index, style, items, renderRow }: RowComponentProps<RowData>) => (
  <div {...ariaAttributes} style={style} className='row'>
    {renderRow(items[index], index)}
  </div>
);

type VirtualizedTableProps<T> = {
  data: readonly T[];
  renderRow: (item: T, index: number) => ReactNode;
  height?: number;
  rowHeight?: number;
};

export const VirtualizedTable = <T,>({
  data,
  renderRow,
  height = 400,
  rowHeight = 48,
}: VirtualizedTableProps<T>) => (
  <List
    rowComponent={Row}
    rowProps={{
      items: data,
      renderRow: (item, index) => renderRow(item as T, index),
    }}
    rowCount={data.length}
    rowHeight={rowHeight}
    style={{ height, width: '100%' }}
  />
);

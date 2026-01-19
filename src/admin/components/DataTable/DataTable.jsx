import { useState, useEffect, useRef } from 'react';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import Input from '../../../components/common/Input/Input';
import Pagination from '../../../components/common/Pagination/Pagination';
import Loading from '../../../components/common/Loading/Loading';

const DataTable = ({
  columns,
  data,
  loading = false,
  searchable = true,
  sortable = true,
  pagination = true,
  selectable = false,
  rowIdKey = 'id',
  selectedIds = [],
  onSelectChange,
  onRowClick,
  actions,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState(null);
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const selectAllRef = useRef(null);

  // Debug: log data và searchTerm
  useEffect(() => {
    if (data?.length > 0) {
      console.log('📊 [DataTable] Received data:', data.length, 'items');
      console.log('📊 [DataTable] First item:', data[0]);
      console.log('📊 [DataTable] Search term:', searchTerm);
    }
  }, [data, searchTerm]);

  // Lọc dữ liệu
  const filteredData = searchTerm
    ? data.filter((row) =>
        columns.some((col) =>
          String(row[col.key])
            .toLowerCase()
            .includes(searchTerm.toLowerCase())
        )
      )
    : data;

  // Sắp xếp dữ liệu
  const sortedData = sortColumn
    ? [...filteredData].sort((a, b) => {
        const aValue = a[sortColumn];
        const bValue = b[sortColumn];
        const modifier = sortDirection === 'asc' ? 1 : -1;

        if (typeof aValue === 'number' && typeof bValue === 'number') {
          return (aValue - bValue) * modifier;
        }

        return String(aValue).localeCompare(String(bValue)) * modifier;
      })
    : filteredData;

  // Paginate data
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const paginatedData = pagination
    ? sortedData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
      )
    : sortedData;

  // Debug pagination
  useEffect(() => {
    console.log('📊 [DataTable] Pagination debug:', {
      dataLength: data?.length,
      filteredDataLength: filteredData?.length,
      sortedDataLength: sortedData?.length,
      paginatedDataLength: paginatedData?.length,
      currentPage,
      itemsPerPage,
      totalPages,
      pagination,
      searchTerm
    });
    if (paginatedData?.length > 0) {
      console.log('📊 [DataTable] First paginated item:', paginatedData[0]);
    }
  }, [data, filteredData, sortedData, paginatedData, currentPage, searchTerm]);

  const pageIds = selectable
    ? paginatedData.map((row) => row[rowIdKey]).filter((id) => id !== undefined)
    : [];
  const allSelected = selectable && pageIds.length > 0 && pageIds.every((id) => selectedIds?.includes(id));
  const someSelected = selectable && pageIds.some((id) => selectedIds?.includes(id));

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = !allSelected && someSelected;
    }
  }, [allSelected, someSelected]);

  const handleSort = (columnKey) => {
    if (!sortable) return;

    if (sortColumn === columnKey) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(columnKey);
      setSortDirection('asc');
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="space-y-4">
      {/* Search */}
      {searchable && (
        <div className="max-w-md">
          <Input
            type="text"
            placeholder="Tìm kiếm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            leftIcon={<Search className="w-5 h-5" />}
            fullWidth
          />
        </div>
      )}

      {/* Table */}
      <div className="bg-dark-lighter rounded-lg overflow-hidden border border-dark">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-dark">
              <tr>
                {selectable && (
                  <th className="px-4 py-4 text-left text-sm font-semibold text-white">
                    <input
                      type="checkbox"
                      ref={selectAllRef}
                      checked={allSelected}
                      onChange={(e) => {
                        if (!onSelectChange) return;
                        if (e.target.checked) {
                          const merged = new Set([...(selectedIds || []), ...pageIds]);
                          onSelectChange(Array.from(merged));
                        } else {
                          const remaining = (selectedIds || []).filter((id) => !pageIds.includes(id));
                          onSelectChange(remaining);
                        }
                      }}
                      className="h-4 w-4 accent-primary"
                    />
                  </th>
                )}
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`px-6 py-4 text-left text-sm font-semibold text-white ${
                      sortable ? 'cursor-pointer hover:bg-dark-lighter' : ''
                    }`}
                    onClick={() => handleSort(column.key)}
                  >
                    <div className="flex items-center gap-2">
                      <span>{column.label}</span>
                      {sortable && sortColumn === column.key && (
                        <span>
                          {sortDirection === 'asc' ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                {actions && (
                  <th className="px-6 py-4 text-right text-sm font-semibold text-white">
                    Hành động
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-dark">
              {paginatedData.length > 0 ? (
                paginatedData.map((row, rowIndex) => (
                  <tr
                    key={rowIndex}
                    className={`hover:bg-dark transition-colors ${
                      onRowClick ? 'cursor-pointer' : ''
                    }`}
                    onClick={() => onRowClick?.(row)}
                  >
                    {selectable && (
                      <td className="px-4 py-4 text-sm text-gray-netflix-light" onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={selectedIds?.includes(row[rowIdKey])}
                          onChange={(e) => {
                            if (!onSelectChange) return;
                            const next = new Set(selectedIds || []);
                            if (e.target.checked) {
                              next.add(row[rowIdKey]);
                            } else {
                              next.delete(row[rowIdKey]);
                            }
                            onSelectChange(Array.from(next));
                          }}
                          className="h-4 w-4 accent-primary"
                        />
                      </td>
                    )}
                    {columns.map((column) => (
                      <td
                        key={column.key}
                        className="px-6 py-4 text-sm text-gray-netflix-light"
                      >
                        {column.render
                          ? column.render(row[column.key], row)
                          : row[column.key]}
                      </td>
                    ))}
                    {actions && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {actions(row)}
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length + (actions ? 1 : 0) + (selectable ? 1 : 0)}
                    className="px-6 py-12 text-center text-gray-netflix"
                  >
                    Không có dữ liệu
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div className="flex justify-center">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* Results info */}
      <div className="text-sm text-gray-netflix text-center">
        Hiển thị {paginatedData.length} trong tổng số {sortedData.length} kết quả
      </div>
    </div>
  );
};

export default DataTable;
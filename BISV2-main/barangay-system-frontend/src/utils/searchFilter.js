// src/utils/searchFilter.js

// Generic search filter for arrays of objects
export const filterData = (data, searchTerm, fields) => {
  if (!searchTerm || !data || !Array.isArray(data)) return data;

  const lowerSearchTerm = searchTerm.toLowerCase().trim();

  return data.filter(item => {
    return fields.some(field => {
      const value = getNestedValue(item, field);
      if (value === null || value === undefined) return false;
      return String(value).toLowerCase().includes(lowerSearchTerm);
    });
  });
};

// Get nested object value using dot notation
const getNestedValue = (obj, path) => {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
};

// Filter by multiple criteria
export const filterByMultipleCriteria = (data, filters) => {
  if (!data || !Array.isArray(data)) return data;

  return data.filter(item => {
    return Object.entries(filters).every(([key, value]) => {
      // Skip empty filters
      if (value === '' || value === 'All' || value === null || value === undefined) {
        return true;
      }

      const itemValue = getNestedValue(item, key);
      
      // Handle different comparison types
      if (typeof value === 'object' && value !== null) {
        // Range filter
        if (value.min !== undefined && value.max !== undefined) {
          return itemValue >= value.min && itemValue <= value.max;
        }
        // Array includes
        if (Array.isArray(value)) {
          return value.includes(itemValue);
        }
      }

      // Exact match
      return String(itemValue).toLowerCase() === String(value).toLowerCase();
    });
  });
};

// Sort data
export const sortData = (data, sortBy, sortOrder = 'asc') => {
  if (!data || !Array.isArray(data) || !sortBy) return data;

  return [...data].sort((a, b) => {
    const aValue = getNestedValue(a, sortBy);
    const bValue = getNestedValue(b, sortBy);

    // Handle null/undefined
    if (aValue === null || aValue === undefined) return 1;
    if (bValue === null || bValue === undefined) return -1;

    // Compare values
    let comparison = 0;
    if (aValue > bValue) comparison = 1;
    if (aValue < bValue) comparison = -1;

    return sortOrder === 'desc' ? -comparison : comparison;
  });
};

// Paginate data
export const paginateData = (data, page, rowsPerPage) => {
  if (!data || !Array.isArray(data)) return [];
  const startIndex = page * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;
  return data.slice(startIndex, endIndex);
};

// Search and filter hook
export const useSearchFilter = (initialData, searchFields) => {
  const [data, setData] = React.useState(initialData);
  const [searchTerm, setSearchTerm] = React.useState('');
  const [filters, setFilters] = React.useState({});
  const [sortBy, setSortBy] = React.useState('');
  const [sortOrder, setSortOrder] = React.useState('asc');
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);

  const filteredData = React.useMemo(() => {
    let result = initialData;
    
    // Apply search
    if (searchTerm) {
      result = filterData(result, searchTerm, searchFields);
    }
    
    // Apply filters
    if (Object.keys(filters).length > 0) {
      result = filterByMultipleCriteria(result, filters);
    }
    
    // Apply sort
    if (sortBy) {
      result = sortData(result, sortBy, sortOrder);
    }
    
    return result;
  }, [initialData, searchTerm, filters, sortBy, sortOrder, searchFields]);

  const paginatedData = React.useMemo(() => {
    return paginateData(filteredData, page, rowsPerPage);
  }, [filteredData, page, rowsPerPage]);

  return {
    filteredData,
    paginatedData,
    searchTerm,
    setSearchTerm,
    filters,
    setFilters,
    sortBy,
    setSortBy,
    sortOrder,
    setSortOrder,
    page,
    setPage,
    rowsPerPage,
    setRowsPerPage,
    totalRecords: filteredData.length,
  };
};

// Export helper
export const exportToCSV = (data, filename = 'export.csv') => {
  if (!data || data.length === 0) return;

  // Get headers from first object
  const headers = Object.keys(data[0]);
  
  // Create CSV content
  const csvContent = [
    headers.join(','),
    ...data.map(row =>
      headers.map(header => {
        const value = row[header];
        // Escape commas and quotes
        const escaped = String(value).replace(/"/g, '""');
        return `"${escaped}"`;
      }).join(',')
    )
  ].join('\n');

  // Create blob and download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Import React for hooks
import React from 'react';

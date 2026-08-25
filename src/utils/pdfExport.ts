import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Transaction } from '../types';
import { formatDate } from './formatters';

function formatPdfINR(amount: number): string {
  if (amount === undefined || amount === null || isNaN(amount)) return 'INR 0';
  const prefix = amount < 0 ? '-INR ' : 'INR ';
  return prefix + Math.abs(Math.round(amount)).toLocaleString('en-IN');
}

/**
 * Export Monthly Cashflow Statement for Tracker Tab
 */
export function exportTrackerPDF(
  monthName: string,
  year: number,
  transactions: Transaction[],
  summary: {
    income: number;
    expense: number;
    surplus: number;
  },
  userTitle = 'FinTracker User'
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Top Modern Header Bar
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 36, 'F');

  // Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('FinTracker', 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text('Monthly Income & Expense Cashflow Statement', 14, 23);

  // Right-aligned report period & date
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(`Period: ${monthName} ${year}`, 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on: ${generatedDate}`, 196, 23, { align: 'right' });

  // Key Financial Metrics Banner
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.roundedRect(14, 42, 182, 26, 2, 2, 'FD');

  // Total Income
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL INCOME', 22, 50);
  doc.setFontSize(12);
  doc.setTextColor(16, 185, 129); // Emerald 600
  doc.text(formatPdfINR(summary.income), 22, 58);

  // Total Expense
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('TOTAL EXPENSE', 78, 50);
  doc.setFontSize(12);
  doc.setTextColor(225, 29, 72); // Rose 600
  doc.text(formatPdfINR(summary.expense), 78, 58);

  // Net Monthly Surplus / Savings
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text('NET MONTHLY SURPLUS', 134, 50);
  doc.setFontSize(12);
  if (summary.surplus >= 0) {
    doc.setTextColor(13, 148, 136); // Teal 600
    doc.text(formatPdfINR(summary.surplus), 134, 58);
  } else {
    doc.setTextColor(225, 29, 72); // Rose 600
    doc.text(formatPdfINR(summary.surplus), 134, 58);
  }

  // Summary footer line inside card
  const savingsRate = summary.income > 0 ? ((summary.surplus / summary.income) * 100).toFixed(1) : '0.0';
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(`Total Records: ${transactions.length} | Savings Rate: ${savingsRate}%`, 22, 64);

  // Table Data Preparation
  const tableRows = transactions.map((tx) => [
    formatDate(tx.date),
    tx.type === 'income' ? 'Income (+)' : 'Expense (-)',
    tx.title || '-',
    tx.category || 'General',
    tx.paymentMethod || 'UPI',
    `${tx.type === 'income' ? '+' : '-'} ${formatPdfINR(tx.amount)}`,
  ]);

  autoTable(doc, {
    startY: 74,
    head: [['Date', 'Type', 'Title', 'Category', 'Method', 'Amount']],
    body: tableRows.length > 0 ? tableRows : [['-', '-', 'No transactions recorded for this period', '-', '-', '-']],
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59], // Slate 800
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 26, fontSize: 8 },
      1: { cellWidth: 24, fontSize: 8, fontStyle: 'bold' },
      2: { cellWidth: 46, fontSize: 8 },
      3: { cellWidth: 38, fontSize: 8 },
      4: { cellWidth: 22, fontSize: 8 },
      5: { cellWidth: 26, fontSize: 8, fontStyle: 'bold', halign: 'right' },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    styles: {
      overflow: 'linebreak',
      cellPadding: 2.8,
      textColor: [30, 41, 59],
    },
    didParseCell: (data) => {
      if (data.section === 'body') {
        const rawType = data.row.raw[1];
        if (data.column.index === 1 || data.column.index === 5) {
          if (typeof rawType === 'string' && rawType.includes('Income')) {
            data.cell.styles.textColor = [16, 185, 129];
          } else if (typeof rawType === 'string' && rawType.includes('Expense')) {
            data.cell.styles.textColor = [225, 29, 72];
          }
        }
      }
    },
    didDrawPage: (data) => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      const currentPage = (data as any).pageNumber;
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.text(
        'FinTracker - Personal Financial Planning & Cashflow Ledger | Confidential',
        14,
        288
      );
      doc.text(`Page ${currentPage} of ${pageCount}`, 196, 288, { align: 'right' });
    },
  });

  const filename = `FinTracker_Statement_${monthName}_${year}.pdf`.toLowerCase().replace(/\s+/g, '_');
  doc.save(filename);
}

/**
 * Export Custom Filtered Financial Transactions Report for Analytics Tab
 */
export function exportAnalyticsPDF(
  filteredTransactions: Transaction[],
  filters: {
    searchQuery?: string;
    type?: string;
    category?: string;
    paymentMethod?: string;
    startDate?: string;
    endDate?: string;
    sortBy?: string;
  },
  summary: {
    income: number;
    expense: number;
    net: number;
  },
  userTitle = 'FinTracker User'
) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const generatedDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  // Top Modern Header Bar
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, 210, 36, 'F');

  // Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('FinTracker', 14, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text('Filtered Financial Ledger & Historical Analytics Report', 14, 23);

  // Right-aligned report period & date
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Custom Filtered Report', 196, 16, { align: 'right' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(148, 163, 184);
  doc.text(`Generated on: ${generatedDate}`, 196, 23, { align: 'right' });

  // Filter Criteria Summary Bar
  doc.setFillColor(241, 245, 249); // Slate 100
  doc.setDrawColor(203, 213, 225); // Slate 300
  doc.roundedRect(14, 40, 182, 14, 1.5, 1.5, 'FD');

  const filterStrings = [
    `Type: ${filters.type ? filters.type.toUpperCase() : 'ALL'}`,
    `Category: ${filters.category && filters.category !== 'all' ? filters.category : 'ALL'}`,
    `Method: ${filters.paymentMethod && filters.paymentMethod !== 'all' ? filters.paymentMethod : 'ALL'}`,
    filters.startDate || filters.endDate
      ? `Date Range: ${filters.startDate || 'Start'} to ${filters.endDate || 'Present'}`
      : 'Date Range: All Time',
    filters.searchQuery ? `Search: "${filters.searchQuery}"` : '',
  ].filter(Boolean);

  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(71, 85, 105);
  doc.text('APPLIED FILTERS:', 18, 46);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text(filterStrings.join('  |  '), 18, 51);

  // Financial Metrics Summary Box
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.roundedRect(14, 57, 182, 22, 2, 2, 'FD');

  // Filtered Income
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('FILTERED INCOME', 22, 64);
  doc.setFontSize(11);
  doc.setTextColor(16, 185, 129);
  doc.text(formatPdfINR(summary.income), 22, 72);

  // Filtered Expense
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('FILTERED EXPENSES', 78, 64);
  doc.setFontSize(11);
  doc.setTextColor(225, 29, 72);
  doc.text(formatPdfINR(summary.expense), 78, 72);

  // Filtered Net Balance
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('NET FILTERED BALANCE', 134, 64);
  doc.setFontSize(11);
  doc.setTextColor(summary.net >= 0 ? 13 : 225, summary.net >= 0 ? 148 : 29, summary.net >= 0 ? 136 : 72);
  doc.text(formatPdfINR(summary.net), 134, 72);

  // Filtered Count on Far Right
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text('MATCHING ENTRIES', 172, 64);
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text(`${filteredTransactions.length}`, 172, 72);

  // Transactions Table
  const tableRows = filteredTransactions.map((tx) => [
    formatDate(tx.date),
    tx.type === 'income' ? 'Income (+)' : 'Expense (-)',
    tx.title || '-',
    tx.category || 'General',
    tx.paymentMethod || 'UPI',
    `${tx.type === 'income' ? '+' : '-'} ${formatPdfINR(tx.amount)}`,
  ]);

  autoTable(doc, {
    startY: 84,
    head: [['Date', 'Type', 'Title', 'Category', 'Method', 'Amount']],
    body: tableRows.length > 0 ? tableRows : [['-', '-', 'No transactions matched the selected filters', '-', '-', '-']],
    theme: 'striped',
    headStyles: {
      fillColor: [30, 41, 59], // Slate 800
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8,
      halign: 'left',
    },
    columnStyles: {
      0: { cellWidth: 26, fontSize: 8 },
      1: { cellWidth: 24, fontSize: 8, fontStyle: 'bold' },
      2: { cellWidth: 46, fontSize: 8 },
      3: { cellWidth: 38, fontSize: 8 },
      4: { cellWidth: 22, fontSize: 8 },
      5: { cellWidth: 26, fontSize: 8, fontStyle: 'bold', halign: 'right' },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    styles: {
      overflow: 'linebreak',
      cellPadding: 2.8,
      textColor: [30, 41, 59],
    },
    didParseCell: (data) => {
      if (data.section === 'body') {
        const rawType = data.row.raw[1];
        if (data.column.index === 1 || data.column.index === 5) {
          if (typeof rawType === 'string' && rawType.includes('Income')) {
            data.cell.styles.textColor = [16, 185, 129];
          } else if (typeof rawType === 'string' && rawType.includes('Expense')) {
            data.cell.styles.textColor = [225, 29, 72];
          }
        }
      }
    },
    didDrawPage: (data) => {
      const pageCount = (doc as any).internal.getNumberOfPages();
      const currentPage = (data as any).pageNumber;
      doc.setFontSize(7.5);
      doc.setTextColor(148, 163, 184);
      doc.setFont('helvetica', 'normal');
      doc.text(
        'FinTracker - Filtered Historical Financial Report | Confidential',
        14,
        288
      );
      doc.text(`Page ${currentPage} of ${pageCount}`, 196, 288, { align: 'right' });
    },
  });

  const nowTimestamp = new Date().toISOString().split('T')[0];
  const filename = `FinTracker_Filtered_Report_${nowTimestamp}.pdf`;
  doc.save(filename);
}

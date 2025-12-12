import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

// Color palette
const COLORS = {
  primary: [79, 70, 229], // Indigo
  secondary: [99, 102, 241],
  success: [34, 197, 94],
  danger: [239, 68, 68],
  warning: [234, 179, 8],
  dark: [31, 41, 55],
  light: [243, 244, 246],
  white: [255, 255, 255],
  text: [55, 65, 81],
  gray: [107, 114, 128],
};

/**
 * Load and convert logo to base64
 */
const getLogoBase64 = async () => {
  try {
    const response = await fetch('/images/logos/sedia-logo-square.png');
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error loading logo:', error);
    return null;
  }
};

/**
 * Generate PDF header with logo and title
 */
const generatePDFHeader = async (doc, title, isDarkMode = false) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Load logo
  const logoBase64 = await getLogoBase64();
  
  if (logoBase64) {
    // Add logo on the left
    doc.addImage(logoBase64, 'PNG', 14, 10, 20, 20);
  }
  
  // Title
  doc.setTextColor(...COLORS.primary);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(title, logoBase64 ? 40 : 14, 20);
  
  // Subtitle/System name
  doc.setFontSize(9);
  doc.setTextColor(...COLORS.gray);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistem Layanan Aspirasi dan Pengaduan Online Rakyat', logoBase64 ? 40 : 14, 26);
  
  // Separator line
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(0.5);
  doc.line(14, 35, pageWidth - 14, 35);
  
  return 40; // Return Y position after header
};

/**
 * Generate filter info and metadata section
 */
const generateMetadataSection = (doc, metadata, startY = 50) => {
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Metadata box with border
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, startY, pageWidth - 28, 28, 4, 4, 'F');
  
  doc.setDrawColor(...COLORS.primary);
  doc.setLineWidth(0.3);
  doc.roundedRect(14, startY, pageWidth - 28, 28, 4, 4, 'S');
  
  doc.setTextColor(...COLORS.text);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  
  let yPos = startY + 10;
  const leftX = 20;
  const centerX = pageWidth / 3 + 10;
  const rightX = (pageWidth / 3) * 2 + 10;
  
  // Left column - Export date
  if (metadata.exportDate) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.gray);
    doc.text('Tanggal Export', leftX, yPos);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.text);
    doc.text(new Date(metadata.exportDate).toLocaleString('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short'
    }), leftX, yPos + 6);
  }
  
  // Center column - Filter
  if (metadata.filter) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.gray);
    doc.text('Filter Periode', centerX, yPos);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.text);
    const filterText = `${metadata.filter.year || 'Semua Tahun'} - ${metadata.filter.monthName || 'Semua Bulan'}`;
    doc.text(filterText, centerX, yPos + 6);
  }
  
  // Right column - Total data
  if (metadata.totalData !== undefined) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...COLORS.gray);
    doc.text('Total Data', rightX, yPos);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...COLORS.text);
    doc.text(String(metadata.totalData) + ' Records', rightX, yPos + 6);
  }
  
  return startY + 35;
};

/**
 * Generate summary statistics as table
 */
const generateSummarySection = (doc, summaryData, startY, isDarkMode = false) => {
  if (!summaryData || summaryData.length === 0) return startY;
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.text);
  doc.text('RINGKASAN STATISTIK', 14, startY);
  
  startY += 5;
  
  // Create table data
  const tableRows = summaryData.map(item => {
    const row = [item.label, item.value];
    if (item.subtitle) {
      row.push(item.subtitle);
    }
    return row;
  });
  
  const hasSubtitle = summaryData.some(item => item.subtitle);
  const headers = hasSubtitle ? ['Kategori', 'Nilai', 'Keterangan'] : ['Kategori', 'Nilai'];
  
  const tableOptions = {
    startY,
    head: [headers],
    body: tableRows,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      textColor: COLORS.white,
      fontSize: 10,
      fontStyle: 'bold',
      halign: 'center',
      cellPadding: 5,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: COLORS.text,
      cellPadding: 4,
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { halign: 'center', cellWidth: 50 },
      2: { halign: 'center', cellWidth: 50 },
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
    styles: {
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
  };
  
  autoTable(doc, tableOptions);
  
  return doc.lastAutoTable.finalY + 10;
};

/**
 * Generate chart data as table
 */
const generateChartAsTable = (doc, title, chartData, startY) => {
  if (!chartData || chartData.length === 0) return startY;
  
  const total = chartData.reduce((sum, item) => sum + item.value, 0);
  if (total === 0) return startY;
  
  const pageWidth = doc.internal.pageSize.getWidth();
  
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.text);
  doc.text(title.toUpperCase(), 14, startY);
  
  startY += 5;
  
  // Create table data
  const tableRows = chartData.map(item => {
    const percentage = ((item.value / total) * 100).toFixed(1);
    return [item.name, item.value, `${percentage}%`];
  });
  
  // Add total row
  tableRows.push(['TOTAL', total, '100%']);
  
  const tableOptions = {
    startY,
    head: [['Kategori', 'Jumlah', 'Persentase']],
    body: tableRows,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      textColor: COLORS.white,
      fontSize: 10,
      fontStyle: 'bold',
      halign: 'center',
      cellPadding: 5,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: COLORS.text,
      cellPadding: 4,
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { halign: 'center', cellWidth: 40 },
      2: { halign: 'center', cellWidth: 40 },
    },
    footStyles: {
      fillColor: [240, 240, 240],
      textColor: COLORS.text,
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
    styles: {
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
  };
  
  autoTable(doc, tableOptions);
  
  return doc.lastAutoTable.finalY + 10;
};

/**
 * Generate table section with modern styling
 */
const generateTableSection = (doc, title, columns, rows, startY, options = {}) => {
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...COLORS.text);
  doc.text(title.toUpperCase(), 14, startY);
  
  startY += 5;
  
  const tableOptions = {
    startY,
    head: [columns],
    body: rows,
    theme: 'striped',
    headStyles: {
      fillColor: COLORS.primary,
      textColor: COLORS.white,
      fontSize: 10,
      fontStyle: 'bold',
      halign: 'center',
      cellPadding: 5,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: COLORS.text,
      cellPadding: 4,
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14 },
    styles: {
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    ...options,
  };
  
  autoTable(doc, tableOptions);
  
  return doc.lastAutoTable.finalY + 10;
};

/**
 * Generate footer with page numbers
 */
const generatePDFFooter = (doc, isDarkMode = false) => {
  const pageCount = doc.internal.getNumberOfPages();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    
    // Footer line
    doc.setDrawColor(...COLORS.primary);
    doc.setLineWidth(0.5);
    doc.line(14, pageHeight - 20, pageWidth - 14, pageHeight - 20);
    
    // Page number
    doc.setTextColor(...COLORS.text);
    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.text(
      `Halaman ${i} dari ${pageCount}`,
      pageWidth / 2,
      pageHeight - 12,
      { align: 'center' }
    );
    
    // Generated by text
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text('Generated by SEDIA Dashboard', pageWidth - 14, pageHeight - 12, { align: 'right' });
  }
};

/**
 * Main export function for dashboard
 */
export const exportDashboardToPDF = async ({
  title,
  metadata,
  summaryData = [],
  chartData = null,
  tables = [],
  filename,
  isDarkMode = false,
}) => {
  const doc = new jsPDF();
  
  // Generate header (async for logo loading)
  let currentY = await generatePDFHeader(doc, title, isDarkMode);
  
  // Generate metadata
  currentY = generateMetadataSection(doc, metadata, currentY + 5);
  
  // Generate summary cards if available
  if (summaryData.length > 0) {
    currentY = generateSummarySection(doc, summaryData, currentY + 5, isDarkMode);
  }
  
  // Generate chart as table if available
  if (chartData && chartData.data && chartData.data.length > 0) {
    const pageHeight = doc.internal.pageSize.getHeight();
    if (currentY > pageHeight - 80) {
      doc.addPage();
      currentY = 20;
    }
    currentY = generateChartAsTable(doc, chartData.title, chartData.data, currentY);
  }
  
  // Generate tables
  for (const table of tables) {
    // Check if we need a new page
    const pageHeight = doc.internal.pageSize.getHeight();
    if (currentY > pageHeight - 60) {
      doc.addPage();
      currentY = 20;
    }
    
    currentY = generateTableSection(
      doc,
      table.title,
      table.columns,
      table.rows,
      currentY,
      table.options
    );
  }
  
  // Generate footer
  generatePDFFooter(doc, isDarkMode);
  
  // Save the PDF
  doc.save(filename);
};

/**
 * Export Admin Kota Dashboard to PDF
 */
export const exportAdminKotaToPDF = async (dashboardData, selectedYear, selectedMonth, isDarkMode) => {
  const ticketCounts = dashboardData?.ticketCounts || {};
  const slaPerformance = dashboardData?.slaPerformance || {};
  const ticketDistribution = dashboardData?.ticketDistributionByOpd || [];
  
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: selectedYear || "Semua",
      monthName: selectedMonth ? getMonthName(parseInt(selectedMonth)) : "Semua Bulan",
    },
    totalData: ticketCounts.allTicket || 0,
  };
  
  const summaryData = [
    {
      label: 'Total Tiket',
      value: ticketCounts.allTicket || 0,
      color: COLORS.primary,
    },
    {
      label: 'Eskalasi',
      value: ticketCounts.escalation || 0,
      color: COLORS.warning,
    },
    {
      label: 'SLA Tercapai',
      value: slaPerformance.met || 0,
      color: COLORS.success,
    },
    {
      label: 'SLA Tidak Tercapai',
      value: slaPerformance.not_met || 0,
      color: COLORS.danger,
    },
    {
      label: 'Dalam Proses',
      value: slaPerformance.onprogress || 0,
      color: COLORS.secondary,
    },
  ];
  
  const tables = [];
  
  // Table for ticket distribution by OPD
  if (ticketDistribution.length > 0) {
    tables.push({
      title: 'Distribusi Tiket Per OPD',
      columns: ['Nama OPD', 'Jumlah Tiket'],
      rows: ticketDistribution.map(opd => [
        opd.opd_name === "Belum Terdaftar" ? "Masyarakat" : opd.opd_name,
        opd.total_tiket || 0
      ]),
    });
  }
  
  // Chart data for SLA Performance
  const chartData = {
    title: 'Performa SLA',
    data: [
      { name: 'SLA Tercapai', value: slaPerformance.met || 0, color: COLORS.success },
      { name: 'SLA Tidak Tercapai', value: slaPerformance.not_met || 0, color: COLORS.danger },
      { name: 'Dalam Proses', value: slaPerformance.onprogress || 0, color: COLORS.warning },
    ].filter(item => item.value > 0)
  };
  
  const filename = `Dashboard_AdminKota_${selectedYear || 'All'}_${selectedMonth || 'All'}_${new Date().getTime()}.pdf`;
  
  await exportDashboardToPDF({
    title: 'Dashboard Admin Kota',
    metadata,
    summaryData,
    chartData: chartData.data.length > 0 ? chartData : null,
    tables,
    filename,
    isDarkMode,
  });
};

/**
 * Export SLA Dashboard to PDF
 */
export const exportSLAToPDF = async (dashboardData, year, month, isDarkMode) => {
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  const safeNumber = (value) => {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
  };
  const formatDuration = (seconds) => {
    const value = safeNumber(seconds);
    if (!value) return "0 Menit";
    const hours = Math.floor(value / 3600);
    const minutes = Math.floor((value % 3600) / 60);
    const parts = [];
    if (hours > 0) parts.push(`${hours} Jam`);
    if (minutes > 0) parts.push(`${minutes} Menit`);
    if (parts.length === 0) parts.push(`${Math.floor(value)} Detik`);
    return parts.join(" ");
  };
  const formatAge = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    const units = [
      { label: "tahun", value: 31536000 },
      { label: "bulan", value: 2592000 },
      { label: "hari", value: 86400 },
      { label: "jam", value: 3600 },
      { label: "menit", value: 60 },
    ];
    for (const unit of units) {
      const interval = Math.floor(seconds / unit.value);
      if (interval >= 1) return `${interval} ${unit.label}`;
    }
    return `${seconds} detik`;
  };
  
  const ticketCount = dashboardData?.ticketCount || {};
  const slaPerformance = dashboardData?.slaPerformance || {};
  const technicianWorkload = Array.isArray(dashboardData?.technicianWorkload) ? dashboardData.technicianWorkload : [];
  const sectionWorkload = Array.isArray(dashboardData?.sectionWorkload) ? dashboardData.sectionWorkload : [];
  const ticketStatistic = dashboardData?.ticketStatistic || {};
  const slaWarnings = Array.isArray(dashboardData?.slaWarning) ? dashboardData.slaWarning : [];
  const avgTime = dashboardData?.avgTime || {};
  const oldestTicketData = dashboardData?.activeOldestTickets || dashboardData?.oldestTickets || {};
  const oldestTicketsArray = Array.isArray(oldestTicketData)
    ? oldestTicketData
    : [
        ...(Array.isArray(oldestTicketData.incident) ? oldestTicketData.incident : []),
        ...(Array.isArray(oldestTicketData.request) ? oldestTicketData.request : []),
      ];
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: year || "Semua",
      monthName: month ? getMonthName(parseInt(month)) : "Semua Bulan",
    },
    totalData: ticketCount.totalTicket || 0,
  };
  
  const summaryData = [
    {
      label: 'SLA Tercapai',
      value: slaPerformance.met || 0,
      color: COLORS.success,
      subtitle: `${safeNumber(slaPerformance.metPercentage || slaPerformance.met_percent || 0)}%`,
    },
    {
      label: 'SLA Tidak Tercapai',
      value: slaPerformance.not_met || slaPerformance.notmet || 0,
      color: COLORS.danger,
      subtitle: `${safeNumber(slaPerformance.notMetPercentage || slaPerformance.notMet_percent || 0)}%`,
    },
    {
      label: 'SLA Dalam Proses',
      value: slaPerformance.onprogress || 0,
      color: COLORS.secondary,
      subtitle: `${safeNumber(slaPerformance.onProgressPercentage || 0)}%`,
    },
    {
      label: 'Waktu Respon (MTTA)',
      value: formatDuration(avgTime.mttaTimeToProcess),
      color: COLORS.primary,
      subtitle: 'Rata-rata waktu respon',
    },
    {
      label: 'Waktu Penyelesaian',
      value: formatDuration(avgTime.avgCompletionTime),
      color: COLORS.primary,
      subtitle: 'Rata-rata waktu selesai',
    },
  ];
  
  const tables = [];
  
  // Technician Workload table
  if (technicianWorkload.length > 0) {
    tables.push({
      title: 'Beban Kerja Teknisi',
      columns: ['Nama Teknisi', 'Jumlah Tiket'],
      rows: technicianWorkload.map(tech => [
        tech.technician_name,
        tech.workload_count
      ]),
    });
  }
  
  // Section Workload table
  if (sectionWorkload.length > 0) {
    tables.push({
      title: 'Beban Kerja Seksi',
      columns: ['Nama Seksi', 'Jumlah Tiket'],
      rows: sectionWorkload.map(section => [
        section.section_name,
        section.workload_count
      ]),
    });
  }
  
  if (Array.isArray(ticketStatistic.labels) && ticketStatistic.labels.length > 0) {
    const datasets = ticketStatistic.datasets || {};
    tables.push({
      title: 'Statistik Tiket Bulanan',
      columns: ['Bulan', 'Submitted', 'Process', 'Rejected', 'Review', 'Reopen', 'Change', 'Complete', 'Closed'],
      rows: ticketStatistic.labels.map((label, index) => [
        label,
        datasets.sumbitted?.[index] || 0,
        datasets.process?.[index] || 0,
        datasets.rejected?.[index] || 0,
        datasets.review?.[index] || 0,
        datasets.reopen?.[index] || 0,
        datasets.change?.[index] || 0,
        datasets.complete?.[index] || 0,
        datasets.closed?.[index] || 0,
      ]),
    });
  }
  
  if (slaWarnings.length > 0) {
    tables.push({
      title: 'Peringatan SLA',
      columns: ['Kode Tiket', 'Nama Tiket', 'Progres (%)', 'Sisa Waktu'],
      rows: slaWarnings.map(warning => [
        warning.ticket_code || '-',
        warning.ticket_name || '-',
        warning.progress_percentage !== undefined ? `${safeNumber(warning.progress_percentage).toFixed(0)}%` : '-',
        warning.time_remaining || '-',
      ]),
    });
  }
  
  if (oldestTicketsArray.length > 0) {
    tables.push({
      title: 'Tiket Aktif Terlama',
      columns: ['Kode Tiket', 'Nama', 'Departemen', 'Umur'],
      rows: oldestTicketsArray
        .slice()
        .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
        .map(ticket => [
          ticket.code || ticket.ticket_code || '-',
          ticket.name || ticket.ticket_name || '-',
          ticket.department || ticket.section_name || '-',
          formatAge(ticket.created_at),
        ]),
    });
  }
  
  // Chart data for SLA Performance
  const chartData = {
    title: 'Distribusi SLA',
    data: [
      { name: 'SLA Tercapai', value: slaPerformance.met || 0, color: COLORS.success },
      { name: 'SLA Tidak Tercapai', value: slaPerformance.not_met || slaPerformance.notmet || 0, color: COLORS.danger },
      { name: 'Dalam Proses', value: slaPerformance.onprogress || 0, color: COLORS.warning },
    ].filter(item => item.value > 0)
  };
  
  const filename = `Dashboard_SLA_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.pdf`;
  
  await exportDashboardToPDF({
    title: 'Dashboard SLA',
    metadata,
    summaryData,
    chartData: chartData.data.length > 0 ? chartData : null,
    tables,
    filename,
    isDarkMode,
  });
};

/**
 * Export Admin OPD Dashboard to PDF
 */
export const exportAdminOPDToPDF = async (dashboardData, selectedYear, selectedMonth, isDarkMode) => {
  const ticketCount = dashboardData?.ticketCount || {};
  const slaPercentage = dashboardData?.slaPercentage || {};
  const recentTickets = dashboardData?.recentTicket || [];
  
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: selectedYear || "Semua",
      monthName: selectedMonth ? getMonthName(parseInt(selectedMonth)) : "Semua Bulan",
    },
    totalData: ticketCount.totalTicket || 0,
  };
  
  const summaryData = [
    {
      label: 'Total Tiket',
      value: ticketCount.totalTicket || 0,
      color: COLORS.primary,
    },
    {
      label: 'Tiket Baru',
      value: ticketCount.newTicket || 0,
      color: COLORS.secondary,
    },
    {
      label: 'Tiket Diproses',
      value: ticketCount.onProgress || 0,
      color: COLORS.warning,
    },
    {
      label: 'Tiket Selesai',
      value: ticketCount.complete || 0,
      color: COLORS.success,
    },
  ];
  
  const tables = [];
  
  const totalSlaCount = (slaPercentage.met || 0) + (slaPercentage.not_met || 0) + (slaPercentage.onprogress || 0);
  const formatPercent = (value) => {
    if (!totalSlaCount) return '0%';
    return `${((value / totalSlaCount) * 100).toFixed(1)}%`;
  };
  
  if (Object.keys(slaPercentage).length > 0) {
    tables.push({
      title: 'Performa SLA',
      columns: ['Status', 'Jumlah', 'Persentase'],
      rows: [
        ['SLA Terpenuhi', slaPercentage.met ?? 0, formatPercent(slaPercentage.met || 0)],
        ['SLA Tidak Terpenuhi', slaPercentage.not_met ?? 0, formatPercent(slaPercentage.not_met || 0)],
        ['Dalam Proses', slaPercentage.onprogress ?? 0, formatPercent(slaPercentage.onprogress || 0)],
      ],
    });
  }
  
  if (recentTickets.length > 0) {
    tables.push({
      title: 'Tiket Terbaru',
      columns: ['Kode Tiket', 'Nama Tiket', 'Pelapor', 'Tipe', 'Status', 'Tanggal'],
      rows: recentTickets.slice(0, 10).map(ticket => [
        ticket.ticket_code || '-',
        ticket.ticket_name || '-',
        ticket.reporter_name || '-',
        ticket.reporter_type || '-',
        ticket.ticket_status || '-',
        ticket.created_at ? new Date(ticket.created_at).toLocaleString('id-ID') : '-',
      ]),
    });
  }
  
  const chartData = {
    title: 'Distribusi Status SLA',
    data: [
      { name: 'SLA Terpenuhi', value: slaPercentage.met || 0, color: COLORS.success },
      { name: 'SLA Tidak Terpenuhi', value: slaPercentage.not_met || 0, color: COLORS.danger },
      { name: 'Dalam Proses', value: slaPercentage.onprogress || 0, color: COLORS.warning },
    ].filter(item => item.value > 0)
  };
  
  const filename = `Dashboard_AdminOPD_${selectedYear || 'All'}_${selectedMonth || 'All'}_${new Date().getTime()}.pdf`;
  
  await exportDashboardToPDF({
    title: 'Dashboard Admin OPD',
    metadata,
    summaryData,
    chartData: chartData.data.length > 0 ? chartData : null,
    tables,
    filename,
    isDarkMode,
  });
};

/**
 * Export Teknisi Dashboard to PDF
 */
export const exportTeknisiToPDF = async (dashboardData, year, month, isDarkMode) => {
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  
  const ticketCounts = dashboardData?.ticketCounts || {};
  const recentTickets = dashboardData?.recentTickets || [];
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: year || "Semua",
      monthName: month ? getMonthName(parseInt(month)) : "Semua Bulan",
    },
    totalData: (ticketCounts.newTicket || 0) + (ticketCounts.onProgress || 0) + (ticketCounts.complete || 0),
  };
  
  const summaryData = [
    {
      label: 'Tiket Baru',
      value: ticketCounts.newTicket || 0,
      color: COLORS.secondary,
    },
    {
      label: 'Sedang Diproses',
      value: ticketCounts.onProgress || 0,
      color: COLORS.warning,
    },
    {
      label: 'Selesai',
      value: ticketCounts.complete || 0,
      color: COLORS.success,
    },
  ];
  
  const tables = [];
  
  if (recentTickets.length > 0) {
    tables.push({
      title: 'Tiket Terbaru',
      columns: ['Kode Tiket', 'Judul', 'Status', 'Prioritas'],
      rows: recentTickets.slice(0, 10).map(ticket => [
        ticket.code_ticket || '-',
        ticket.title || '-',
        ticket.status || '-',
        ticket.priority || '-'
      ]),
    });
  }
  
  // Chart data for ticket distribution
  const chartData = {
    title: 'Distribusi Tiket',
    data: [
      { name: 'Tiket Baru', value: ticketCounts.newTicket || 0, color: COLORS.secondary },
      { name: 'Sedang Diproses', value: ticketCounts.onProgress || 0, color: COLORS.warning },
      { name: 'Selesai', value: ticketCounts.complete || 0, color: COLORS.success },
    ].filter(item => item.value > 0)
  };
  
  const filename = `Dashboard_Teknisi_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.pdf`;
  
  await exportDashboardToPDF({
    title: 'Dashboard Teknisi',
    metadata,
    summaryData,
    chartData: chartData.data.length > 0 ? chartData : null,
    tables,
    filename,
    isDarkMode,
  });
};

/**
 * Export Seksi Dashboard to PDF
 */
export const exportSeksiToPDF = async (dashboardData, selectedYear, selectedMonth, isDarkMode) => {
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  
  const ticketCount = dashboardData?.ticketCount || {};
  const ticketCategory = dashboardData?.ticketCategory || {};
  const slaPerformance = dashboardData?.slaPerformance || {};
  const ticketStatistic = dashboardData?.ticketStatistic || {};
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: selectedYear || "Semua",
      monthName: selectedMonth ? getMonthName(parseInt(selectedMonth)) : "Semua Bulan",
    },
    totalData: ticketCount.totalTicket || 0,
  };
  
  const summaryData = [
    {
      label: 'Tiket Baru',
      value: ticketCount.newTicket || 0,
    },
    {
      label: 'Tiket Diproses',
      value: ticketCount.onProgress || 0,
    },
    {
      label: 'Tiket Selesai',
      value: ticketCount.complete || 0,
    },
    {
      label: 'Total Tiket',
      value: ticketCount.totalTicket || 0,
    },
  ];
  
  const tables = [];
  
  if (ticketCategory && Object.keys(ticketCategory).length > 0) {
    tables.push({
      title: 'Distribusi Kategori Tiket',
      columns: ['Kategori', 'Jumlah Tiket'],
      rows: Object.entries(ticketCategory).map(([key, value]) => [
        key,
        value?.total || 0
      ]),
    });
  }
  
  const slaRows = [
    ['SLA Tercapai', slaPerformance.met ?? 0],
    ['SLA Tidak Tercapai', slaPerformance.not_met ?? slaPerformance.notmet ?? 0],
    ['Dalam Proses', slaPerformance.onprogress ?? 0],
  ];
  
  if (Object.keys(slaPerformance).length > 0) {
    tables.push({
      title: 'Performa SLA',
      columns: ['Status', 'Jumlah'],
      rows: slaRows,
    });
  }
  
  if (Array.isArray(ticketStatistic?.labels) && ticketStatistic.labels.length > 0) {
    const datasets = ticketStatistic.datasets || {};
    tables.push({
      title: 'Statistik Tiket Bulanan',
      columns: ['Bulan', 'Insiden', 'Permintaan', 'Pembaruan', 'Kepegawaian'],
      rows: ticketStatistic.labels.map((label, index) => [
        label,
        datasets.incident?.[index] || 0,
        datasets.request?.[index] || 0,
        datasets.renewal?.[index] || 0,
        datasets.staffing?.[index] || 0,
      ]),
    });
  }
  
  const statusChartData = {
    title: 'Distribusi Status Tiket',
    data: [
      { name: 'Tiket Baru', value: ticketCount.newTicket || 0, color: COLORS.secondary },
      { name: 'Diproses', value: ticketCount.onProgress || 0, color: COLORS.warning },
      { name: 'Selesai', value: ticketCount.complete || 0, color: COLORS.success },
    ].filter(item => item.value > 0)
  };
  
  const filename = `Dashboard_Seksi_${selectedYear || 'All'}_${selectedMonth || 'All'}_${new Date().getTime()}.pdf`;
  
  await exportDashboardToPDF({
    title: 'Dashboard Seksi',
    metadata,
    summaryData,
    chartData: statusChartData.data.length > 0 ? statusChartData : null,
    tables,
    filename,
    isDarkMode,
  });
};

/**
 * Export Bidang Dashboard to PDF
 */
export const exportBidangToPDF = async (kbData, year, month, isDarkMode) => {
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  
  const safeNumber = (value) => {
    const numberValue = Number(value);
    return Number.isFinite(numberValue) ? numberValue : 0;
  };
  const formatValue = (value) => (value === undefined || value === null ? '-' : value);
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: year || "Semua",
      monthName: month ? getMonthName(parseInt(month)) : "Semua Bulan",
    },
    totalData: Array.isArray(kbData?.topArticleData) ? kbData.topArticleData.length : 0,
  };
  
  const topArticles = Array.isArray(kbData?.topArticleData) ? kbData.topArticleData : [];
  const articleEffectiveness = Array.isArray(kbData?.articleEffectiveness)
    ? kbData.articleEffectiveness[0]
    : kbData?.articleEffectiveness;
  const avgFeedbackRating = kbData?.avgFeedbackRating || {};
  
  const effectivenessRate = articleEffectiveness
    ? safeNumber(articleEffectiveness.effectiveness_rate)
    : 0;
  const instantClosed = articleEffectiveness
    ? safeNumber(articleEffectiveness.instant_closed)
    : 0;
  const totalClosed = articleEffectiveness
    ? safeNumber(articleEffectiveness.total_closed)
    : 0;
  
  const formatRating = (value) => {
    if (value === undefined || value === null) return null;
    return `${safeNumber(value).toFixed(1)}/5`;
  };
  
  const summaryData = [
    {
      label: 'Efektivitas Artikel',
      value: articleEffectiveness && articleEffectiveness.effectiveness_rate !== undefined
        ? `${effectivenessRate.toFixed(1)}%`
        : '-',
      subtitle: totalClosed > 0
        ? `${instantClosed} dari ${totalClosed} tiket instant closed`
        : 'Data tidak tersedia',
    },
    {
      label: 'Kejelasan Solusi',
      value: formatRating(avgFeedbackRating.solution_clarity) || '-',
      subtitle: 'Rating kejelasan solusi dari pengguna',
    },
    {
      label: 'Kepuasan Keseluruhan',
      value: formatRating(avgFeedbackRating.overall) || '-',
      subtitle: 'Rating kepuasan keseluruhan pengguna',
    },
  ];
  
  const tables = [];
  
  if (topArticles.length > 0) {
    tables.push({
      title: 'Artikel Populer',
      columns: ['Peringkat', 'Judul Artikel', 'Jumlah Views'],
      rows: topArticles.slice(0, 15).map((article, index) => [
        index + 1,
        article.article_name || article.title || '-',
        article.view_count ?? article.views ?? 0,
      ]),
    });
  }
  
  const effectivenessRows = [];
  if (articleEffectiveness) {
    effectivenessRows.push(
      ['Instant Closed', formatValue(instantClosed), totalClosed ? `dari ${totalClosed} tiket` : '-'],
      ['Total Closed', formatValue(totalClosed), '-'],
      ['Effectiveness Rate', articleEffectiveness.effectiveness_rate !== undefined ? `${effectivenessRate.toFixed(1)}%` : '-', '-'],
    );
  }
  
  if (effectivenessRows.length > 0) {
    tables.push({
      title: 'Detail Efektivitas Knowledge Base',
      columns: ['Metrik', 'Nilai', 'Keterangan'],
      rows: effectivenessRows,
    });
  }
  
  const ratingLabelMap = {
    solution_clarity: 'Kejelasan Solusi',
    solution_usefulness: 'Manfaat Solusi',
    responsiveness: 'Respon Petugas',
    professionalism: 'Profesionalitas Petugas',
    overall: 'Kepuasan Keseluruhan',
  };
  
  const ratingRows = Object.entries(ratingLabelMap)
    .map(([key, label]) => {
      if (avgFeedbackRating[key] === undefined || avgFeedbackRating[key] === null) return null;
      return [label, formatRating(avgFeedbackRating[key]) || '-'];
    })
    .filter(Boolean);
  
  if (ratingRows.length > 0) {
    tables.push({
      title: 'Detail Rating Feedback Pengguna',
      columns: ['Kategori', 'Rating (1-5)'],
      rows: ratingRows,
    });
  }
  
  const filename = `Dashboard_Bidang_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.pdf`;
  
  await exportDashboardToPDF({
    title: 'Dashboard Knowledge Base',
    metadata,
    summaryData,
    chartData: null,
    tables,
    filename,
    isDarkMode,
  });
};

/**
 * Export Kualitas Layanan Dashboard to PDF
 */
export const exportKualitasLayananToPDF = async (dashboardData, year, month, isDarkMode) => {
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni",
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };

  const articleEffectiveness = Array.isArray(dashboardData?.articleEffectiveness)
    ? dashboardData.articleEffectiveness[0]
    : dashboardData?.articleEffectiveness || {};
  const topArticles = Array.isArray(dashboardData?.topArticleData) ? dashboardData.topArticleData : [];
  const avgRating = dashboardData?.avgFeedbackRating || {};

  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: year || "Semua",
      monthName: month ? getMonthName(parseInt(month)) : "Semua Bulan",
    },
    totalData: topArticles.length,
  };

  const summaryData = [
    {
      label: 'Total Tiket Ditutup',
      value: articleEffectiveness.total_closed || 0,
      color: COLORS.success,
    },
    {
      label: 'Ditutup Instan (via KB)',
      value: articleEffectiveness.instant_closed || 0,
      color: COLORS.warning,
    },
    {
      label: 'Tingkat Efektivitas KB',
      value: articleEffectiveness.effectiveness_rate !== undefined
        ? `${Number(articleEffectiveness.effectiveness_rate).toFixed(1)}%`
        : '-',
      color: COLORS.primary,
    },
    {
      label: 'Rating Keseluruhan',
      value: avgRating.overall !== undefined ? `${Number(avgRating.overall).toFixed(1)}/5` : '-',
      color: COLORS.secondary,
    },
  ];

  const tables = [];

  if (topArticles.length > 0) {
    tables.push({
      title: 'Artikel Terpopuler',
      columns: ['Peringkat', 'Nama Artikel', 'Jumlah Dilihat'],
      rows: topArticles.slice(0, 15).map((article, index) => [
        index + 1,
        article.article_name || article.title || '-',
        article.view_count ?? article.views ?? 0,
      ]),
    });
  }

  const ratingLabels = {
    service_satisfaction: 'Kepuasan Layanan',
    response_speed: 'Kecepatan Respon',
    solution_clarity: 'Kejelasan Solusi',
    hospitality: 'Keramahan',
    ease_of_process: 'Kemudahan Proses',
    overall: 'Rating Keseluruhan',
  };

  const ratingRows = Object.entries(ratingLabels)
    .map(([key, label]) => {
      if (avgRating[key] === undefined || avgRating[key] === null) return null;
      return [label, `${Number(avgRating[key]).toFixed(1)}`];
    })
    .filter(Boolean);

  if (ratingRows.length > 0) {
    tables.push({
      title: 'Rata-rata Rating Feedback',
      columns: ['Kategori', 'Rating (1-5)'],
      rows: ratingRows,
    });
  }

  const filename = `Dashboard_KualitasLayanan_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.pdf`;

  await exportDashboardToPDF({
    title: 'Dashboard Kualitas Layanan',
    metadata,
    summaryData,
    chartData: null,
    tables,
    filename,
    isDarkMode,
  });
};

/**
 * Export Approval Escalation Dashboard to PDF
 */
export const exportApprovalEscalationToPDF = async (dashboardData, selectedYear, selectedMonth, isDarkMode) => {
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  
  const ticketCounts = dashboardData?.ticketCounts || {};
  const ticketStatistic = dashboardData?.ticketStatistic || {};
  const slaWarnings = Array.isArray(dashboardData?.slaWarnings) ? dashboardData.slaWarnings : [];
  const activeOldestTickets = dashboardData?.activeOldestTickets || {};
  
  const totalTickets =
    ticketCounts.total ||
    (ticketCounts.newTicket || 0) +
      (ticketCounts.approvedTicket || ticketCounts.approved || 0) +
      (ticketCounts.reject || ticketCounts.rejected || 0);
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: selectedYear || "Semua",
      monthName: selectedMonth ? getMonthName(parseInt(selectedMonth)) : "Semua Bulan",
    },
    totalData: totalTickets,
  };
  
  const summaryData = [
    {
      label: 'Tiket Baru',
      value: ticketCounts.newTicket || 0,
      color: COLORS.secondary,
    },
    {
      label: 'Tiket Disetujui',
      value: ticketCounts.approvedTicket || ticketCounts.approved || 0,
      color: COLORS.success,
    },
    {
      label: 'Tiket Ditolak',
      value: ticketCounts.reject || ticketCounts.rejected || 0,
      color: COLORS.danger,
    },
  ];
  
  const tables = [];
  
  if (Array.isArray(ticketStatistic.labels) && ticketStatistic.labels.length > 0) {
    const datasets = ticketStatistic.datasets || {};
    tables.push({
      title: 'Statistik Tiket Bulanan',
      columns: ['Bulan', 'Diajukan', 'Proses', 'Ditolak', 'Review', 'Reopen', 'Diubah', 'Ditutup', 'Selesai'],
      rows: ticketStatistic.labels.map((label, index) => [
        label,
        datasets.sumbitted?.[index] || 0,
        datasets.process?.[index] || 0,
        datasets.rejected?.[index] || 0,
        datasets.review?.[index] || 0,
        datasets.reopen?.[index] || 0,
        datasets.change?.[index] || 0,
        datasets.closed?.[index] || 0,
        datasets.complete?.[index] || 0,
      ]),
    });
  }
  
  if (slaWarnings.length > 0) {
    tables.push({
      title: 'Peringatan SLA',
      columns: ['Kode Tiket', 'Nama Tiket', 'Progress', 'Sisa Waktu'],
      rows: slaWarnings.map(warning => [
        warning.ticket_code || warning.code_ticket || '-',
        warning.ticket_name || '-',
        warning.sla_progress !== undefined
          ? `${Number(warning.sla_progress).toFixed(0)}%`
          : warning.progress_percentage !== undefined
          ? `${Number(warning.progress_percentage).toFixed(0)}%`
          : '-',
        warning.time_remaining || warning.remaining_time || '-',
      ]),
    });
  }
  
  if (Array.isArray(activeOldestTickets.incident) && activeOldestTickets.incident.length > 0) {
    tables.push({
      title: 'Tiket Incident Tertua (Aktif)',
      columns: ['Kode Tiket', 'Nama Tiket', 'Status', 'Waktu Dibuat'],
      rows: activeOldestTickets.incident.map(ticket => [
        ticket.code || ticket.ticket_code || '-',
        ticket.name || ticket.ticket_name || '-',
        ticket.status_ticket || ticket.status || '-',
        ticket.created_at ? new Date(ticket.created_at).toLocaleString('id-ID') : '-',
      ]),
    });
  }
  
  if (Array.isArray(activeOldestTickets.request) && activeOldestTickets.request.length > 0) {
    tables.push({
      title: 'Tiket Request Tertua (Aktif)',
      columns: ['Kode Tiket', 'Nama Tiket', 'Status', 'Waktu Dibuat'],
      rows: activeOldestTickets.request.map(ticket => [
        ticket.code || ticket.ticket_code || '-',
        ticket.name || ticket.ticket_name || '-',
        ticket.status_ticket || ticket.status || '-',
        ticket.created_at ? new Date(ticket.created_at).toLocaleString('id-ID') : '-',
      ]),
    });
  }
  
  const chartData = {
    title: 'Distribusi Status Tiket',
    data: [
      { name: 'Tiket Baru', value: ticketCounts.newTicket || 0, color: COLORS.secondary },
      { name: 'Disetujui', value: ticketCounts.approvedTicket || ticketCounts.approved || 0, color: COLORS.success },
      { name: 'Ditolak', value: ticketCounts.reject || ticketCounts.rejected || 0, color: COLORS.danger },
    ].filter(item => item.value > 0)
  };
  
  const filename = `Dashboard_ApprovalEscalation_${selectedYear || 'All'}_${selectedMonth || 'All'}_${new Date().getTime()}.pdf`;
  
  await exportDashboardToPDF({
    title: 'Dashboard Approval Eskalasi',
    metadata,
    summaryData,
    chartData: chartData.data.length > 0 ? chartData : null,
    tables,
    filename,
    isDarkMode,
  });
};

// Export generic dashboard PDF
export const exportGenericDashboardToPDF = ({
  dashboardName,
  dashboardData,
  year,
  month,
  summaryConfig,
  tablesConfig,
  isDarkMode
}) => {
  const getMonthName = (monthNum) => {
    const months = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", 
                    "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    return months[monthNum - 1] || "";
  };
  
  const metadata = {
    exportDate: new Date().toISOString(),
    filter: {
      year: year || "Semua",
      monthName: month ? getMonthName(parseInt(month)) : "Semua Bulan",
    },
  };
  
  const summaryData = summaryConfig.map(config => ({
    label: config.label,
    value: config.getValue(dashboardData),
    color: config.color || COLORS.primary,
    subtitle: config.getSubtitle ? config.getSubtitle(dashboardData) : undefined,
  }));
  
  const tables = tablesConfig
    .filter(config => config.shouldRender(dashboardData))
    .map(config => ({
      title: config.title,
      columns: config.columns,
      rows: config.getRows(dashboardData),
      options: config.options,
    }));
  
  const filename = `Dashboard_${dashboardName}_${year || 'All'}_${month || 'All'}_${new Date().getTime()}.pdf`;
  
  exportDashboardToPDF({
    title: `Dashboard ${dashboardName}`,
    metadata,
    summaryData,
    tables,
    filename,
    isDarkMode,
  });
};

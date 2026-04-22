import jsPDF from 'jspdf';
import type { MeetingOutput } from '../types';

const COLORS = {
  headerBg: [44, 62, 80], // Dark Blue/Gray
  tableHeaderBg: [235, 240, 245],
  border: [210, 215, 225],
  text: [30, 35, 40],
  white: [255, 255, 255],
  accent: [52, 152, 219],
};

export async function generateSoWPDF(output: MeetingOutput, meetingId: string): Promise<void> {
  const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - (margin * 2);
  let y = margin;

  const { scope_of_work: sow, meeting_metadata: meta, summary } = output;

  // --- HELPER FUNCTIONS ---
  
  const checkNewPage = (neededHeight: number) => {
    if (y + neededHeight > pageHeight - 15) {
      doc.addPage();
      y = margin;
      return true;
    }
    return false;
  };

  const drawSectionHeader = (title: string) => {
    checkNewPage(20);
    doc.setFillColor(COLORS.headerBg[0], COLORS.headerBg[1], COLORS.headerBg[2]);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text(title.toUpperCase(), margin + 3, y + 5.5);
    y += 12;
  };

  const drawInfoRow = (label: string, value: string | undefined | null) => {
    if (!value || value === 'NA' || value === '') return; // Skip empty metadata rows
    
    doc.setDrawColor(COLORS.border[0], COLORS.border[1], COLORS.border[2]);
    doc.setLineWidth(0.1);
    doc.line(margin, y, margin + contentWidth, y);
    
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(COLORS.headerBg[0], COLORS.headerBg[1], COLORS.headerBg[2]);
    doc.text(label, margin + 2, y + 5);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
    const lines = doc.splitTextToSize(value, contentWidth - 55);
    doc.text(lines, margin + 50, y + 5);
    
    y += (lines.length * 5) + 2;
  };

  const drawTable = (headers: string[], data: any[][], colWidths: number[], showTotal = false) => {
    const tableData = (!data || data.length === 0) ? [headers.map(() => '-')] : data;
    
    checkNewPage(20);
    
    // Header
    doc.setFillColor(COLORS.tableHeaderBg[0], COLORS.tableHeaderBg[1], COLORS.tableHeaderBg[2]);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(COLORS.headerBg[0], COLORS.headerBg[1], COLORS.headerBg[2]);
    
    let currentX = margin;
    headers.forEach((h, i) => {
      doc.text(h, currentX + 2, y + 5.5);
      currentX += colWidths[i];
    });
    y += 8;

    // Rows
    doc.setFont('helvetica', 'normal');

    tableData.forEach((row) => {
      let maxRowHeight = 7;
      const rowLines = row.map((cell, i) => {
        const text = !cell || cell === 'NA' ? 'Not specified' : String(cell);
        const lines = doc.splitTextToSize(text, colWidths[i] - 4);
        maxRowHeight = Math.max(maxRowHeight, lines.length * 5 + 2);
        return lines;
      });

      checkNewPage(maxRowHeight);

      rowLines.forEach((lines, i) => {
        let xOffset = margin;
        for(let j=0; j<i; j++) xOffset += colWidths[j];
        doc.text(lines, xOffset + 2, y + 5);
      });

      doc.setDrawColor(COLORS.border[0], COLORS.border[1], COLORS.border[2]);
      doc.line(margin, y + maxRowHeight, margin + contentWidth, y + maxRowHeight);
      y += maxRowHeight;
    });

    if (showTotal) {
      const budgetVal = sow.budget && sow.budget !== 'NA' ? sow.budget : 'TBD';
      doc.setFillColor(COLORS.tableHeaderBg[0], COLORS.tableHeaderBg[1], COLORS.tableHeaderBg[2]);
      doc.rect(margin + contentWidth - colWidths[colWidths.length - 1] - 30, y, colWidths[colWidths.length - 1] + 30, 8, 'F');
      doc.setFont('helvetica', 'bold');
      doc.text('TOTAL', margin + contentWidth - colWidths[colWidths.length - 1] - 25, y + 5.5);
      doc.text(budgetVal, margin + contentWidth - colWidths[colWidths.length - 1] + 2, y + 5.5);
      y += 8;
    }
    y += 10;
  };

  // --- PAGE 1: BASIC INFO & INTRODUCTION ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(COLORS.headerBg[0], COLORS.headerBg[1], COLORS.headerBg[2]);
  doc.text('PROJECT SCOPE OF WORK', margin, y);
  y += 10;

  drawInfoRow('PROJECT NAME', sow.project_title);
  drawInfoRow('PROJECT ID', meetingId.substring(0, 8).toUpperCase());
  drawInfoRow('COMPANY NAME', sow.company_name);
  drawInfoRow('PROJECT SPONSOR', sow.project_sponsor);
  drawInfoRow('PROJECT MANAGER', sow.project_manager);
  drawInfoRow('START DATE', meta.date);
  drawInfoRow('END DATE', sow.timeline);
  doc.line(margin, y, margin + contentWidth, y);
  y += 12;

  drawSectionHeader('INTRODUCTION');
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9);
  doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
  const introText = (summary && summary.trim() && summary !== 'NA') ? summary : 'Executive summary for this project initiative based on our discussion.';
  const introLines = doc.splitTextToSize(introText, contentWidth);
  doc.text(introLines, margin, y);
  y += (introLines.length * 5) + 12;

  drawSectionHeader('PROJECT OBJECTIVE');
  drawTable(['OBJECTIVE', 'DESCRIPTION'], [[sow.objective, '']], [60, contentWidth - 60]);

  // --- PAGE 2: SCOPE & DELIVERABLES ---
  drawSectionHeader('IN-SCOPE / DELIVERABLES');
  const scopeData = (sow.deliverables || []).map(d => ['', '', d]);
  drawTable(['TASK/ACTIVITY', 'DESCRIPTION', 'DELIVERABLE'], scopeData, [60, 60, contentWidth - 120]);

  drawSectionHeader('OUT-OF-SCOPE');
  const outData = (sow.out_of_scope || []).map(item => [item, 'Not included in current project phase']);
  drawTable(['TASK/ACTIVITY', 'DESCRIPTION'], outData, [80, contentWidth - 80]);

  drawSectionHeader('PROJECT DELIVERABLES');
  const delivData = (sow.deliverables || []).map(d => [d, 'Product/Service deliverable', sow.timeline || 'TBD']);
  drawTable(['DELIVERABLE NAME', 'DESCRIPTION', 'DUE DATE'], delivData, [60, 80, contentWidth - 140]);

  // --- PAGE 3: MILESTONES & CONSTRAINTS ---
  drawSectionHeader('MILESTONES');
  const milestoneData = (sow.milestones || []).map(m => [m.name, m.description, m.date || 'TBD']);
  drawTable(['MILESTONE NAME', 'DESCRIPTION', 'COMPLETION DATE'], milestoneData, [60, 80, contentWidth - 140]);

  drawSectionHeader('PROJECT CONSTRAINTS');
  const constraintData = (sow.constraints || []).map(c => [c.type, c.description]);
  drawTable(['CONSTRAINT TYPE', 'DESCRIPTION'], constraintData, [60, contentWidth - 60]);

  drawSectionHeader('ASSUMPTIONS');
  const assumptionData = (sow.assumptions || []).map(a => [a, 'Project assumption']);
  drawTable(['ASSUMPTION', 'IMPLICATION'], assumptionData, [100, contentWidth - 100]);

  // --- PAGE 4: ACCEPTANCE & ROLES ---
  drawSectionHeader('ACCEPTANCE CRITERIA');
  const criteriaData = (sow.acceptance_criteria || []).map(c => [c.deliverable, c.criteria]);
  drawTable(['DELIVERABLE', 'ACCEPTANCE CRITERIA'], criteriaData, [80, contentWidth - 80]);

  drawSectionHeader('ROLES AND RESPONSIBILITIES');
  const rolesData = (sow.roles_responsibilities || []).map(r => [r.role, r.responsibility]);
  drawTable(['ROLE', 'RESPONSIBILITY'], rolesData, [60, contentWidth - 60]);

  drawSectionHeader('RESOURCE REQUIREMENTS');
  const resourceData = (sow.resource_requirements || []).map(r => [r.type, r.description, r.quantity]);
  drawTable(['RESOURCE TYPE', 'DESCRIPTION', 'QUANTITY'], resourceData, [50, 90, contentWidth - 140]);

  // --- PAGE 5: BUDGET & PAYMENT ---
  drawSectionHeader('BUDGET AND PAYMENT TERMS');
  drawTable(['ITEM', 'DESCRIPTION', 'COST'], [['Services', 'All professional services as scoped', sow.budget || 'TBD']], [60, 80, contentWidth - 140], true);

  const payTerms = sow.payment_terms && sow.payment_terms !== 'NA' ? sow.payment_terms : 'As per standard company policy.';
  const payLines = doc.splitTextToSize(payTerms, contentWidth);
  doc.text(payLines, margin, y);
  y += (payLines.length * 5) + 12;

  // --- PAGE 6: APPROVALS ---
  drawSectionHeader('APPROVAL AND COMMENTS');
  
  const drawApprovalBlock = (header: string, data: any) => {
    doc.setFont('helvetica', 'bold');
    doc.text(header, margin, y);
    y += 5;
    drawInfoRow('NAME', data?.name || 'TBD');
    drawInfoRow('TITLE', data?.title || 'TBD');
    drawInfoRow('SIGNATURE', '__________________________');
    drawInfoRow('DATE', '__________________________');
    y += 10;
  };

  drawApprovalBlock('CLIENT APPROVAL', sow.approvals?.client);
  drawApprovalBlock('VENDOR/CONTRACTOR APPROVAL', sow.approvals?.vendor);

  drawSectionHeader('COMMENTS');
  doc.setDrawColor(COLORS.border[0], COLORS.border[1], COLORS.border[2]);
  doc.rect(margin, y, contentWidth, 40);
  
  // Footer
  doc.setFontSize(8); doc.setTextColor(150, 150, 150);
  doc.text('Strategic Intelligence by MinuteForge', margin, pageHeight - 10);
  doc.text(`Page ${doc.getNumberOfPages()}`, pageWidth - 25, pageHeight - 10);

  doc.save(`${sow.project_title.replace(/\s+/g, '_')}_SoW.pdf`);
}

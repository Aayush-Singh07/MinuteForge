import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export async function generatePDF(meetingName: string): Promise<void> {
  const element = document.getElementById('results-root');
  if (!element) return;

  const canvas = await html2canvas(element, {
    backgroundColor: '#0d0d0d',
    scale: 2,
    useCORS: true,
    logging: false,
  });

  const imgData = canvas.toDataURL('image/png');
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pdfWidth  = pdf.internal.pageSize.getWidth();
  const pdfHeight = pdf.internal.pageSize.getHeight();
  const imgWidth  = canvas.width;
  const imgHeight = canvas.height;
  const ratio     = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
  const imgX      = (pdfWidth - imgWidth * ratio) / 2;

  pdf.addImage(imgData, 'PNG', imgX, 0, imgWidth * ratio, imgHeight * ratio);
  pdf.save(`${meetingName.replace(/\s+/g, '_')}_MinuteForge.pdf`);
}

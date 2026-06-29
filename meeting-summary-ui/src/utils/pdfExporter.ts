import { jsPDF } from 'jspdf';
import type { Meeting } from '../services/api';

export const exportSummaryToPDF = (meeting: Meeting) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 20;

  const primaryColor = [76, 29, 149]; // brand purple

  const checkPageOverflow = (neededHeight: number) => {
    if (y + neededHeight > 280) {
      doc.addPage();
      y = 20;
    }
  };

  const addHeading = (text: string) => {
    checkPageOverflow(20);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(text, 20, y);
    y += 5;
    doc.setDrawColor(226, 232, 240); // slate-200
    doc.line(20, y, pageWidth - 20, y);
    y += 8;
  };

  const addBodyText = (text: string, isBulleted = false) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(51, 65, 85); // slate-700
    
    const textToSplit = isBulleted ? `•  ${text}` : text;
    const lines = doc.splitTextToSize(textToSplit, pageWidth - 40);
    
    lines.forEach((line: string) => {
      checkPageOverflow(7);
      doc.text(line, 20, y);
      y += 6;
    });
    y += 2;
  };

  // Header Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  const titleLines = doc.splitTextToSize(meeting.title, pageWidth - 40);
  titleLines.forEach((line: string) => {
    checkPageOverflow(10);
    doc.text(line, 20, y);
    y += 8;
  });
  y += 2;

  // Generated date
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(9);
  doc.setTextColor(148, 163, 184); // slate-400
  const dateStr = new Date(meeting.createdAt).toLocaleString();
  doc.text(`Generated: ${dateStr}`, 20, y);
  y += 12;

  // Agenda
  addHeading('Meeting Agenda');
  addBodyText(meeting.agenda || 'No agenda provided.');

  // Topics
  if (meeting.topics && meeting.topics.length > 0) {
    addHeading('Main Topics Discussed');
    meeting.topics.forEach((topic) => {
      addBodyText(topic, true);
    });
  }

  // Decisions
  if (meeting.decisions && meeting.decisions.length > 0) {
    addHeading('Key Decisions');
    meeting.decisions.forEach((decision) => {
      addBodyText(decision, true);
    });
  }

  // Action Items
  if (meeting.actionItems && meeting.actionItems.length > 0) {
    addHeading('Action Items');
    meeting.actionItems.forEach((item) => {
      let itemStr = item.task;
      if (item.owner && item.owner !== 'Not Mentioned') {
        itemStr += ` (Assignee: ${item.owner})`;
      }
      if (item.dueDate && item.dueDate !== 'Not Mentioned') {
        itemStr += ` - Due: ${item.dueDate}`;
      }
      addBodyText(itemStr, true);
    });
  }

  doc.save(`${meeting.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_summary.pdf`);
};


import * as docx from 'docx';
import saveAs from 'file-saver';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, startOfMonth, endOfMonth, addDays } from 'date-fns';
import { DiaryEntry, UserProfile } from '../types';

export const exportService = {
  generateWordFile: async (
    profile: UserProfile,
    entries: DiaryEntry[],
    startDate: Date,
    endDate: Date,
    formatType: 'weekly' | 'fortnightly'
  ) => {
    // Access docx constructors safely within the async scope
    const { Document, Packer, Paragraph, Table, TableRow, TableCell, WidthType, AlignmentType, TextRun } = docx;

    // Use any[] to avoid strict type-only import issues in browser ESM
    const sections: any[] = [];

    // Header helper
    const createHeader = (title: string) => [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [
          new TextRun({
            text: title,
            bold: true,
            underline: {},
            size: 28,
            font: 'Times New Roman',
          }),
        ],
        spacing: { after: 400 },
      }),
    ];

    // Table creation helper
    const createTableForDays = (days: Date[]) => {
      const rows = days.map(day => {
        const isoDate = format(day, 'yyyy-MM-dd');
        const entry = entries.find(e => e.date === isoDate);
        
        return new TableRow({
          children: [
            new TableCell({
              width: { size: 25, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ text: format(day, 'dd-MM-yyyy'), size: 22 }),
                    new TextRun({ text: format(day, 'EEEE'), size: 22, break: 1 }),
                  ],
                }),
              ],
            }),
            new TableCell({
              width: { size: 75, type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  children: [
                    new TextRun({ text: entry?.routine || '---', size: 22 }),
                  ],
                }),
              ],
            }),
          ],
        });
      });

      return new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: rows,
      });
    };

    // Footer signature helper
    const createFooter = () => [
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({ text: `(${profile.name})`, bold: true, size: 22 }),
        ],
        spacing: { before: 1200 }, // Space for signature
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({ text: profile.designation, size: 22 }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.RIGHT,
        children: [
          new TextRun({ text: profile.range, size: 22 }),
        ],
        spacing: { after: 400 },
      }),
    ];

    if (formatType === 'weekly') {
      // Chunking by weeks (Sunday to Saturday)
      let current = startOfWeek(startDate, { weekStartsOn: 0 });
      while (current <= endDate) {
        const weekEnd = endOfWeek(current, { weekStartsOn: 0 });
        const displayStart = current < startDate ? startDate : current;
        const displayEnd = weekEnd > endDate ? endDate : weekEnd;

        if (displayStart <= displayEnd) {
          const daysInInterval = eachDayOfInterval({ start: displayStart, end: displayEnd });
          
          sections.push({
            properties: {},
            children: [
              ...createHeader(`Tour Diary of Sri. ${profile.name}, ${profile.designation}, ${profile.range}, from ${format(displayStart, 'dd-MM-yyyy')} to ${format(displayEnd, 'dd-MM-yyyy')}`),
              createTableForDays(daysInInterval),
              ...createFooter(),
              new Paragraph({ children: [new TextRun({ text: "", break: 1 })], spacing: { after: 400 } }),
            ],
          });
        }
        current = addDays(weekEnd, 1);
      }
    } else {
      // Chunking by Fortnights (1st-15th, 16th-End)
      let current = startOfMonth(startDate);
      while (current <= endDate) {
        const monthEnd = endOfMonth(current);
        
        // First Fortnight (1-15)
        const f1Start = current;
        const f1End = addDays(current, 14);
        const intersectF1Start = f1Start < startDate ? startDate : f1Start;
        const intersectF1End = f1End > endDate ? endDate : f1End;

        if (intersectF1Start <= intersectF1End) {
          const days = eachDayOfInterval({ start: intersectF1Start, end: intersectF1End });
          sections.push({
            properties: {},
            children: [
              ...createHeader(`FORT NIGHT  TOUR  DIARIES OF SRI . ${profile.name} ${profile.designation}, ${profile.range} FROM ${format(intersectF1Start, 'dd-MM-yyyy')} to ${format(intersectF1End, 'dd-MM-yyyy')}`),
              createTableForDays(days),
              ...createFooter(),
            ],
          });
        }

        // Second Fortnight (16-End)
        const f2Start = addDays(current, 15);
        const f2End = monthEnd;
        const intersectF2Start = f2Start < startDate ? startDate : f2Start;
        const intersectF2End = f2End > endDate ? endDate : f2End;

        if (intersectF2Start <= intersectF2End) {
          const days = eachDayOfInterval({ start: intersectF2Start, end: intersectF2End });
          sections.push({
            properties: {},
            children: [
              ...createHeader(`FORT NIGHT  TOUR  DIARIES OF SRI . ${profile.name} ${profile.designation}, ${profile.range} FROM ${format(intersectF2Start, 'dd-MM-yyyy')} to ${format(intersectF2End, 'dd-MM-yyyy')}`),
              createTableForDays(days),
              ...createFooter(),
            ],
          });
        }

        current = addDays(monthEnd, 1);
      }
    }

    try {
      const doc = new Document({
        sections: sections,
      });

      const blob = await Packer.toBlob(doc);
      const filename = `Tour_Diary_${profile.name || 'Ranger'}_${format(startDate, 'yyyyMMdd')}.docx`;
      
      const actualSaveAs = (saveAs as any).saveAs || saveAs;
      if (typeof actualSaveAs === 'function') {
        actualSaveAs(blob, filename);
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Failed to generate or save the word file:', error);
      alert('An error occurred while generating the diary file.');
    }
  }
};
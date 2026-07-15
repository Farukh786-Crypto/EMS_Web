import { Injectable } from '@angular/core';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';

@Injectable({
    providedIn: 'root',
})
export class ExcelService {

    async generateExcel<T extends Record<string, any>>(
        data: T[],
        fileName: string
    ): Promise<void> {

        if (!data || data.length === 0) {
            console.warn('No data available for export');
            return;
        }

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Sheet 1');

        // Extract headers
        const headers = Object.keys(data[0]);

        // Add header row
        const headerRow = worksheet.addRow(headers);

        // Header styling
        headerRow.font = { bold: true, color: { argb: 'FFFFFF' } };

        headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: '4472C4' }, };

        headerRow.alignment = { vertical: 'middle', horizontal: 'center', };

        // Add data rows
        data.forEach((item) => {
            const row = headers.map((header) => item[header] ?? '');
            worksheet.addRow(row);
        });

        // Auto-size columns
        worksheet.columns.forEach((column) => {
            let maxLength = 10;

            column.eachCell?.({ includeEmpty: true }, (cell) => {
                const cellValue = cell.value?.toString() || '';
                maxLength = Math.max(maxLength, cellValue.length);
            });

            column.width = maxLength + 2;
        });

        // Freeze header row
        worksheet.views = [{ state: 'frozen', ySplit: 1, },];

        // Generate file
        const buffer = await workbook.xlsx.writeBuffer();

        const blob = new Blob(
            [buffer],
            {
                type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            }
        );

        saveAs(blob, `${fileName}.xlsx`);
    }
}
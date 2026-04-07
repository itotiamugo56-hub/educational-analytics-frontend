import { useState } from 'react';
import * as XLSX from 'xlsx';

interface UseExcelParserReturn {
  parseExcel: (file: File) => Promise<any[]>;
  isParsing: boolean;
  error: string | null;
}

export const useExcelParser = (): UseExcelParserReturn => {
  const [isParsing, setIsParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const parseExcel = async (file: File): Promise<any[]> => {
    setIsParsing(true);
    setError(null);
    
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        try {
          const data = e.target?.result;
          const workbook = XLSX.read(data, { type: 'binary' });
          const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(firstSheet);
          
          // Clean up data - remove empty rows and trim strings
          const cleanedData = jsonData
            .filter((row: any) => Object.values(row).some(val => val !== null && val !== undefined && val !== ''))
            .map((row: any) => {
              const cleanedRow: any = {};
              Object.keys(row).forEach(key => {
                const value = row[key];
                cleanedRow[key] = typeof value === 'string' ? value.trim() : value;
              });
              return cleanedRow;
            });
          
          resolve(cleanedData);
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to parse Excel file';
          setError(errorMessage);
          reject(new Error(errorMessage));
        } finally {
          setIsParsing(false);
        }
      };
      
      reader.onerror = () => {
        const errorMessage = 'Failed to read file';
        setError(errorMessage);
        setIsParsing(false);
        reject(new Error(errorMessage));
      };
      
      reader.readAsBinaryString(file);
    });
  };
  
  return { parseExcel, isParsing, error };
};
import mammoth from 'mammoth';
import * as pdfjsLib from 'pdfjs-dist';

// Use a CDN for the worker to avoid bundling complexities in the sandbox
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.10.38/pdf.worker.min.mjs`;

export async function extractTextFromFile(file: File): Promise<string> {
  const extension = file.name.split('.').pop()?.toLowerCase();

  switch (extension) {
    case 'txt':
    case 'md':
    case 'js':
    case 'ts':
    case 'py':
    case 'sh':
    case 'tf':
    case 'json':
    case 'yaml':
    case 'yml':
    case 'sql':
      return await file.text();

    case 'docx':
      return await extractTextFromDocx(file);

    case 'pdf':
      return await extractTextFromPdf(file);

    default:
      // Fallback for unknown extensions: try reading as text
      try {
        const text = await file.text();
        // Simple check if it's likely text (no null bytes)
        if (text.includes('\u0000')) {
          throw new Error('Unsupported file format');
        }
        return text;
      } catch {
        throw new Error(`Unsupported file format: .${extension}`);
      }
  }
}

async function extractTextFromDocx(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}

async function extractTextFromPdf(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map((item: any) => item.str).join(' ');
    fullText += pageText + '\n';
  }

  return fullText;
}

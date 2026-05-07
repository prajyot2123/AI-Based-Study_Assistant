import pdf from 'pdf-parse';
import mammoth from 'mammoth';

export const parseUploadedFile = async (file) => {
  if (!file) {
    return '';
  }

  if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
    const result = await pdf(file.buffer);
    return result.text || '';
  }

  if (
    file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    file.originalname.toLowerCase().endsWith('.docx')
  ) {
    const result = await mammoth.extractRawText({ buffer: file.buffer });
    return result.value || '';
  }

  return file.buffer.toString('utf8');
};

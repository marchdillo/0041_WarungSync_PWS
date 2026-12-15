const PDFDocument = require('pdfkit');

/**
 * Helper ekspor laporan ke format CSV dan PDF.
 * Nama file mengikuti pola: laporan_<jenis>_<yyyyMMdd_HHmmss>.<ekstensi>
 */

function generateFileName(jenis, ekstensi) {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mi = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `laporan_${jenis}_${yyyy}${mm}${dd}_${hh}${mi}${ss}.${ekstensi}`;
}

/**
 * Konversi array objek menjadi string CSV.
 * @param {Array} data - Array data
 * @param {Array} columns - Kolom yang diinginkan
 * @returns {string}
 */
function toCsv(data, columns) {
  if (!data || data.length === 0) return '';
  const header = columns.join(',');
  const rows = data.map((row) => {
    return columns.map((col) => {
      let val = row[col] == null ? '' : row[col];
      if (typeof val === 'string' && (val.includes(',') || val.includes('"') || val.includes('\n'))) {
        val = '"' + val.replace(/"/g, '""') + '"';
      }
      return val;
    }).join(',');
  });
  return [header, ...rows].join('\n');
}

/**
 * Buat buffer PDF laporan sederhana (tabel).
 * @param {string} judul - Judul laporan
 * @param {Array} columns - Kolom tabel
 * @param {Array} data - Data baris
 * @returns {Promise<Buffer>}
 */
function toPdfBuffer(judul, columns, data) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const doc = new PDFDocument({ margin: 50 });

    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    doc.fontSize(18).text(judul, { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text('Dicetak pada: ' + new Date().toLocaleString('id-ID'));
    doc.moveDown();

    const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;
    const colWidth = pageWidth / columns.length;
    const startX = doc.page.margins.left;
    let y = doc.y;

    // Header tabel
    doc.font('Helvetica-Bold');
    columns.forEach((col, i) => {
      doc.text(col, startX + i * colWidth, y, { width: colWidth, align: 'left' });
    });
    doc.moveDown(0.5);

    // Isi tabel
    doc.font('Helvetica');
    data.forEach((row) => {
      columns.forEach((col, i) => {
        const val = row[col] == null ? '-' : row[col];
        doc.text(String(val), startX + i * colWidth, y, { width: colWidth, align: 'left' });
      });
      y += 18;
      doc.moveDown(0.3);
    });

    doc.end();
  });
}

module.exports = { generateFileName, toCsv, toPdfBuffer };

const puppeteer = require('puppeteer');
const { renderApprovalHtml } = require('./htmlToPDF');

async function generatePdf(submission) {
  const html = renderApprovalHtml(submission);

  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'networkidle0' });

  const pdfBuffer = await page.pdf({ format: 'A4', landscape: false });
  await browser.close();

  return pdfBuffer;
}

module.exports = { generatePdf };

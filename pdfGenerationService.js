import puppeteer from 'puppeteer';
import { PDFDocument } from 'pdf-lib';

export class PDFGenerationService {
  async generateStoryPDF(storyId, story, cookies = []) {
    let browser = null;
    
    try {
      browser = await puppeteer.launch({ 
        headless: true,
        args: [
          '--no-sandbox', 
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--no-first-run',
          '--no-zygote',
          '--disable-gpu'
        ]
      });
      
      const page = await browser.newPage();
      
      // Set page size for children's book format - matching the viewport
      await page.setViewport({ width: 1200, height: 1600 });
      
      // Set cookies for authentication
      if (cookies && cookies.length > 0) {
        console.log('Setting cookies for authentication:', cookies.length, 'cookies');
        for (const cookie of cookies) {
          await page.setCookie(cookie);
        }
      }
      
      // Story data is passed from the API endpoint
      if (!story) {
        throw new Error('Story not found');
      }
      
      console.log(`Generating PDF for story: ${story.title} with ${story.pages?.length || 0} pages`);
      
      const pdfPages = [];
      const totalPages = story.pages?.length || 0;
      
      // Generate PDF for each page by visiting the React route
      for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
        console.log(`Generating PDF page ${pageIndex + 1}/${totalPages}`);
        
        // Navigate to PDF-specific route with page parameter
        const url = `http://localhost:5173/story/${storyId}/pdf?page=${pageIndex}`;
        
        try {
          await page.goto(url, { 
            waitUntil: 'networkidle0',
            timeout: 60000 
          });
          
          // Wait for images to load and content to settle
          await new Promise(resolve => setTimeout(resolve, 3000));
          
          // Generate PDF for this page
          const pdfBuffer = await page.pdf({
            format: 'A4',
            landscape: true,
            printBackground: true,
            margin: { 
              top: '0.5in', 
              bottom: '0.5in', 
              left: '0.5in', 
              right: '0.5in' 
            },
            preferCSSPageSize: false
          });
          
          pdfPages.push(pdfBuffer);
          console.log(`Successfully generated page ${pageIndex + 1}`);
          
        } catch (pageError) {
          console.error(`Error generating page ${pageIndex + 1}:`, pageError);
          throw new Error(`Failed to generate page ${pageIndex + 1}: ${pageError.message}`);
        }
      }
      
      console.log('Merging all pages into single PDF...');
      
      // Merge all PDF pages into single document
      const finalPdf = await this.mergePDFPages(pdfPages);
      
      console.log('PDF generation completed successfully');
      
      return finalPdf;
      
    } catch (error) {
      console.error('PDF generation failed:', error);
      throw error;
    } finally {
      if (browser) {
        await browser.close();
      }
    }
  }
  
  async mergePDFPages(pdfPages) {
    try {
      const mergedPdf = await PDFDocument.create();
      
      for (const pdfBuffer of pdfPages) {
        const pdf = await PDFDocument.load(pdfBuffer);
        const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        pages.forEach(page => mergedPdf.addPage(page));
      }
      
      return mergedPdf.save();
    } catch (error) {
      console.error('Error merging PDF pages:', error);
      throw new Error('Failed to merge PDF pages');
    }
  }
}
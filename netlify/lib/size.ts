// Keeps each search small, so the daily limits also limit what is spent.
import Anthropic from "@anthropic-ai/sdk";
import { PDFDocument } from "pdf-lib";
import { MODEL } from "./pipeline.ts";

const MAX_TEXT_CHARS = 20_000; // keep in step with MAX_TEXT in web/index.html
const MAX_PDF_PAGES = 10;
const MAX_PDF_TOKENS = 60_000; // a few pages can still hold a huge amount of text

const limit = MAX_TEXT_CHARS.toLocaleString("en-US");

/** Returns what to tell the person when something is too big, or null when the size is fine. */
export function textProblem(resumeText: string, posting: string): string | null {
  if (resumeText.length > MAX_TEXT_CHARS) return `your resume is too long, make it smaller: ${limit} characters at most`;
  if (posting.length > MAX_TEXT_CHARS) return `the job posting is too long, make it smaller: ${limit} characters at most`;
  return null;
}

export async function pdfProblem(bytes: Uint8Array): Promise<string | null> {
  let pages: number;
  try {
    pages = (await PDFDocument.load(bytes, { ignoreEncryption: true, updateMetadata: false })).getPageCount();
  } catch {
    return "that PDF can't be read, try saving it again or paste the text";
  }
  if (pages > MAX_PDF_PAGES) return `your resume has ${pages} pages, make it smaller: ${MAX_PDF_PAGES} pages at most`;

  try {
    const { input_tokens } = await new Anthropic().messages.countTokens({
      model: MODEL,
      messages: [{ role: "user", content: [{
        type: "document",
        source: { type: "base64", media_type: "application/pdf", data: Buffer.from(bytes).toString("base64") },
      }] }],
    });
    return input_tokens > MAX_PDF_TOKENS ? "your resume has too much text, make it smaller and try again" : null;
  } catch (e) {
    console.error("Could not measure the PDF:", e);
    return "that PDF couldn't be checked, try again or paste the text";
  }
}

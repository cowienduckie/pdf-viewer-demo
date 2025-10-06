import { useState } from "react";
import { pdfjs, Document, Page } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { Button, Select, Spin } from "antd";

import "./Sample.css";

import type { PDFDocumentProxy } from "pdfjs-dist";

// Import PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

// PDF.js options
const options = {
  cMapUrl: "/cmaps/",
  standardFontDataUrl: "/standard_fonts/",
  wasmUrl: "/wasm/"
};

// TypeScript types
type PDFFile = string | File | null;
type ViewMode = "single" | "multiple";
type FileOption = {
  id: string;
  label: string;
  url: string;
  isExternal: boolean;
};

// Initialize PDF files
const fileOptions: Record<string, FileOption> = {
  "local-pdf": {
    id: "1",
    label: "Sample PDF (local)",
    url: "./sample.pdf",
    isExternal: false
  },
  "external-project-blue": {
    id: "2",
    label: "Project Blue",
    url: "https://projectblue.blob.core.windows.net/media/Default/Imported%20Publication%20Docs/AHDB%20Beef%20and%20Lamb/AbattoirGuide_1555_180917_WEB.pdf",
    isExternal: true
  },
  "external-uk-ahdb": {
    id: "3",
    label: "UK AHDB",
    url: "https://media.ahdb.org.uk/media/Default/Imported%20Publication%20Docs/Abattoir-post-mortem-conditions-guide.pdf",
    isExternal: true
  }
};

export default function Sample() {
  // Local states
  const [selectedFile, setFile] = useState<PDFFile | null>();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [numPages, setNumPages] = useState<number>();

  const [viewMode, setViewMode] = useState<ViewMode>("single");
  const [currPage, setCurrPage] = useState<number>(1);

  // Event handlers
  const handleDocumentLoadSuccess = ({ numPages: nextNumPages }: PDFDocumentProxy): void => {
    setNumPages(nextNumPages);
  };

  const handleFileChange = async (id: string) => {
    setLoading(true);
    setSelectedId(id);
    setCurrPage(1);

    try {
      const fileOption = fileOptions[id];
      if (!fileOption) {
        throw new Error("Invalid file option");
      }

      // If the file is external, fetch it from a proxy at localhost:3001 as a Blob and create a File object
      if (fileOption.isExternal) {
        await fetch(`http://localhost:3001/proxy?url=${encodeURIComponent(fileOption.url)}`)
          .then((response) => {
            if (!response.ok) {
              throw new Error("Network response was not ok");
            }
            return response.blob();
          })
          .then((blob) => {
            const file = new File([blob], `downloaded-${fileOption.label}.pdf`, {
              type: blob.type
            });
            setFile(file);
            setSelectedId(id);
          });
      } else {
        // For local files, just set the URL directly
        setFile(fileOption.url);
      }
    } catch (error) {
      console.error("Error handling file change:", error);
      setFile(null);
      setSelectedId(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="Example">
      <header>
        <h1>React PDF Demo</h1>
      </header>
      <div className="Example__container">
        <Select
          options={Object.entries(fileOptions).map(([key, { label }]) => ({ value: key, label }))}
          value={selectedId}
          onChange={handleFileChange}
          placeholder="Select a PDF file"
          className="Example__container__select"
        />
        <Select
          options={[
            { value: "single", label: "Single Page View" },
            { value: "multiple", label: "Multiple Page View" }
          ]}
          value={viewMode}
          onChange={(value) => {
            setViewMode(value as ViewMode);
            // When switching to multiple view, scroll to the current page
            if (value === "multiple") {
              setTimeout(() => {
                const pageElement = document.querySelector(`[data-page-number="${currPage}"]`);
                if (pageElement) {
                  pageElement.scrollIntoView({ behavior: "smooth", block: "start" });
                }
              }, 100);
            } else {
              setCurrPage(1);
            }
          }}
          className="Example__container__select"
        />
        {loading ? (
          <Spin size="large" />
        ) : (
          <div className="Example__container__document">
            <Document
              file={selectedFile}
              onLoadSuccess={handleDocumentLoadSuccess}
              options={options}
              loading={<Spin size="large" />}
            >
              {viewMode === "single" && numPages && (
                <div className="Example__container__navigation">
                  <Button
                    onClick={() => setCurrPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currPage <= 1}
                    style={{ width: 100 }}
                  >
                    Previous
                  </Button>
                  <span>
                    Page {currPage} of {numPages}
                  </span>
                  <Button
                    onClick={() => setCurrPage((prev) => Math.min(prev + 1, numPages))}
                    disabled={currPage >= numPages}
                    style={{ width: 100 }}
                  >
                    Next
                  </Button>
                </div>
              )}
              {viewMode === "single" && (
                <Page pageNumber={currPage} width={800} loading={<Spin size="large" />} />
              )}
              {viewMode === "multiple" &&
                Array.from(new Array(numPages), (_el, index) => (
                  <div key={`page_${index + 1}`} data-page-number={index + 1}>
                    <Page pageNumber={index + 1} width={800} loading={<Spin size="large" />} />
                  </div>
                ))}
            </Document>
          </div>
        )}
      </div>
    </div>
  );
}

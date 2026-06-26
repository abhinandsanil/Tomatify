import { jsPDF } from "jspdf";
import { DiagnosisRecord } from "./storage";

export function generatePDFReport(record: DiagnosisRecord, lang: 'en' | 'ml' | 'hi' = 'en') {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  // Colors
  const primaryColor = [16, 185, 129]; // Emerald Green #10B981
  const darkGreen = [6, 95, 70]; // Accent #065F46
  const textColor = [31, 41, 55]; // Gray-800
  const secondaryTextColor = [107, 114, 128]; // Gray-500
  const lightBg = [248, 250, 252]; // Light Gray #F8FAFC

  let y = 15;

  // 1. Header Bar
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 8, "F");

  y += 5;

  // 2. Logo & App Name
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(22);
  doc.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
  doc.text("Tomatify", margin, y);

  doc.setFont("Helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(secondaryTextColor[0], secondaryTextColor[1], secondaryTextColor[2]);
  doc.text("AI-POWERED tomato disease ANALYSIS & RECOMMENDATIONS", margin, y + 5);

  // Date/Time on the right
  const formattedDate = new Date(record.date).toLocaleString(
    lang === 'ml' ? 'ml-IN' : lang === 'hi' ? 'hi-IN' : 'en-US',
    { dateStyle: 'medium', timeStyle: 'short' }
  );
  doc.text(formattedDate, pageWidth - margin, y, { align: "right" });

  y += 12;

  // Horizontal divider
  doc.setDrawColor(229, 231, 235); // Gray-200
  doc.setLineWidth(0.5);
  doc.line(margin, y, pageWidth - margin, y);

  y += 8;

  // 3. Diagnosis Results Section
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
  doc.text("DIAGNOSIS REPORT SUMMARY", margin, y);

  y += 6;

  // Summary box
  doc.setFillColor(lightBg[0], lightBg[1], lightBg[2]);
  doc.rect(margin, y, contentWidth, 32, "F");
  doc.setDrawColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setLineWidth(0.8);
  doc.line(margin, y, margin, y + 32); // left green border

  // Text inside box
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFontSize(11);
  doc.setFont("Helvetica", "bold");
  doc.text(`Identified Disease: ${record.disease}`, margin + 5, y + 6);
  
  doc.setFont("Helvetica", "normal");
  doc.text(`Confidence Score: `, margin + 5, y + 13);
  doc.setFont("Helvetica", "bold");
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(`${record.confidence}%`, margin + 40, y + 13);

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFont("Helvetica", "normal");
  doc.text(`Severity: `, margin + 5, y + 20);
  doc.setFont("Helvetica", "bold");
  
  let severityColor = [245, 158, 11]; // Yellow
  if (record.severity.toLowerCase().includes("high") || record.severity.toLowerCase().includes("crit")) {
    severityColor = [239, 68, 68]; // Red
  } else if (record.severity.toLowerCase().includes("low")) {
    severityColor = [16, 185, 129]; // Green
  }
  doc.setTextColor(severityColor[0], severityColor[1], severityColor[2]);
  doc.text(record.severity, margin + 25, y + 20);

  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  doc.setFont("Helvetica", "normal");
  doc.text(`Status: `, margin + 5, y + 27);
  doc.setFont("Helvetica", "bold");
  const isHealthy = record.disease === "Tomato Healthy";
  doc.setTextColor(isHealthy ? primaryColor[0] : 239, isHealthy ? primaryColor[1] : 68, isHealthy ? primaryColor[2] : 68);
  doc.text(isHealthy ? "Healthy Leaf" : "Diseased Leaf", margin + 20, y + 27);

  y += 38;

  // 4. Visual Explanations (Images)
  doc.setFont("Helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
  doc.text("EXPLAINABLE AI (XAI) VISUALIZATIONS", margin, y);

  y += 5;

  const imageWidth = 55;
  const imageHeight = 55;
  const spacing = 7;

  // Original image
  try {
    if (record.original_image && record.original_image.startsWith("data:")) {
      doc.addImage(record.original_image, "JPEG", margin, y, imageWidth, imageHeight);
    }
  } catch (e) {
    doc.rect(margin, y, imageWidth, imageHeight);
    doc.text("Original Image", margin + 10, y + imageHeight / 2);
  }

  // Grad-CAM++ image
  try {
    if (record.gradcam_image && record.gradcam_image.startsWith("data:")) {
      doc.addImage(record.gradcam_image, "JPEG", margin + imageWidth + spacing, y, imageWidth, imageHeight);
    }
  } catch (e) {
    doc.rect(margin + imageWidth + spacing, y, imageWidth, imageHeight);
    doc.text("Grad-CAM++", margin + imageWidth + spacing + 10, y + imageHeight / 2);
  }

  // LIME image
  try {
    if (record.lime_image && record.lime_image.startsWith("data:")) {
      doc.addImage(record.lime_image, "JPEG", margin + (imageWidth + spacing) * 2, y, imageWidth, imageHeight);
    }
  } catch (e) {
    doc.rect(margin + (imageWidth + spacing) * 2, y, imageWidth, imageHeight);
    doc.text("LIME Explanation", margin + (imageWidth + spacing) * 2 + 5, y + imageHeight / 2);
  }

  // Add captions below images
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(secondaryTextColor[0], secondaryTextColor[1], secondaryTextColor[2]);
  doc.text("Uploaded leaf sample", margin + 5, y + imageHeight + 4);
  doc.text("Grad-CAM++ attention heatmap", margin + imageWidth + spacing + 4, y + imageHeight + 4);
  doc.text("LIME superpixel segmentation", margin + (imageWidth + spacing) * 2 + 4, y + imageHeight + 4);

  y += imageHeight + 12;

  // Page 2: Recommendations
  doc.addPage();
  let yPage2 = 20;

  // Header Page 2
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, pageWidth, 8, "F");

  doc.setFont("Helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
  doc.text("INTELLIGENT CROP ADVISORY & RECOMMENDATIONS", margin, yPage2);
  
  yPage2 += 8;

  // Render collapsible recommendation cards as PDF blocks
  const recs = record.recommendations;
  const sections = [
    { title: "Description", text: recs.description },
    { title: "Symptoms", text: recs.symptoms },
    { title: "Causes", text: recs.causes },
    { title: "Organic & Biological Treatments", text: recs.organic_treatment },
    { title: "Chemical Controls (Dosage & Precautions)", text: recs.chemical_treatment },
    { title: "Prevention Measures", text: recs.prevention },
    { title: "Irrigation Management", text: recs.irrigation },
    { title: "Nutrient Management", text: recs.nutrient_management },
  ];

  doc.setFontSize(10);
  sections.forEach((sec) => {
    if (yPage2 > pageHeight - 30) {
      doc.addPage();
      // Draw header on new page
      doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
      doc.rect(0, 0, pageWidth, 8, "F");
      yPage2 = 20;
    }

    doc.setFont("Helvetica", "bold");
    doc.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
    doc.text(sec.title.toUpperCase(), margin, yPage2);
    yPage2 += 4;

    doc.setFont("Helvetica", "normal");
    doc.setTextColor(textColor[0], textColor[1], textColor[2]);
    const splitText = doc.splitTextToSize(sec.text, contentWidth);
    doc.text(splitText, margin, yPage2);
    yPage2 += splitText.length * 5 + 6;

    // Small light grey line separating sections
    doc.setDrawColor(241, 245, 249);
    doc.line(margin, yPage2 - 3, pageWidth - margin, yPage2 - 3);
  });

  // Action plan and environmental conditions on another page if needed
  if (yPage2 > pageHeight - 50) {
    doc.addPage();
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, pageWidth, 8, "F");
    yPage2 = 20;
  }

  doc.setFont("Helvetica", "bold");
  doc.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
  doc.text("IDEAL MICROCLIMATIC CONDITIONS", margin, yPage2);
  yPage2 += 4;
  doc.setFont("Helvetica", "normal");
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  let splitEnv = doc.splitTextToSize(recs.environmental_conditions, contentWidth);
  doc.text(splitEnv, margin, yPage2);
  yPage2 += splitEnv.length * 5 + 8;

  doc.setFont("Helvetica", "bold");
  doc.setTextColor(darkGreen[0], darkGreen[1], darkGreen[2]);
  doc.text("IMMEDIATE STEP-BY-STEP ACTION PLAN FOR FARMER", margin, yPage2);
  yPage2 += 4;
  doc.setFont("Helvetica", "normal");
  doc.setTextColor(textColor[0], textColor[1], textColor[2]);
  let splitPlan = doc.splitTextToSize(recs.action_plan, contentWidth);
  doc.text(splitPlan, margin, yPage2);

  // Footer on all pages (simplified just adding to current page)
  doc.setFont("Helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(secondaryTextColor[0], secondaryTextColor[1], secondaryTextColor[2]);
  doc.text("Tomatify Crop Pathology Lab - AI generated Advisory. Prioritize local agricultural officer instructions.", margin, pageHeight - 10);

  // Save the PDF
  const cleanName = record.disease.replace(/\s+/g, "_");
  doc.save(`Tomatify_Report_${cleanName}_${record.id.substring(0, 5)}.pdf`);
}
export function exportHistoryJSON(records: DiagnosisRecord[]) {
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(records, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute("href", dataStr);
  downloadAnchor.setAttribute("download", `Tomatify_All_Reports_${new Date().toISOString().slice(0,10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

'use client';

import React from 'react';

function redactPII(text: string): string {
  // naive email redaction
  return text.replace(/\b[\w.%+-]+@[\w.-]+\.[A-Z]{2,}\b/gi, '[redacted]');
}

export interface PIIRedactionPreviewProps {
  data: string;
}

export const PIIRedactionPreview: React.FC<PIIRedactionPreviewProps> = ({ data }) => {
  return <pre>{redactPII(data)}</pre>;
};

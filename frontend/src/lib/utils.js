import React from "react";

export function formatMessageTime(date){
    return new Date(date).toLocaleTimeString("vi-VN",{
        hour:"2-digit",
        minute:"2-digit",
        hour12:false,
    });
}

export function parseTextToLinks(text) {
  const urlRegex = /(https?:\/\/[^\s]+|[\w-]+\.[\w-]{2,}[^\s]*)/gi;

  const matches = [...text.matchAll(urlRegex)];

  if (matches.length === 0) return text;

  const parts = [];
  let lastIndex = 0;

  matches.forEach((match, i) => {
    const url = match[0];
    const index = match.index;

    if (index > lastIndex) {
      parts.push(text.slice(lastIndex, index));
    }

    const href = url.startsWith("http") ? url : "https://" + url;

    parts.push(
      React.createElement(
        "a",
        {
          key: i,
          href: href,
          target: "_blank",
          rel: "noopener noreferrer",
          style: { color: "blue", textDecoration: "underline" }
        },
        url
      )
    );

    lastIndex = index + url.length;
  });

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

export const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return "0 KB";
  
  const kb = bytes / 1024;
  if (kb < 1) return bytes + " B";
  if (kb < 1024) return kb.toFixed(1) + " KB";
  if (kb < 1024 * 1024) return (kb / 1024).toFixed(1) + " MB";
  return (kb / 1024 / 1024).toFixed(1) + " GB";
};

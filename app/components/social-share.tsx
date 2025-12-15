'use client';

import { FaTwitter, FaFacebook, FaLinkedin, FaLink, FaCopy } from 'react-icons/fa';
import { copyToClipboard } from '../utils/clipboard';
import { useState } from 'react';

interface SocialShareProps {
  url: string;
  title?: string;
  description?: string;
}

export function SocialShare({ url, title = 'Check this out!', description = '' }: SocialShareProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = encodeURIComponent(url);
  const shareTitle = encodeURIComponent(title);
  const shareText = encodeURIComponent(description || title);

  const handleCopy = async () => {
    const success = await copyToClipboard(url);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareLinks = [
    {
      name: 'Twitter',
      icon: FaTwitter,
      url: `https://twitter.com/intent/tweet?url=${shareUrl}&text=${shareText}`,
      color: 'bg-blue-400 hover:bg-blue-500',
    },
    {
      name: 'Facebook',
      icon: FaFacebook,
      url: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
      color: 'bg-blue-600 hover:bg-blue-700',
    },
    {
      name: 'LinkedIn',
      icon: FaLinkedin,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`,
      color: 'bg-blue-700 hover:bg-blue-800',
    },
  ];

  return (
    <div className="flex items-center gap-2">
      {shareLinks.map((link) => {
        const Icon = link.icon;
        return (
          <a
            key={link.name}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            className={`${link.color} text-white p-2 rounded-lg transition-colors`}
            aria-label={`Share on ${link.name}`}
          >
            <Icon size={16} />
          </a>
        );
      })}
      <button
        onClick={handleCopy}
        className="bg-gray-600 hover:bg-gray-700 text-white p-2 rounded-lg transition-colors flex items-center gap-1"
        aria-label="Copy link"
      >
        {copied ? (
          <>
            <FaCopy size={14} />
            <span className="text-xs">Copied!</span>
          </>
        ) : (
          <FaLink size={16} />
        )}
      </button>
    </div>
  );
}


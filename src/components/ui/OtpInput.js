'use client';

import { useRef, useEffect } from 'react';

export default function OtpInput({ value = '', onChange, error }) {
  const inputRefs = [
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
    useRef(null),
  ];

  // Sync value from parent
  const digits = value.split('').concat(Array(6).fill('')).slice(0, 6);

  const handleInputChange = (e, index) => {
    const val = e.target.value;
    const digit = val.substring(val.length - 1); // Keep last character only

    const newDigits = [...digits];
    newDigits[index] = digit;
    const combinedVal = newDigits.join('');
    onChange(combinedVal);

    // Auto focus next
    if (digit !== '' && index < 5) {
      inputRefs[index + 1].current.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (digits[index] === '' && index > 0) {
        // Current is empty, focus previous and erase
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        onChange(newDigits.join(''));
        inputRefs[index - 1].current.focus();
      } else {
        // Erase current digit
        const newDigits = [...digits];
        newDigits[index] = '';
        onChange(newDigits.join(''));
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasteData = e.clipboardData.getData('text').trim();
    if (/^\d{6}$/.test(pasteData)) {
      onChange(pasteData);
      inputRefs[5].current.focus();
    }
  };

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex gap-2.5 justify-center">
        {digits.map((digit, idx) => (
          <input
            key={idx}
            ref={inputRefs[idx]}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={1}
            value={digit}
            onChange={(e) => handleInputChange(e, idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onPaste={handlePaste}
            className={`
              w-12 h-14 text-center text-xl font-bold rounded-xl border bg-bg-input text-text-primary
              focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all duration-150
              ${error ? 'border-danger focus:ring-danger/50 focus:border-danger' : 'border-border'}
            `}
          />
        ))}
      </div>
      {error && (
        <p className="text-xs font-semibold text-danger animate-fade-in">
          {error}
        </p>
      )}
    </div>
  );
}

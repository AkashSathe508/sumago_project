import { useRef } from 'react';

export function OtpInput({
  value = '',
  onChange,
  length = 6,
  disabled = false,
  error = '',
  idPrefix = 'otp-digit',
}) {
  const inputRefs = useRef([]);

  const digits = Array.from({ length }, (_, idx) => value[idx] || '');

  const updateAt = (index, char) => {
    const next = [...digits];
    next[index] = char;
    onChange?.(next.join(''));
  };

  const focusIndex = (idx) => {
    const clamped = Math.max(0, Math.min(length - 1, idx));
    inputRefs.current[clamped]?.focus();
    inputRefs.current[clamped]?.select?.();
  };

  const handleChange = (index, event) => {
    const raw = event.target.value.replace(/\D/g, '');
    if (!raw) {
      updateAt(index, '');
      return;
    }

    if (raw.length > 1) {
      // Handle multi-digit autofill / mobile keyboard paste into a single box
      const next = [...digits];
      for (let offset = 0; offset < raw.length && index + offset < length; offset += 1) {
        next[index + offset] = raw[offset];
      }
      onChange?.(next.join(''));
      focusIndex(Math.min(length - 1, index + raw.length));
      return;
    }

    updateAt(index, raw);
    if (index < length - 1) {
      focusIndex(index + 1);
    }
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace') {
      if (digits[index]) {
        event.preventDefault();
        updateAt(index, '');
      } else if (index > 0) {
        event.preventDefault();
        updateAt(index - 1, '');
        focusIndex(index - 1);
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      focusIndex(index - 1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      focusIndex(index + 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusIndex(length - 1);
    }
  };

  const handlePaste = (index, event) => {
    event.preventDefault();
    const pasted = event.clipboardData
      ?.getData('text')
      ?.replace(/\D/g, '')
      .slice(0, length);

    if (!pasted) return;

    const next = [...digits];
    for (let i = 0; i < pasted.length && index + i < length; i += 1) {
      next[index + i] = pasted[i];
    }
    onChange?.(next.join(''));
    focusIndex(Math.min(length - 1, index + pasted.length - 1));
  };

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        {digits.map((digit, index) => (
          <input
            key={`${idPrefix}-${index}`}
            id={`${idPrefix}-${index}`}
            ref={(el) => {
              inputRefs.current[index] = el;
            }}
            type="text"
            inputMode="numeric"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            maxLength={length}
            disabled={disabled}
            value={digit}
            aria-label={`Digit ${index + 1} of ${length}`}
            onChange={(e) => handleChange(index, e)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            onPaste={(e) => handlePaste(index, e)}
            className={`h-12 w-11 sm:w-12 rounded-lg border bg-white text-center text-lg font-bold text-[#17212B] tabular-nums transition-colors focus:border-[#619DBF] focus:outline-none focus:ring-2 focus:ring-[#619DBF]/20 disabled:bg-[#F5F6F8] disabled:text-[#94A3B8] ${
              error ? 'border-[#E66B6B]' : 'border-[#E2E5E9]'
            }`}
          />
        ))}
      </div>
      {error && <p className="text-xs text-[#C44B4B]">{error}</p>}
    </div>
  );
}

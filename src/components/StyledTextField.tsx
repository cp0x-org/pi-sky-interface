import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { styled } from '@mui/material/styles';
import TextField, { type TextFieldProps } from '@mui/material/TextField';
import { useForkRef } from '@mui/material/utils';
import Button from '@mui/material/Button';
import { useIntl } from 'react-intl';
import { groupAmount, mayBecomeAmbiguous, readAmount } from 'utils/amountText';

const amountTypography = {
  fontSize: 'clamp(18px, 4vw, 24px)',
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums'
};

const AmountTextField = styled(TextField)({
  ...amountTypography,
  minWidth: 0,
  '&.MuiTextField-root': {
    width: '14ch'
  },
  '& .MuiOutlinedInput-root, & .MuiOutlinedInput-root:hover, & .MuiOutlinedInput-root.Mui-disabled': {
    backgroundColor: 'var(--surface3)'
  },
  '& .MuiInputBase-input': {
    ...amountTypography,
    letterSpacing: '-0.6px',
    paddingBlock: 10,
    paddingInline: 14
  },
  '& .MuiInputBase-input::placeholder': {
    fontWeight: 400,
    color: 'var(--dim)'
  }
});

export type AmountState = 'empty' | 'amount' | 'invalid' | 'composing';
type FormChange = (event: { target: { name?: string; value: string; state: AmountState } }) => void;

// Invariant: the form holds exactly readAmount(text).amount, otherwise '' (forms disable their button on ''). The field
// changes the text only to add narrow spaces between thousands
// (and "," to "." as the decimal once the text can no longer become an ambiguous "1,234") while the caret is at the end
// or the field is left. The rewrite preserves the amount. The full grouped amount, when shown, keeps any form message.
export function StyledTextField({ value, onChange, inputRef, slotProps, inputProps, helperText, type: _type, ...props }: TextFieldProps) {
  const intl = useIntl();
  const lineId = useId();
  const field = useRef<HTMLInputElement | null>(null);
  const initialText = String(value ?? '');
  const handed = useRef(initialText);
  const handedState = useRef<AmountState | null>(initialText === '' ? 'empty' : readAmount(initialText).kind === 'amount' ? 'amount' : 'invalid');
  const composing = useRef(false);
  const heldClick = useRef(false);
  const historyBlocked = useRef(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [text, setText] = useState(initialText);
  const [hidden, setHidden] = useState(false);
  const hand = (amount: string, state: AmountState) => {
    if (amount === handed.current && state === handedState.current) return;
    handed.current = amount;
    handedState.current = state;
    (onChange as unknown as FormChange | undefined)?.({ target: { name: props.name, value: amount, state } });
  };
  const readNow = (input: HTMLInputElement, tidy = false) => {
    if (historyBlocked.current) {
      // After a refused history edit the amount stays invalid until the person types or the form supplies a new amount.
      setText(input.value);
      hand('', 'invalid');
      return;
    }
    let reading = readAmount(input.value);
    // Thousands get a narrow space only where it cannot move anything: the caret is at the end (or the field is left),
    // nothing is selected, no IME text is open, and the text already reads as one amount. Spaces are ignored when read.
    const atEnd = input.selectionStart === input.value.length && input.selectionEnd === input.value.length;
    if (!composing.current && reading.kind === 'amount' && (tidy || (atEnd && !mayBecomeAmbiguous(input.value))) && reading.grouped !== input.value) {
      input.value = reading.grouped + (reading.amount.endsWith('.') && !reading.grouped.endsWith('.') ? '.' : '');
      reading = readAmount(input.value);
    }
    setText(input.value);
    if (composing.current) hand('', 'composing');
    else if (reading.kind === 'amount') hand(reading.amount, 'amount');
    else hand('', reading.kind === 'empty' ? 'empty' : 'invalid');
  };

  // An ambiguous reading is resolved only by the person: the chosen reading replaces the whole text.
  const choose = (next: string) => {
    const input = field.current;
    if (!input) return;
    input.value = next;
    readNow(input);
    input.focus();
  };

  // The form's amount is authoritative for the text: an amount it set or transformed replaces the whole text.
  useLayoutEffect(() => {
    const amount = String(value ?? '');
    const input = field.current;
    if (!input || amount === handed.current || composing.current) return;
    handed.current = amount;
    const reading = readAmount(amount);
    handedState.current = reading.kind === 'amount' ? 'amount' : reading.kind === 'empty' ? 'empty' : 'invalid';
    historyBlocked.current = false;
    setNotice(null);
    input.value = reading.kind === 'amount' ? reading.grouped : amount;
    setText(input.value);
  });

  // The line also carries the amount whenever the input cannot display its whole text.
  useLayoutEffect(() => {
    const input = field.current;
    if (!input) return;
    const check = () => setHidden(input.scrollWidth > input.clientWidth + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(input);
    return () => observer.disconnect();
  }, [text]);

  // Browsers end the composition on pointerdown, before click: the gesture that starts while IME text is open is latched.
  useEffect(() => {
    const outside = (event: Event) => !!field.current && !(event.target instanceof Node && field.current.contains(event.target));
    const onPointerDown = (event: PointerEvent) => {
      heldClick.current = composing.current && outside(event);
    };
    const onClick = (event: MouseEvent) => {
      const input = field.current;
      if (!input || !outside(event) || !(composing.current || heldClick.current)) return;
      heldClick.current = false;
      event.preventDefault();
      event.stopImmediatePropagation();
      input.blur();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('click', onClick, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('click', onClick, true);
    };
  }, []);

  const reading = composing.current ? ({ kind: 'empty' } as const) : readAmount(text);
  const line = notice
    ? notice
    : reading.kind === 'amount' && (hidden || reading.grouped !== text.trim())
      ? (helperText ? <>{reading.grouped} · {helperText}</> : reading.grouped)
      : reading.kind === 'ambiguous'
        ? (
            <span data-ui="amount-choice">
              {[
                { label: reading.asDecimal, text: reading.asDecimal },
                { label: groupAmount(reading.asInteger), text: reading.asInteger }
              ].map((choice) => (
                <Button key={choice.text} size="small" variant="outlined" color="error" sx={{ mr: 1, py: 0, minWidth: 0 }} onClick={() => choose(choice.text)}>
                  {choice.label}
                </Button>
              ))}
            </span>
          )
        : reading.kind === 'invalid'
          ? reading.tooLong
            ? intl.formatMessage({ id: 'amount.tooLong' })
            : intl.formatMessage({ id: 'amount.notAnAmount' })
          : helperText;
  const ownInvalid = !!notice || reading.kind === 'invalid' || reading.kind === 'ambiguous';
  const callerInput = (slotProps?.htmlInput ?? inputProps ?? {}) as Record<string, unknown>;
  return (
    <AmountTextField
      {...props}
      type="text"
      defaultValue={initialText}
      inputRef={useForkRef(field, inputRef)}
      onChange={(event) => {
        const input = event.target as HTMLInputElement;
        const type = (event.nativeEvent as InputEvent).inputType;
        if (type === 'historyUndo' || type === 'historyRedo') {
          // History that could not be refused (menu, execCommand) replays edits against regrouped text: the result is
          // not taken; the field is cleared and asks for the amount again.
          input.value = '';
          historyBlocked.current = true;
          setText('');
          setNotice(intl.formatMessage({ id: 'amount.undoUnavailable' }));
          hand('', 'invalid');
          return;
        }
        if (event.nativeEvent.type === 'input') historyBlocked.current = false;
        setNotice(historyBlocked.current ? intl.formatMessage({ id: 'amount.undoUnavailable' }) : null);
        readNow(input);
      }}
      onBeforeInput={(event) => {
        const type = (event.nativeEvent as InputEvent).inputType;
        // The browser's history replays edits against text the field has regrouped, so undo/redo could build another
        // number; they are refused (nothing changes, the selection stays).
        if (type === 'historyUndo' || type === 'historyRedo') event.preventDefault();
      }}
      onKeyDown={(event) => {
        const key = event.key.toLowerCase();
        if ((event.metaKey || event.ctrlKey) && (key === 'z' || key === 'y')) event.preventDefault();
        props.onKeyDown?.(event);
      }}
      onCompositionStart={() => {
        composing.current = true;
        hand('', 'composing');
      }}
      onCompositionEnd={(event) => {
        composing.current = false;
        readNow(event.target as HTMLInputElement);
      }}
      onBlur={(event) => {
        if (event.target instanceof HTMLInputElement) readNow(event.target, true);
        props.onBlur?.(event);
      }}
      error={Boolean(props.error) || ownInvalid}
      helperText={line}
      slotProps={{
        ...slotProps,
        htmlInput: {
          ...callerInput,
          inputMode: 'decimal',
          'aria-invalid': Boolean(callerInput['aria-invalid']) || Boolean(props.error) || ownInvalid,
          'aria-describedby': [callerInput['aria-describedby'], line ? lineId : undefined].filter(Boolean).join(' ') || undefined
        },
        formHelperText: { id: lineId, 'aria-live': 'polite', sx: { overflowWrap: 'anywhere' } } as object
      }}
    />
  );
}

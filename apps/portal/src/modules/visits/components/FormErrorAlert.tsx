import { AlertCircle } from 'lucide-react';
import type { ParsedApiError } from '@servexa/shared';

interface FormErrorAlertProps {
  apiError: ParsedApiError | null;
  knownFields: ReadonlySet<string>;
}

/** The API message plus any field errors the form has no input for. */
export function FormErrorAlert({ apiError, knownFields }: FormErrorAlertProps) {
  if (!apiError) {
    return null;
  }

  const unmatched: string[] = [];
  for (const [key, messages] of Object.entries(apiError.errors ?? {})) {
    if (!knownFields.has(key) && Array.isArray(messages)) {
      unmatched.push(...messages.filter(Boolean));
    }
  }

  if (!apiError.message && unmatched.length === 0) {
    return null;
  }

  return (
    <div className="portal-alert portal-alert--error" role="alert">
      <AlertCircle size={20} strokeWidth={1.75} />
      <div>
        {apiError.message ? <p>{apiError.message}</p> : null}
        {unmatched.length > 0 ? (
          <ul>
            {unmatched.map((msg, idx) => (
              <li key={`${idx}-${msg}`}>{msg}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}

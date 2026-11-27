import './ui.css';

export interface SplashScreenProps {
  label?: string;
}

export function SplashScreen({ label = 'Servexa' }: SplashScreenProps) {
  return (
    <div
      className="ui-splash"
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="ui-splash__stack">
        <svg
          className="ui-splash__mark"
          width="96"
          height="96"
          viewBox="0 0 88 88"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            className="ui-splash__ink"
            d="M80 10H33C19 10 9 20 9 32.5S19 54 33 54H55C60 54 62 56 62 59S60 64 55 64H25L8 80H55C69 80 79 70.5 79 58S69 37 55 37H33C28 37 26 35 26 32S28 26 33 26H63Z"
          />
          <path
            className="ui-splash__teal"
            d="M66 39C74 42 79 49 79 58C79 70.5 69 80 55 80H8L25 64H55C60 64 62 62 62 59S60 54 55 54H49Z"
          />
        </svg>

        <span className="ui-splash__wordmark" aria-hidden="true">
          Servexa
        </span>
      </div>
    </div>
  );
}

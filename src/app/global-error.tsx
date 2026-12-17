"use client";

/** Last-resort page if the root layout itself fails (e.g. the database is down). */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#14100d",
          color: "#f4ead8",
          fontFamily: "system-ui, sans-serif",
          textAlign: "center",
          padding: 24,
        }}
      >
        <div>
          <h1 style={{ fontSize: 36, marginBottom: 8 }}>Aurevino is taking a short break</h1>
          <p style={{ color: "#b9a88f", marginBottom: 24 }}>Something went wrong on our side. Please try again in a moment.</p>
          <button
            onClick={reset}
            style={{ background: "#d4934a", color: "#14100d", border: 0, padding: "12px 24px", borderRadius: 999, fontWeight: 600, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}

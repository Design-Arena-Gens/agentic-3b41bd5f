export default function HomePage() {
  return (
    <main style={{ fontFamily: 'ui-sans-serif, system-ui', padding: 24 }}>
      <h1 style={{ fontSize: 28, marginBottom: 8 }}>WhatsApp ? Google Sheets Bot</h1>
      <p style={{ color: '#555' }}>
        Deployment OK. Configure environment variables on Vercel and set your Meta webhook to
        <code> /api/webhook </code> to receive messages.
      </p>
    </main>
  );
}

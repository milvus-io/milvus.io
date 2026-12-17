import classes from '@/styles/error.module.css';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className={classes.errorContainer} role="alert">
      <p className={classes.prompt}>This page could not load.</p>
      <button type="button" onClick={() => reset ? reset() : window.location.reload()}>Retry</button>
      <a href="/">Milvus</a>
    </main>
  );
}

import { getInjectedArticle } from './native';

export function App() {
  const article = getInjectedArticle();

  return (
    <main className="app">
      <h1 className="app__title">{article?.title ?? 'Mobile Articles'}</h1>
      <p className="app__placeholder">
        {article
          ? `Article render target (id: ${article.id})`
          : 'No article injected by the native host yet.'}
      </p>
    </main>
  );
}

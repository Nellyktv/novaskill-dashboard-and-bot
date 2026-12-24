// Vite выносит эту функцию в отдельный скрипт до загрузки React. Она должна быть автономной.
export const initTheme = () => {
  let theme: string | null = null;
  try {
    theme = localStorage.getItem('novaskill.theme');
  } catch {
    // При запрете хранилища используем системную тему.
  }
  if (theme !== 'light' && theme !== 'dark') {
    theme = window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.dataset.theme = theme;
};

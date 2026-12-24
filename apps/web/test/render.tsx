import { createMemoryHistory } from '@tanstack/react-router';
import { db, demoUser } from '@test/mocks/db';
import { render } from '@testing-library/react';
import { App, createApp } from '@/app';

export function renderApp(path: string) {
  const app = createApp(createMemoryHistory({ initialEntries: [path] }));
  render(<App app={app} />);
  return app;
}

export function logInAsDemo(): void {
  db.currentUserId = db.users.get(demoUser.email)?.id ?? null;
}

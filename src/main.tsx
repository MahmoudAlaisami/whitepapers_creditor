import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from '@/store';
import { syncThemeFromStorage } from '@/utils/theme';
import './styles/index.css';

syncThemeFromStorage();
import App from './App';

const el = document.getElementById('app');
if (!el) {
  throw new Error('Root element #app not found');
}

ReactDOM.createRoot(el).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>,
);

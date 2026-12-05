import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import { Provider } from 'react-redux';
import { App } from './App';
import { ThemeProvider } from './design/ThemeProvider';
import { MotionRoot } from './components/motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { store } from './store';
import './design/tokens.css';
import './design/fonts.css';
import './design/theme.css';
import './styles/global.css';
import './styles/modules.css';
import './styles/typography.css';
import './design/components.css';
import './design/motion.css';
import './design/base.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider>
        <MotionRoot>
          <ErrorBoundary full>
            <App />
            <Analytics />
          </ErrorBoundary>
        </MotionRoot>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);

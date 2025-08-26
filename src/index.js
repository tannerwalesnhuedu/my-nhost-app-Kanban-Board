// src/index.js
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { NhostReactProvider } from '@nhost/react';
import nhost from './lib/nhost'; // NOT '../nhost'
import { ApolloProvider } from '@apollo/client';
import apolloClient from './lib/apolloClient'; // NOT '../apolloClient'

const root = ReactDOM.createRoot(document.getElementById('root'));

root.render(
  <React.StrictMode>
    <NhostReactProvider nhost={nhost}>
      <ApolloProvider client={apolloClient}>
        <App />
      </ApolloProvider>
    </NhostReactProvider>
  </React.StrictMode>
);



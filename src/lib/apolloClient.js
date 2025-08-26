import { ApolloClient, createHttpLink, InMemoryCache } from '@apollo/client';
import { setContext } from '@apollo/client/link/context';
import nhost from './nhost';

const authLink = setContext((_, { headers }) => {
  const token = nhost.auth.getAccessToken();
 console.log('Access token:', token);
 console.log('Is authenticated:', nhost.auth.isAuthenticated());
console.log('Access token:', nhost.auth.getAccessToken());
const { isAuthenticated } = nhost.auth.getSession()
console.log("Still logged in?", isAuthenticated)
nhost.auth.getUser()


  return {
    headers: {
       'x-hasura-admin-secret': 'TCO!bVIMHT(Tq^_BV%11sRoKYt810*gT',
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

const httpLink = createHttpLink({
  uri: 'https://djydeiyrvwppwuxnnben.hasura.us-east-1.nhost.run/v1/graphql',
});

const apolloClient = new ApolloClient({
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

export default apolloClient;

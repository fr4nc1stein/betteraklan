/// <reference types="vite/client" />
import 'react';

// React 19 renders `inert` as a boolean, but the installed @types/react 18 lacks it.
declare module 'react' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- must match React's own type parameter
  interface HTMLAttributes<T> {
    inert?: boolean;
  }
}

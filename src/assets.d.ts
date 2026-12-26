declare module '*.webp' {
  const url: string;
  export default url;
}

declare module '*.md?raw' {
  const text: string;
  export default text;
}

/** Stylesheets are imported for their side effect alone: Vite bundles them into `styles.css`. */
declare module '*.css' {}
declare module '*.scss' {}

/**
 * Static assets imported by admin React components. Payload's admin webpack
 * config emits them as `asset/resource` (URL strings); when the config is
 * loaded in Node these imports are mocked, so only use them in client code.
 */
declare module '*.svg' {
  const src: string;
  export default src;
}

declare module '*.png' {
  const src: string;
  export default src;
}

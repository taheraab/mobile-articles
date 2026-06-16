/// <reference types="@rsbuild/core/types" />

declare module '*.scss' {
  const content: Record<string, string>;
  export default content;
}

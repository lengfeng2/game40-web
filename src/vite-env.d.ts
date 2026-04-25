/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

declare module 'jspdf' {
  const jsPDF: any
  export default jsPDF
}

declare module 'jspdf-autotable' {
  const autoTable: any
  export default autoTable
}
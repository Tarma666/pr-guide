# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## 반응형 디자인 정책 (Responsive Design Policy)

본 프로젝트는 **모바일 우선(Mobile-first)** 기준으로 개발됩니다.

- **기본 스타일**: 모바일 화면 (~768px 미만)
- **`md:`**: 태블릿 화면 (768px 이상)
- **`lg:`**: 데스크탑 화면 (1024px 이상)

> **주의사항**: `sm`, `xl`, `2xl` 등 기본 제공되는 기타 브레이크포인트는 사용을 금지합니다.

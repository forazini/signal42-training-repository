// CSS Modules: `import s from './X.module.css'` gives a class-name map.
declare module '*.module.css' {
	const classes: { readonly [key: string]: string };
	export default classes;
}

// Plain stylesheets imported only for their side effect (global.css).
declare module '*.css';

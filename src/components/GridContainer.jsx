export function GridContainer({ children, className = '', ...props }) {
  return <main id="conteudo-sivi" tabIndex={-1} className={'content-grid ' + className} {...props}>{children}</main>
}

export type HeaderProps = {
  brand: string;
};

export function Header({ brand }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="container">
        <span className="brand">{brand}</span>
        <nav aria-label="Primary">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
          <a href="#contact" className="btn">
            Start a project
          </a>
        </nav>
      </div>
    </header>
  );
}

export default Header;

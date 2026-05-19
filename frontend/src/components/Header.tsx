import type { ReactNode } from "react";
import "./header.css";

interface HeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}

const Header = ({ title, subtitle, action }: HeaderProps) => (
  <header className="header">
    <div>
      <h1>{title}</h1>
      {subtitle && <p>{subtitle}</p>}
    </div>
    {action}
  </header>
);

export default Header;


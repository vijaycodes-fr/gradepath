import type { ReactNode } from "react";
import "./sectioncard.css";

interface SectionCardProps {
  title: string;
  children: ReactNode;
}

const SectionCard = ({ title, children }: SectionCardProps) => (
  <section className="section-card">
    <div className="section-title">{title}</div>
    <div className="section-body">{children}</div>
  </section>
);

export default SectionCard;















